from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import interactions, hcps, chat

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CRM HCP API",
    description="AI-First CRM for Healthcare Professional interaction logging",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(hcps.router, prefix="/hcps")
app.include_router(interactions.router, prefix="/interactions")
app.include_router(chat.router, prefix="/chat")


@app.get("/")
def root():
    return {
        "message": "CRM HCP API is running",
        "docs": "http://localhost:8000/docs",
        "agent": "LangGraph + gemma2-9b-it (Groq)",
        "tools": [
            "log_interaction",
            "edit_interaction",
            "search_hcp",
            "get_interaction_history",
            "suggest_next_action",
        ],
    }