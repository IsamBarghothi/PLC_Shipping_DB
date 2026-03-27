from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from database import get_db
from models import entities
import schemas

router = APIRouter(prefix="/companies", tags=["companies"])

@router.post("/", response_model=schemas.CompanyResponse)
def create_company(company: schemas.CompanyCreate, db: Session = Depends(get_db)):
    obj = entities.Company(**company.model_dump())
    db.add(obj)
    try:
        db.commit()
        db.refresh(obj)
        return obj
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "Company with this registration number already exists")


@router.get("/", response_model=List[schemas.CompanyResponse])
def list_companies(db: Session = Depends(get_db)):
    return db.query(entities.Company).all()


@router.get("/{company_id}", response_model=schemas.CompanyResponse)
def read_company(company_id: int, db: Session = Depends(get_db)):
    c = db.get(entities.Company, company_id)
    if not c:
        raise HTTPException(404, "Company not found")
    return c


@router.put("/{company_id}", response_model=schemas.CompanyResponse)
def update_company(company_id: int, data: schemas.CompanyUpdate, db: Session = Depends(get_db)):
    c = db.get(entities.Company, company_id)
    if not c:
        raise HTTPException(404, "Company not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(c, field, value)
    db.commit()
    db.refresh(c)
    return c


@router.delete("/{company_id}", status_code=204)
def delete_company(company_id: int, db: Session = Depends(get_db)):
    c = db.get(entities.Company, company_id)
    if not c:
        raise HTTPException(404, "Company not found")
    db.delete(c)
    db.commit()
