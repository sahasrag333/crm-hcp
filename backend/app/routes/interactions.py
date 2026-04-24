from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter(tags=["Interactions"])


@router.get("/", response_model=List[schemas.InteractionResponse])
def get_interactions(
    hcp_id: Optional[int] = Query(None),
    hcp_name: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    query = db.query(models.Interaction)
    if hcp_id:
        query = query.filter(models.Interaction.hcp_id == hcp_id)
    if hcp_name:
        query = query.filter(models.Interaction.hcp_name.ilike(f"%{hcp_name}%"))
    return query.order_by(models.Interaction.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{interaction_id}", response_model=schemas.InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(models.Interaction).filter(
        models.Interaction.id == interaction_id
    ).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.post("/", response_model=schemas.InteractionResponse, status_code=201)
def create_interaction(
    interaction: schemas.InteractionCreate,
    db: Session = Depends(get_db),
):
    db_interaction = models.Interaction(**interaction.model_dump())
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction


@router.put("/{interaction_id}", response_model=schemas.InteractionResponse)
def update_interaction(
    interaction_id: int,
    interaction: schemas.InteractionUpdate,
    db: Session = Depends(get_db),
):
    db_interaction = db.query(models.Interaction).filter(
        models.Interaction.id == interaction_id
    ).first()
    if not db_interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    for key, value in interaction.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(db_interaction, key, value)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction


@router.delete("/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    db_interaction = db.query(models.Interaction).filter(
        models.Interaction.id == interaction_id
    ).first()
    if not db_interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(db_interaction)
    db.commit()
    return {"message": f"Interaction {interaction_id} deleted"}