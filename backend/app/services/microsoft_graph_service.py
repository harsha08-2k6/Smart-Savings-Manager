import httpx
import json
import uuid
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta

from app.config import settings
from app.utils.token_encryption import encrypt_token, decrypt_token


class MicrosoftAuth:
    def __init__(self):
        self.client_id = settings.MICROSOFT_CLIENT_ID
        self.client_secret = settings.MICROSOFT_CLIENT_SECRET
        self.authority = f"{settings.MICROSOFT_AUTHORITY}/{settings.MICROSOFT_TENANT_ID}"
        self.scopes = settings.MICROSOFT_SCOPES
        self.redirect_uri = settings.MICROSOFT_REDIRECT_URI

        self.app = msal.ConfidentialClientApplication(
            self.client_id,
            authority=self.authority,
            client_credential=self.client_secret,
        )


# Global instance
microsoft_auth = MicrosoftAuth()


async def get_supabase_client():
    from supabase import create_client
    from app.config import settings
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


async def get_user_connection(user_id: uuid.UUID) -> Optional[Dict[str, Any]]:
    """Get Microsoft connection for user from Supabase"""
    supabase = await get_supabase_client()
    result = supabase.table("excel_connections").select("*").eq("user_id", str(user_id)).execute()
    if result.data:
        return result.data[0]
    return None


async def get_valid_access_token(user_id: uuid.UUID) -> Optional[str]:
    """Get valid access token, refreshing if necessary"""
    connection = await get_user_connection(user_id)
    if not connection or not connection.get("is_active"):
        return None

    # Check if token is expired
    token_expires_at = connection.get("token_expires_at")
    if token_expires_at and datetime.fromisoformat(token_expires_at.replace('Z', '+00:00')) <= datetime.utcnow():
        # Try to refresh token
        new_token_data = await refresh_access_token(connection)
        if not new_token_data:
            return None
        return new_token_data["access_token"]

    return decrypt_token(connection["access_token_encrypted"])


