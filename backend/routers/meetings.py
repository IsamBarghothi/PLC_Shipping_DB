from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import entities
import schemas

router = APIRouter(prefix="/meetings", tags=["meetings"])

@router.post("/", response_model=schemas.MeetingResponse)
def create_meeting(meeting: schemas.MeetingCreate, db: Session = Depends(get_db)):
    obj = entities.Meeting(**meeting.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@router.get("/", response_model=List[schemas.MeetingResponse])
def list_meetings(db: Session = Depends(get_db)):
    return db.query(entities.Meeting).all()

@router.get("/{meeting_id}", response_model=schemas.MeetingResponse)
def read_meeting(meeting_id: int, db: Session = Depends(get_db)):
    m = db.get(entities.Meeting, meeting_id)
    if not m:
        raise HTTPException(404, "Meeting not found")
    return m
