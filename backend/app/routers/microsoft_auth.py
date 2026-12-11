from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import RedirectResponse
from typing import Dict, Any
import msal
import uuid
from urllib.parse import urlencode

from app.config import settings
from app.dependencies.supabase_auth import get_current_user_id
from app.services.microsoft_graph_service import (
    get_microsoft_auth_url, handle_microsoft_callback,
    list_workbooks, select_workbook, initialize_workbook,
    get_workbook_web_url
)

router = APIRouter()


@router.get("/connect")
async def connect_excel(user_id: uuid.UUID = Depends(get_current_user_id)):
    """Get Microsoft OAuth authorization URL"""
    auth_url = get_microsoft_auth_url(str(user_id))
    return {"auth_url": auth_url}


@router.get("/callback")
async def microsoft_callback(
    request: Request,
):
    """Handle Microsoft OAuth callback"""
    code = request.query_params.get("code")
    state = request.query_params.get("state")  # Contains user_id
    error = request.query_params.get("error")

    if error:
        return RedirectResponse(url=f"{settings.FRONTEND_URL}/excel?error={error}")

    if not code or not state:
        raise HTTPException(status_code=400, detail="Missing code or state")

    try:
        user_id = uuid.UUID(state)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid state parameter")

    await handle_microsoft_callback(user_id, code)

    return RedirectResponse(url=f"{settings.FRONTEND_URL}/excel?connected=true")


@router.get("/workbooks")
async def get_workbooks(user_id: uuid.UUID = Depends(get_current_user_id)):
    """List available workbooks in OneDrive"""
    workbooks = await list_workbooks(user_id)
    return {"workbooks": workbooks}