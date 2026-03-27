from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from database import get_db
from models import entities
import schemas

router = APIRouter(prefix="/individuals", tags=["individuals"])

@router.post("/", response_model=schemas.IndividualResponse)
def create_individual(individual: schemas.IndividualCreate, db: Session = Depends(get_db)):
    obj = entities.Individual(**individual.model_dump())
    db.add(obj)
    try:
        db.commit()
        db.refresh(obj)
        return obj
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "Individual with this national ID already exists")


@router.get("/", response_model=List[schemas.IndividualResponse])
def list_individuals(db: Session = Depends(get_db)):
    return db.query(entities.Individual).all()


@router.get("/{individual_id}", response_model=schemas.IndividualResponse)
def read_individual(individual_id: int, db: Session = Depends(get_db)):
    i = db.get(entities.Individual, individual_id)
    if not i:
        raise HTTPException(404, "Individual not found")
    return i


@router.put("/{individual_id}", response_model=schemas.IndividualResponse)
def update_individual(individual_id: int, data: schemas.IndividualUpdate, db: Session = Depends(get_db)):
    i = db.get(entities.Individual, individual_id)
    if not i:
        raise HTTPException(404, "Individual not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(i, field, value)
    db.commit()
    db.refresh(i)
    return i


@router.delete("/{individual_id}", status_code=204)
def delete_individual(individual_id: int, db: Session = Depends(get_db)):
    i = db.get(entities.Individual, individual_id)
    if not i:
        raise HTTPException(404, "Individual not found")
    db.delete(i)
    db.commit()
