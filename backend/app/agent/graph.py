from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from .tools import (
    log_interaction,
    edit_interaction,
    search_hcp,
    get_interaction_history,
    suggest_next_action,
)
from dotenv import load_dotenv
import os
import json
from datetime import datetime

load_dotenv()

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.1,
    max_tokens=2048,
)

tools = [
    log_interaction,
    edit_interaction,
    search_hcp,
    get_interaction_history,
    suggest_next_action,
]

SYSTEM_PROMPT = f"""You are an AI assistant embedded in a pharma CRM system for field sales representatives.
Today's date is {datetime.now().strftime("%Y-%m-%d")} and current time is {datetime.now().strftime("%H:%M")}.

You have access to these 5 tools:
1. log_interaction — Use when the rep describes a meeting, call, or visit with a doctor
2. edit_interaction — Use when the rep wants to update a previously logged interaction
3. search_hcp — Use when the rep asks to find a doctor by name
4. get_interaction_history — Use when the rep asks about past interactions with an HCP
5. suggest_next_action — Use when the rep asks what to do next with an HCP

RULES:
- Always use a tool when the intent is clear.
- Extract structured data from natural language.
- If sentiment is not mentioned, infer it from the tone.
- If interaction_type is not mentioned, default to Meeting.
- Be concise and professional.
- After logging an interaction, always offer to suggest a next action.
"""

agent_graph = create_react_agent(llm, tools)


async def run_agent(user_message: str, history: list = None) -> dict:
    messages = [SystemMessage(content=SYSTEM_PROMPT)]

    if history:
        for msg in history[-6:]:
            if msg.get("role") == "user":
                messages.append(HumanMessage(content=msg["content"]))

    messages.append(HumanMessage(content=user_message))

    try:
        result = await agent_graph.ainvoke({"messages": messages})

        all_messages = result.get("messages", [])
        final_message = all_messages[-1]
        reply_text = final_message.content

        tool_used = None
        form_updates = {}

        for msg in all_messages:
            if hasattr(msg, "tool_calls") and msg.tool_calls:
                for tc in msg.tool_calls:
                    tool_used = tc.get("name", None)

            if hasattr(msg, "content") and isinstance(msg.content, str):
                try:
                    parsed = json.loads(msg.content)
                    if isinstance(parsed, dict) and "formUpdates" in parsed:
                        fu = parsed["formUpdates"]
                        if fu:
                            form_updates.update(fu)
                except (json.JSONDecodeError, TypeError):
                    pass

        return {
            "reply": reply_text,
            "formUpdates": form_updates,
            "tool_used": tool_used,
        }

    except Exception as e:
        return {
            "reply": f"I encountered an error: {str(e)}. Please try again.",
            "formUpdates": {},
            "tool_used": None,
        }