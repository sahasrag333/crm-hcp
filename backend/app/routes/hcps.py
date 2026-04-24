from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas

router = APIRouter(tags=["HCPs"])


@router.get("/", response_model=List[schemas.HCPResponse])
def get_hcps(
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    query = db.query(models.HCP)
    if search:
        query = query.filter(models.HCP.name.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()


@router.get("/{hcp_id}", response_model=schemas.HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.post("/", response_model=schemas.HCPResponse, status_code=201)
def create_hcp(hcp: schemas.HCPCreate, db: Session = Depends(get_db)):
    db_hcp = models.HCP(**hcp.model_dump())
    db.add(db_hcp)
    db.commit()
    db.refresh(db_hcp)
    return db_hcp


@router.put("/{hcp_id}", response_model=schemas.HCPResponse)
def update_hcp(hcp_id: int, hcp: schemas.HCPCreate, db: Session = Depends(get_db)):
    db_hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not db_hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    for key, value in hcp.model_dump(exclude_unset=True).items():
        setattr(db_hcp, key, value)
    db.commit()
    db.refresh(db_hcp)
    return db_hcp


@router.delete("/{hcp_id}")
def delete_hcp(hcp_id: int, db: Session = Depends(get_db)):
    db_hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not db_hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    db.delete(db_hcp)
    db.commit()
    return {"message": f"HCP {hcp_id} deleted successfully"}


@router.post("/seed", status_code=201)
def seed_hcps(db: Session = Depends(get_db)):
    sample_hcps = [
        {"name": "Dr. Priya Sharma", "specialty": "Cardiologist", "hospital": "Apollo Hospitals", "territory": "Hyderabad North", "email": "p.sharma@apollo.com", "phone": "+91 9876543210"},
        {"name": "Dr. Rajesh Kumar", "specialty": "Oncologist", "hospital": "AIIMS Hyderabad", "territory": "Hyderabad South", "email": "r.kumar@aiims.com", "phone": "+91 9876543211"},
        {"name": "Dr. Meena Patel", "specialty": "Diabetologist", "hospital": "Yashoda Hospitals", "territory": "Secunderabad", "email": "m.patel@yashoda.com", "phone": "+91 9876543212"},
        {"name": "Dr. Suresh Reddy", "specialty": "Pulmonologist", "hospital": "Care Hospitals", "territory": "Hyderabad Central", "email": "s.reddy@care.com", "phone": "+91 9876543213"},
        {"name": "Dr. Anita Singh", "specialty": "Neurologist", "hospital": "Continental Hospitals", "territory": "Gachibowli", "email": "a.singh@continental.com", "phone": "+91 9876543214"},
    ]
    created = []
    for hcp_data in sample_hcps:
        existing = db.query(models.HCP).filter(models.HCP.name == hcp_data["name"]).first()
        if not existing:
            db_hcp = models.HCP(**hcp_data)
            db.add(db_hcp)
            created.append(hcp_data["name"])
    db.commit()
    return {"message": f"Seeded {len(created)} HCPs", "created": created}