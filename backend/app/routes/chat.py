from fastapi import APIRouter
from ..schemas import ChatRequest, ChatResponse
from ..agent.graph import run_agent

router = APIRouter(tags=["Chat"])


@router.post("/", response_model=ChatResponse)
async def chat(req: ChatRequest):
    history = [{"role": m.role, "content": m.content} for m in (req.history or [])]
    result = await run_agent(req.message, history)
    return ChatResponse(
        reply=result["reply"],
        formUpdates=result.get("formUpdates", {}),
        tool_used=result.get("tool_used"),
    )


@router.get("/health")
def health():
    return {"status": "ok", "agent": "LangGraph ReAct + gemma2-9b-it via Groq"}