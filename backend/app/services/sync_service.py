import httpx
import json
import uuid
from typing import Optional, List, Dict, Any
from datetime import datetime

from app.config import settings
from app.services.microsoft_graph_service import (
    get_user_connection, get_valid_access_token,
    _get_table_id_for_worksheet, _add_row_to_excel,
    _update_row_in_excel, _delete_row_from_excel, _build_row_data
)


async def get_supabase_client():
    from supabase import create_client
    from app.config import settings
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


async def get_sync_outbox_status(user_id: uuid.UUID) -> Dict[str, Any]:
    """Get sync outbox status"""
    supabase = await get_supabase_client()
    pending_result = supabase.table("sync_outbox").select("id", count="exact").eq("user_id", str(user_id)).eq("sync_status", "pending").execute()
    failed_result = supabase.table("sync_outbox").select("id", count="exact").eq("user_id", str(user_id)).eq("sync_status", "failed").execute()
    synced_result = supabase.table("sync_outbox").select("id", count="exact").eq("user_id", str(user_id)).eq("sync_status", "synced").execute()

    return {
        "pending": pending_result.count or 0,
        "failed": failed_result.count or 0,
        "synced": synced_result.count or 0,
    }


async def add_to_sync_outbox(user_id: uuid.UUID, transaction_id: uuid.UUID, operation: str, payload: Dict, worksheet: str):
    """Add transaction to sync outbox"""
    supabase = await get_supabase_client()

    sync_item = {
        "user_id": str(user_id),
        "transaction_id": str(transaction_id),
        "operation": operation,
        "sync_status": "pending",
        "payload": payload,
        "worksheet": worksheet,
        "retry_count": 0,
        "max_retries": 5,
        "next_retry_at": datetime.utcnow().isoformat(),
        "created_at": datetime.utcnow().isoformat(),
    }

    supabase.table("sync_outbox").insert(sync_item).execute()


async def process_sync_outbox(user_id: uuid.UUID) -> Dict[str, Any]:
    """Process pending transactions in sync outbox"""
    connection = await get_user_connection(user_id)
    if not connection or not connection.get("workbook_id"):
        return {"success": False, "synced_count": 0, "failed_count": 0, "errors": ["No workbook connected"]}

    access_token = await get_valid_access_token(user_id)
    if not access_token:
        return {"success": False, "synced_count": 0, "failed_count": 0, "errors": ["Failed to get access token"]}

    # Get pending sync items
    supabase = await get_supabase_client()
    result = supabase.table("sync_outbox").select("*").eq("user_id", str(user_id)).eq("sync_status", "pending").order("created_at").limit(50).execute()
    pending_items = result.data or []

    synced = 0
    failed = 0
    errors = []

    async with httpx.AsyncClient() as client:
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

        for item in pending_items:
            try:
                success = await _sync_item_to_excel(
                    client, headers, connection, item, supabase
                )
                if success:
                    # Update outbox item
                    supabase.table("sync_outbox").update({
                        "sync_status": "synced",
                        "processed_at": datetime.utcnow().isoformat(),
                    }).eq("id", item["id"]).execute()

                    # Log sync success
                    await _log_sync(supabase, user_id, item, "synced")
                    synced += 1
                else:
                    # Increment retry count
                    retry_count = item["retry_count"] + 1
                    update_data = {
                        "retry_count": retry_count,
                        "sync_status": "failed" if retry_count >= item["max_retries"] else "pending",
                    }
                    if retry_count >= item["max_retries"]:
                        update_data["sync_status"] = "failed"
                    supabase.table("sync_outbox").update(update_data).eq("id", item["id"]).execute()

                    await _log_sync(supabase, user_id, item, "failed", "Failed to sync to Excel")
                    failed += 1
                    errors.append(f"Failed to sync transaction {item['transaction_id']}")

            except Exception as e:
                retry_count = item["retry_count"] + 1
                supabase.table("sync_outbox").update({
                    "retry_count": retry_count,
                    "sync_status": "failed" if retry_count >= item["max_retries"] else "pending",
                }).eq("id", item["id"]).execute()

                await _log_sync(supabase, user_id, item, "failed", str(e))
                failed += 1
                errors.append(str(e))

    # Update last sync time
    supabase.table("excel_connections").update({
        "last_sync_at": datetime.utcnow().isoformat(),
    }).eq("user_id", str(user_id)).execute()

    return {
        "success": failed == 0,
        "synced_count": synced,
        "failed_count": failed,
        "errors": errors
    }


async def _sync_item_to_excel(
    client: httpx.AsyncClient,
    headers: Dict,
    connection: Dict,
    item: Dict,
    supabase
) -> bool:
    """Sync a single item to Excel"""
    import json
    payload = item["payload"]
    if isinstance(payload, str):
        payload = json.loads(payload)

    operation = item["operation"]
    worksheet = item["worksheet"]
    transaction_id = payload["transaction_id"]

    # Get table ID for worksheet
    table_id = _get_table_id_for_worksheet(connection, worksheet)
    if not table_id:
        return False

    try:
        if operation == "create":
            return await _add_row_to_excel(client, headers, connection["workbook_id"], table_id, payload, worksheet)
        elif operation == "update":
            return await _update_row_in_excel(client, headers, connection["workbook_id"], table_id, payload, worksheet)
        elif operation == "delete":
            return await _delete_row_from_excel(client, headers, connection["workbook_id"], table_id, transaction_id, worksheet)
    except Exception as e:
        print(f"Excel sync error: {e}")
        return False


async def _log_sync(supabase, user_id: uuid.UUID, item: Dict, status: str, error_message: str = None):
    """Log sync attempt"""
    log_entry = {
        "user_id": str(user_id),
        "transaction_id": item["transaction_id"],
        "operation": item["operation"],
        "sync_status": status,
        "worksheet": item["worksheet"],
        "retry_count": item["retry_count"],
        "last_attempt_at": datetime.utcnow().isoformat(),
        "synced_at": datetime.utcnow().isoformat() if status == "synced" else None,
        "error_message": error_message,
        "created_at": datetime.utcnow().isoformat(),
    }
    supabase.table("excel_sync_logs").insert(log_entry).execute()


async def retry_failed_syncs(user_id: uuid.UUID, transaction_ids: List[str]) -> Dict[str, Any]:
    """Retry failed synchronizations for specific transactions"""
    supabase = await get_supabase_client()

    # Reset failed items to pending
    supabase.table("sync_outbox").update({
        "sync_status": "pending",
        "retry_count": 0,
        "next_retry_at": datetime.utcnow().isoformat(),
    }).eq("user_id", str(user_id)).in_("transaction_id", transaction_ids).eq("sync_status", "failed").execute()

    # Process them
    return await process_sync_outbox(user_id)


async def get_sync_logs(user_id: uuid.UUID, limit: int = 50) -> List[Dict[str, Any]]:
    """Get synchronization logs"""
    supabase = await get_supabase_client()
    result = supabase.table("excel_sync_logs").select("*").eq("user_id", str(user_id)).order("created_at", desc=True).limit(limit).execute()
    return result.data or []