async def refresh_access_token(connection: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Refresh Microsoft access token using refresh token"""
    try:
        refresh_token = decrypt_token(connection["refresh_token_encrypted"])

        # Use MSAL to refresh token
        result = microsoft_auth.app.acquire_token_by_refresh_token(
            refresh_token=refresh_token,
            scopes=settings.MICROSOFT_SCOPES
        )

        if "error" in result:
            return None

        # Update connection with new tokens in Supabase
        supabase = await get_supabase_client()
        expires_in = result.get("expires_in", 3600)
        token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)

        update_data = {
            "access_token_encrypted": encrypt_token(result["access_token"]),
            "token_expires_at": token_expires_at.isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }
        if "refresh_token" in result:
            update_data["refresh_token_encrypted"] = encrypt_token(result["refresh_token"])

        supabase.table("excel_connections").update(update_data).eq("user_id", connection["user_id"]).execute()

        return result
    except Exception as e:
        print(f"Token refresh failed: {e}")
        return None


async def get_microsoft_auth_url(state: str) -> str:
    """Get Microsoft OAuth authorization URL"""
    auth_url = microsoft_auth.app.get_authorization_request_url(
        scopes=settings.MICROSOFT_SCOPES,
        redirect_uri=settings.MICROSOFT_REDIRECT_URI,
        state=state,
        prompt="select_account"
    )
    return auth_url


async def handle_microsoft_callback(user_id: uuid.UUID, code: str):
    """Handle Microsoft OAuth callback"""
    result = microsoft_auth.app.acquire_token_by_authorization_code(
        code=code,
        scopes=settings.MICROSOFT_SCOPES,
        redirect_uri=settings.MICROSOFT_REDIRECT_URI
    )

    if "error" in result:
        raise Exception(f"Token acquisition failed: {result.get('error_description', result['error'])}")

    # Get user info from Microsoft Graph
    access_token = result["access_token"]
    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = await client.get(f"{settings.MICROSOFT_GRAPH_BASE_URL}/me", headers=headers)
        user_info = response.json()

    # Save or update connection in Supabase
    supabase = await get_supabase_client()
    expires_in = result.get("expires_in", 3600)
    token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)

    connection_data = {
        "user_id": str(user_id),
        "microsoft_user_id": user_info["id"],
        "email": user_info.get("userPrincipalName", user_info.get("mail")),
        "access_token_encrypted": encrypt_token(access_token),
        "refresh_token_encrypted": encrypt_token(result["refresh_token"]),
        "token_expires_at": token_expires_at.isoformat(),
        "is_active": True,
        "updated_at": datetime.utcnow().isoformat(),
    }

    # Upsert connection
    supabase.table("excel_connections").upsert(connection_data, on_conflict="user_id").execute()


async def list_workbooks(user_id: uuid.UUID) -> List[Dict[str, Any]]:
    """List workbooks in user's OneDrive"""
    access_token = await get_valid_access_token(user_id)
    if not access_token:
        return []

    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = await client.get(
            f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/root/search(q='.xlsx')",
            headers=headers
        )
        if response.status_code != 200:
            return []

        data = response.json()
        workbooks = []
        for item in data.get("value", []):
            if item.get("file") and item["name"].endswith(".xlsx"):
                workbooks.append({
                    "id": item["id"],
                    "name": item["name"],
                    "web_url": item.get("webUrl"),
                    "created_date_time": item.get("createdDateTime"),
                    "last_modified_date_time": item.get("lastModifiedDateTime"),
                })
        return workbooks


async def select_workbook(user_id: uuid.UUID, workbook_id: str) -> tuple[bool, str, Optional[str]]:
    """Select a workbook for synchronization"""
    access_token = await get_valid_access_token(user_id)
    if not access_token:
        return False, "Not connected to Microsoft account", None

    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = await client.get(
            f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}",
            headers=headers
        )
        if response.status_code != 200:
            return False, "Workbook not found", None

        workbook = response.json()

    # Update connection with workbook info
    supabase = await get_supabase_client()
    supabase.table("excel_connections").update({
        "workbook_id": workbook_id,
        "workbook_name": workbook["name"],
        "workbook_web_url": workbook.get("webUrl"),
        "updated_at": datetime.utcnow().isoformat(),
    }).eq("user_id", str(user_id)).execute()

    return True, "Workbook selected successfully", workbook["name"]


async def initialize_workbook(user_id: uuid.UUID):
    """Create required worksheets and tables in the workbook"""
    connection = await get_user_connection(user_id)
    if not connection or not connection.get("workbook_id"):
        return

    access_token = await get_valid_access_token(user_id)
    if not access_token:
        return

    worksheets = ["Income", "Expenses", "Savings", "Transactions", "Dashboard"]

    async with httpx.AsyncClient() as client:
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

        # Get existing worksheets
        response = await client.get(
            f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{connection['workbook_id']}/workbook/worksheets",
            headers=headers
        )
        existing_sheets = {ws["name"]: ws for ws in response.json().get("value", [])}

        for sheet_name in worksheets:
            if sheet_name not in existing_sheets:
                # Create worksheet
                response = await client.post(
                    f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{connection['workbook_id']}/workbook/worksheets",
                    headers=headers,
                    json={"name": sheet_name}
                )
                if response.status_code == 201:
                    sheet = response.json()
                    existing_sheets[sheet_name] = sheet

            # Create table in worksheet
            await _create_table_for_worksheet(client, headers, connection["workbook_id"], sheet_name)

    # Store table IDs in connection
    await _store_table_ids(user_id, access_token)


