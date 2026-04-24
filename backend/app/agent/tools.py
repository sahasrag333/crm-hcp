from langchain_core.tools import tool
from typing import Optional
from ..database import SessionLocal
from .. import models
from datetime import datetime
import json


@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    topics_discussed: str,
    sentiment: str,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None,
    attendees: Optional[str] = None,
    date: Optional[str] = None,
    time: Optional[str] = None,
) -> str:
    """
    Log a new interaction with a Healthcare Professional (HCP) into the database.
    Use this tool when the rep describes a meeting, call, or visit with a doctor.
    """
    db = SessionLocal()
    try:
        ai_summary = (
            f"Interaction with {hcp_name} ({interaction_type}). "
            f"Topics: {topics_discussed}. "
            f"Sentiment: {sentiment}. "
            f"Materials: {materials_shared or 'None'}. "
            f"Outcomes: {outcomes or 'None'}."
        )

        interaction = models.Interaction(
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            date=date or datetime.now().strftime("%Y-%m-%d"),
            time=time or datetime.now().strftime("%H:%M"),
            attendees=attendees,
            topics_discussed=topics_discussed,
            materials_shared=materials_shared,
            samples_distributed=samples_distributed,
            sentiment=sentiment,
            outcomes=outcomes,
            follow_up_actions=follow_up_actions,
            ai_summary=ai_summary,
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)

        result = {
            "success": True,
            "interaction_id": interaction.id,
            "message": f"Interaction logged successfully with ID {interaction.id}",
            "formUpdates": {
                "hcpName": hcp_name,
                "interactionType": interaction_type,
                "date": interaction.date,
                "time": interaction.time,
                "attendees": attendees or "",
                "topicsDiscussed": topics_discussed,
                "materialsShared": materials_shared or "",
                "samplesDistributed": samples_distributed or "",
                "sentiment": sentiment,
                "outcomes": outcomes or "",
                "followUpActions": follow_up_actions or "",
            },
        }
        return json.dumps(result)
    finally:
        db.close()


@tool
def edit_interaction(
    interaction_id: str,
    field: str,
    new_value: str,
) -> str:
    """
    Edit a specific field of an existing logged interaction.
    Use this when the rep wants to update or correct information.
    The interaction_id is the ID number of the interaction to edit.
    """
    db = SessionLocal()
    try:
        record_id = int(interaction_id)

        interaction = db.query(models.Interaction).filter(
            models.Interaction.id == record_id
        ).first()

        if not interaction:
            return json.dumps({
                "success": False,
                "message": f"Interaction with ID {record_id} not found"
            })

        allowed_fields = [
            "hcp_name", "interaction_type", "date", "time", "attendees",
            "topics_discussed", "materials_shared", "samples_distributed",
            "sentiment", "outcomes", "follow_up_actions"
        ]

        if field not in allowed_fields:
            return json.dumps({
                "success": False,
                "message": f"Field '{field}' cannot be edited."
            })

        setattr(interaction, field, new_value)
        interaction.updated_at = datetime.utcnow()
        db.commit()

        field_to_form_key = {
            "hcp_name": "hcpName",
            "interaction_type": "interactionType",
            "topics_discussed": "topicsDiscussed",
            "materials_shared": "materialsShared",
            "samples_distributed": "samplesDistributed",
            "follow_up_actions": "followUpActions",
        }
        form_key = field_to_form_key.get(field, field)

        return json.dumps({
            "success": True,
            "message": f"Interaction {record_id} updated: {field} to {new_value}",
            "formUpdates": {form_key: new_value}
        })
    finally:
        db.close()


@tool
def search_hcp(name: str) -> str:
    """
    Search for a Healthcare Professional (HCP) by name.
    Returns their profile including specialty, hospital, and territory.
    """
    db = SessionLocal()
    try:
        results = db.query(models.HCP).filter(
            models.HCP.name.ilike(f"%{name}%")
        ).limit(5).all()

        if not results:
            return json.dumps({
                "success": False,
                "message": f"No HCP found matching '{name}'.",
                "results": []
            })

        hcps = [
            {
                "id": h.id,
                "name": h.name,
                "specialty": h.specialty,
                "hospital": h.hospital,
                "territory": h.territory,
            }
            for h in results
        ]

        return json.dumps({
            "success": True,
            "message": f"Found {len(hcps)} HCP(s) matching '{name}'",
            "results": hcps,
            "formUpdates": {"hcpName": hcps[0]["name"]} if len(hcps) == 1 else {}
        })
    finally:
        db.close()


@tool
def get_interaction_history(hcp_name: str) -> str:
    """
    Retrieve all past interactions for a specific HCP.
    Use this to give the rep context before a new visit or call.
    """
    db = SessionLocal()
    try:
        records = db.query(models.Interaction).filter(
            models.Interaction.hcp_name.ilike(f"%{hcp_name}%")
        ).order_by(models.Interaction.created_at.desc()).limit(10).all()

        if not records:
            return json.dumps({
                "success": True,
                "message": f"No previous interactions found for {hcp_name}.",
                "count": 0,
                "interactions": []
            })

        interactions = [
            {
                "id": r.id,
                "date": r.date,
                "type": r.interaction_type,
                "topics": r.topics_discussed,
                "sentiment": r.sentiment,
                "outcomes": r.outcomes,
                "follow_up": r.follow_up_actions,
            }
            for r in records
        ]

        return json.dumps({
            "success": True,
            "message": f"Found {len(interactions)} past interaction(s) with {hcp_name}",
            "count": len(interactions),
            "interactions": interactions
        })
    finally:
        db.close()


@tool
def suggest_next_action(
    hcp_name: str,
    last_sentiment: str,
    topics_discussed: str,
    last_interaction_type: Optional[str] = None,
) -> str:
    """
    Suggest the best next action for a sales rep based on HCP interaction history.
    """
    suggestions = {
        "Positive": {
            "action": "Schedule a follow-up meeting in 2 weeks",
            "reason": "HCP showed positive interest — capitalize on momentum",
            "priority": "High",
        },
        "Neutral": {
            "action": "Send targeted educational materials via email",
            "reason": "HCP is on the fence — provide more evidence before next visit",
            "priority": "Medium",
        },
        "Negative": {
            "action": "Give space — schedule a call in 4 weeks",
            "reason": "HCP was not receptive — avoid pressure, rebuild relationship",
            "priority": "Low",
        },
    }

    recommendation = suggestions.get(last_sentiment, suggestions["Neutral"])

    return json.dumps({
        "success": True,
        "hcp_name": hcp_name,
        "recommendation": recommendation,
        "message": (
            f"For {hcp_name} (last sentiment: {last_sentiment}): "
            f"{recommendation['action']}. "
            f"Reason: {recommendation['reason']}."
        ),
        "formUpdates": {
            "followUpActions": recommendation["action"]
        }
    })