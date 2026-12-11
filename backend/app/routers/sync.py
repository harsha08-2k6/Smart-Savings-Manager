from fastapi import APIRouter, Depends, HTTPException
from typing import List
import uuid

from app.dependencies.supabase_auth import get_current_user_id
from app.services.sync_service import (
    get_sync_outbox_status, process_sync_outbox,
    get_sync_logs
)

router = APIRouter()


@router.get("/outbox/status")
async def get_outbox_status(
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Get sync outbox status"""
    return await get_sync_outbox_status(user_id)


@router.post("/outbox/process")
async def process_outbox(
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Process pending sync outbox items"""
    return await process_sync_outbox(user_id)


@router.get("/logs")
async def get_sync_logs_endpoint(
    limit: int = 50,
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    """Get synchronization logs"""
    return await get_sync_logs(user_id, limit)