async def _create_table_for_worksheet(client: httpx.AsyncClient, headers: Dict, workbook_id: str, sheet_name: str):
    """Create a table in a worksheet with appropriate columns"""
    column_definitions = {
        "Income": [
            {"name": "Transaction ID", "index": 0},
            {"name": "Date", "index": 1},
            {"name": "Type", "index": 2},
            {"name": "Category", "index": 3},
            {"name": "Description", "index": 4},
            {"name": "Amount", "index": 5},
            {"name": "Created At", "index": 6},
            {"name": "Updated At", "index": 7},
        ],
        "Expenses": [
            {"name": "Transaction ID", "index": 0},
            {"name": "Date", "index": 1},
            {"name": "Category", "index": 2},
            {"name": "Description", "index": 3},
            {"name": "Amount", "index": 4},
            {"name": "Payment Method", "index": 5},
            {"name": "Created At", "index": 6},
            {"name": "Updated At", "index": 7},
        ],
        "Savings": [
            {"name": "Transaction ID", "index": 0},
            {"name": "Date", "index": 1},
            {"name": "Savings Category", "index": 2},
            {"name": "Description", "index": 3},
            {"name": "Transaction Type", "index": 4},
            {"name": "Amount", "index": 5},
            {"name": "Created At", "index": 6},
            {"name": "Updated At", "index": 7},
        ],
        "Transactions": [
            {"name": "Transaction ID", "index": 0},
            {"name": "Date", "index": 1},
            {"name": "Type", "index": 2},
            {"name": "Category", "index": 3},
            {"name": "Description", "index": 4},
            {"name": "Amount", "index": 5},
            {"name": "Payment Method", "index": 6},
            {"name": "Savings Transaction Type", "index": 7},
            {"name": "Created At", "index": 8},
            {"name": "Updated At", "index": 9},
        ],
        "Dashboard": [
            {"name": "Metric", "index": 0},
            {"name": "Value", "index": 1},
            {"name": "Updated At", "index": 2},
        ]
    }

    if sheet_name not in column_definitions:
        return

    columns = column_definitions[sheet_name]

    # Add table
    await client.post(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/worksheets('{sheet_name}')/tables/add",
        headers=headers,
        json={
            "address": f"{sheet_name}!A1:{chr(65 + len(columns) - 1)}1",
            "hasHeaders": True
        }
    )

    # Update headers
    await client.patch(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/worksheets('{sheet_name}')/range(address='A1:{chr(65 + len(columns) - 1)}1')",
        headers=headers,
        json={"values": [[col["name"] for col in columns]]}
    )


async def _store_table_ids(user_id: uuid.UUID, access_token: str):
    """Store table IDs for quick reference"""
    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = await client.get(
            f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{connection['workbook_id']}/workbook/tables",
            headers=headers
        )
        if response.status_code == 200:
            tables = response.json().get("value", [])
            update_data = {}
            for table in tables:
                name = table["name"].lower()
                if "income" in name:
                    update_data["income_table_id"] = table["id"]
                elif "expense" in name:
                    update_data["expenses_table_id"] = table["id"]
                elif "saving" in name:
                    update_data["savings_table_id"] = table["id"]
                elif "transaction" in name:
                    update_data["transactions_table_id"] = table["id"]
            if update_data:
                update_data["updated_at"] = datetime.utcnow().isoformat()
                supabase = await get_supabase_client()
                supabase.table("excel_connections").update(update_data).eq("user_id", str(user_id)).execute()


async def get_sync_status(user_id: uuid.UUID) -> Dict[str, Any]:
    """Get Excel sync connection status"""
    connection = await get_user_connection(user_id)

    if not connection:
        return {
            "is_connected": False,
            "workbook_name": None,
            "workbook_id": None,
            "workbook_web_url": None,
            "last_sync_at": None,
            "pending_count": 0,
            "failed_count": 0,
            "last_error": None
        }

    # Count pending and failed from sync_outbox
    supabase = await get_supabase_client()
    pending_result = supabase.table("sync_outbox").select("id", count="exact").eq("user_id", str(user_id)).eq("sync_status", "pending").execute()
    pending_count = pending_result.count or 0

    failed_result = supabase.table("sync_outbox").select("id", count="exact").eq("user_id", str(user_id)).eq("sync_status", "failed").execute()
    failed_count = failed_result.count or 0

    # Last error
    last_error_result = supabase.table("excel_sync_logs").select("error_message").eq("user_id", str(user_id)).eq("sync_status", "failed").order("last_attempt_at", desc=True).limit(1).execute()
    last_error = last_error_result.data[0]["error_message"] if last_error_result.data else None

    return {
        "is_connected": connection.get("is_active", False),
        "workbook_name": connection.get("workbook_name"),
        "workbook_id": connection.get("workbook_id"),
        "workbook_web_url": connection.get("workbook_web_url"),
        "last_sync_at": connection.get("last_sync_at"),
        "pending_count": pending_count,
        "failed_count": failed_count,
        "last_error": last_error
    }


