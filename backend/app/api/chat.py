from fastapi import APIRouter, Depends
from app.database.schemas import ChatRequest
from app.models.user_model import User
from app.auth.auth_service import get_current_user
from app.services.gemini_service import chat_with_gemini

router = APIRouter(prefix="/api/chat", tags=["Chat"])

@router.post("/")
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user)
):
    reply = chat_with_gemini(request.message)
    return {"reply": reply}
