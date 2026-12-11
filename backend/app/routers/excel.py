from fastapi import APIRouter, Depends, HTTPException, status
from typing import Optional
import uuid

from app.config import settings
from app.dependencies.supabase_auth import get_current_user_id
from app.services.microsoft_graph_service import (
    select_workbook, initialize_workbook,
    get_sync_status, get_workbook_web_url
)
from app.services.sync_service import sync_pending_transactions, retry_failed_syncs

router = APIRouter()


@router.post("/select-workbook")
async def select_workbook_endpoint(
    request: dict,
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Select and initialize a workbook for sync"""
    workbook_id = request.get("workbook_id")
    if not workbook_id:
        raise HTTPException(status_code=400, detail="workbook_id is required")

    success, message, workbook_name = await select_workbook(user_id, workbook_id)
    if success:
        # Initialize worksheets and tables
        await initialize_workbook(user_id)
    return {"success": success, "message": message, "workbook_name": workbook_name}


@router.get("/status")
async def get_excel_sync_status(
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Get Excel sync connection status"""
    return await get_sync_status(user_id)


@router.post("/sync")
async def trigger_sync(
    request: dict,
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Manually trigger Excel synchronization"""
    sync_all = request.get("sync_all", True)
    transaction_ids = request.get("transaction_ids")

    if transaction_ids:
        result = await retry_failed_syncs(user_id, transaction_ids)
    else:
        result = await sync_pending_transactions(user_id)

    return result


@router.post("/retry")
async def retry_failed(
    request: dict,
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Retry failed synchronizations"""
    transaction_ids = request.get("transaction_ids", [])
    if not transaction_ids:
        raise HTTPException(status_code=400, detail="Transaction IDs required for retry")

    result = await retry_failed_syncs(user_id, transaction_ids)
    return result


@router.get("/open-link")
async def get_excel_open_link(
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Get URL to open workbook in Excel Online"""
    url = await get_workbook_web_url(user_id)
    if not url:
        raise HTTPException(status_code=404, detail="No workbook connected")
    return {"url": url}


@router.post("/disconnect")
async def disconnect_excel(
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Disconnect Excel integration"""
    from supabase import create_client
    from app.config import settings

    supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

    result = supabase.table("excel_connections").delete().eq("user_id", str(user_id)).execute()
    return {"success": True, "message": "Excel disconnected"}