async def get_workbook_web_url(user_id: uuid.UUID) -> Optional[str]:
    """Get URL to open workbook in Excel Online"""
    connection = await get_user_connection(user_id)
    if connection and connection.get("workbook_web_url"):
        return connection["workbook_web_url"]
    return None


def _get_table_id_for_worksheet(connection: Dict, worksheet: str) -> Optional[str]:
    """Get table ID for a worksheet"""
    mapping = {
        "income": connection.get("income_table_id"),
        "expenses": connection.get("expenses_table_id"),
        "savings": connection.get("savings_table_id"),
        "transactions": connection.get("transactions_table_id"),
    }
    return mapping.get(worksheet)


def _build_row_data(payload: Dict, worksheet: str) -> List:
    """Build row data array for Excel based on worksheet"""
    now = datetime.utcnow().isoformat()

    if worksheet == "income":
        return [
            payload["transaction_id"],
            payload["date"],
            "Income",
            payload.get("category_id", ""),
            payload["description"],
            float(payload["amount"]),
            now,
            now
        ]
    elif worksheet == "expenses":
        return [
            payload["transaction_id"],
            payload["date"],
            payload.get("category_id", ""),
            payload["description"],
            float(payload["amount"]),
            payload.get("payment_method", ""),
            now,
            now
        ]
    elif worksheet == "savings":
        return [
            payload["transaction_id"],
            payload["date"],
            payload.get("category_id", ""),
            payload["description"],
            payload.get("savings_transaction_type", ""),
            float(payload["amount"]),
            now,
            now
        ]
    elif worksheet == "transactions":
        return [
            payload["transaction_id"],
            payload["date"],
            payload["type"].capitalize(),
            payload.get("category_id", ""),
            payload["description"],
            float(payload["amount"]),
            payload.get("payment_method", ""),
            payload.get("savings_transaction_type", ""),
            now,
            now
        ]
    return []


async def _add_row_to_excel(client: httpx.AsyncClient, headers: Dict, workbook_id: str, table_id: str, payload: Dict, worksheet: str) -> bool:
    """Add a row to Excel table"""
    row_data = _build_row_data(payload, worksheet)

    response = await client.post(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/tables('{table_id}')/rows/add",
        headers=headers,
        json={"values": [row_data]}
    )
    return response.status_code in (200, 201)


async def _update_row_in_excel(client: httpx.AsyncClient, headers: Dict, workbook_id: str, table_id: str, payload: Dict, worksheet: str) -> bool:
    """Update a row in Excel table by finding it via Transaction ID"""
    transaction_id = payload["transaction_id"]

    response = await client.get(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/tables('{table_id}')/rows",
        headers=headers
    )
    if response.status_code != 200:
        return False

    rows = response.json().get("value", [])
    row_index = None
    for i, row in enumerate(rows):
        if row.get("values", [[]])[0][0] == transaction_id:
            row_index = i
            break

    if row_index is None:
        return False

    row_data = _build_row_data(payload, worksheet)
    response = await client.patch(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/tables('{table_id}')/rows/itemAt(index={row_index})",
        headers=headers,
        json={"values": [row_data]}
    )
    return response.status_code in (200, 201)


async def _delete_row_from_excel(client: httpx.AsyncClient, headers: Dict, workbook_id: str, table_id: str, transaction_id: str, worksheet: str) -> bool:
    """Delete a row from Excel table"""
    response = await client.get(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/tables('{table_id}')/rows",
        headers=headers
    )
    if response.status_code != 200:
        return False

    rows = response.json().get("value", [])
    row_index = None
    for i, row in enumerate(rows):
        if row.get("values", [[]])[0][0] == transaction_id:
            row_index = i
            break

    if row_index is None:
        return True  # Already deleted

    response = await client.delete(
        f"{settings.MICROSOFT_GRAPH_BASE_URL}/me/drive/items/{workbook_id}/workbook/tables('{table_id}')/rows/itemAt(index={row_index})",
        headers=headers
    )
    return response.status_code in (200, 204)