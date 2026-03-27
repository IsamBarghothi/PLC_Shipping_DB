from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List
import os
import shutil
from database import engine, SessionLocal, get_db
from models import entities
import schemas

# Create the tables if they don't exist
entities.Base.metadata.create_all(bind=engine)

app = FastAPI(title="PLC Shipping API")

# Ensure upload directory exists
os.makedirs("static/uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# CORS middleware so React/Vue/etc can reach the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    # Generate an optional unique name or keep original (kept clean for simplicity)
    file_location = f"static/uploads/{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    # The URL matches our mounted static files endpoint
    return {"url": f"http://localhost:8000/static/uploads/{file.filename}"}

@app.get("/")
def read_root():
    return {"message": "The PLC Shipping API is online!"}


# ==========================================
# COMPANIES ENDPOINTS
# ==========================================

@app.post("/companies/", response_model=schemas.CompanyResponse)
def create_company(company: schemas.CompanyCreate, db: Session = Depends(get_db)):
    new_company = entities.Company(**company.model_dump())
    db.add(new_company)
    try:
        db.commit()
        db.refresh(new_company)
        return new_company
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A company with this registration number already exists.")


@app.get("/companies/", response_model=List[schemas.CompanyResponse])
def get_all_companies(db: Session = Depends(get_db)):
    companies = db.query(entities.Company).all()
    return companies


@app.get("/companies/{company_id}", response_model=schemas.CompanyResponse)
def get_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(entities.Company).filter(entities.Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@app.put("/companies/{company_id}", response_model=schemas.CompanyResponse)
def update_company(company_id: int, data: schemas.CompanyUpdate, db: Session = Depends(get_db)):
    company = db.get(entities.Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(company, field, value)
    db.commit()
    db.refresh(company)
    return company


@app.delete("/companies/{company_id}", status_code=204)
def delete_company(company_id: int, db: Session = Depends(get_db)):
    company = db.get(entities.Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    db.delete(company)
    db.commit()


# ==========================================
# INDIVIDUALS ENDPOINTS
# ==========================================

@app.post("/individuals/", response_model=schemas.IndividualResponse)
def create_individual(individual: schemas.IndividualCreate, db: Session = Depends(get_db)):
    new_individual = entities.Individual(**individual.model_dump())
    db.add(new_individual)
    try:
        db.commit()
        db.refresh(new_individual)
        return new_individual
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Database Integrity Error: {str(e.orig)}")


@app.get("/individuals/", response_model=List[schemas.IndividualResponse])
def get_all_individuals(db: Session = Depends(get_db)):
    individuals = db.query(entities.Individual).all()
    return individuals


@app.get("/individuals/{individual_id}", response_model=schemas.IndividualResponse)
def get_individual(individual_id: int, db: Session = Depends(get_db)):
    individual = db.get(entities.Individual, individual_id)
    if not individual:
        raise HTTPException(status_code=404, detail="Individual not found")
    return individual


@app.put("/individuals/{individual_id}", response_model=schemas.IndividualResponse)
def update_individual(individual_id: int, data: schemas.IndividualUpdate, db: Session = Depends(get_db)):
    individual = db.get(entities.Individual, individual_id)
    if not individual:
        raise HTTPException(status_code=404, detail="Individual not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(individual, field, value)
    db.commit()
    db.refresh(individual)
    return individual


@app.delete("/individuals/{individual_id}", status_code=204)
def delete_individual(individual_id: int, db: Session = Depends(get_db)):
    individual = db.get(entities.Individual, individual_id)
    if not individual:
        raise HTTPException(status_code=404, detail="Individual not found")
    db.delete(individual)
    db.commit()


# ==========================================
# MEETINGS ENDPOINTS
# ==========================================

@app.post("/meetings/", response_model=schemas.MeetingResponse)
def create_meeting(meeting: schemas.MeetingCreate, db: Session = Depends(get_db)):
    obj = entities.Meeting(**meeting.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/meetings/", response_model=List[schemas.MeetingResponse])
def get_all_meetings(db: Session = Depends(get_db)):
    return db.query(entities.Meeting).all()

@app.get("/meetings/{meeting_id}", response_model=schemas.MeetingResponse)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = db.get(entities.Meeting, meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

@app.put("/meetings/{meeting_id}", response_model=schemas.MeetingResponse)
def update_meeting(meeting_id: int, data: schemas.MeetingCreate, db: Session = Depends(get_db)):
    meeting = db.get(entities.Meeting, meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(meeting, field, value)
    db.commit()
    db.refresh(meeting)
    return meeting

@app.delete("/meetings/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = db.get(entities.Meeting, meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()


# ==========================================
# MEETING ATTENDEES ENDPOINTS
# ==========================================

@app.post("/meeting-attendees/", response_model=schemas.MeetingAttendeeResponse)
def create_meeting_attendee(attendee: schemas.MeetingAttendeeCreate, db: Session = Depends(get_db)):
    obj = entities.MeetingAttendee(**attendee.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/meeting-attendees/", response_model=List[schemas.MeetingAttendeeResponse])
def get_all_meeting_attendees(db: Session = Depends(get_db)):
    return db.query(entities.MeetingAttendee).all()

@app.get("/meeting-attendees/{attendee_id}", response_model=schemas.MeetingAttendeeResponse)
def get_meeting_attendee(attendee_id: int, db: Session = Depends(get_db)):
    attendee = db.get(entities.MeetingAttendee, attendee_id)
    if not attendee:
        raise HTTPException(status_code=404, detail="Meeting attendee not found")
    return attendee

@app.put("/meeting-attendees/{attendee_id}", response_model=schemas.MeetingAttendeeResponse)
def update_meeting_attendee(attendee_id: int, data: schemas.MeetingAttendeeCreate, db: Session = Depends(get_db)):
    attendee = db.get(entities.MeetingAttendee, attendee_id)
    if not attendee:
        raise HTTPException(status_code=404, detail="Meeting attendee not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(attendee, field, value)
    db.commit()
    db.refresh(attendee)
    return attendee

@app.delete("/meeting-attendees/{attendee_id}", status_code=204)
def delete_meeting_attendee(attendee_id: int, db: Session = Depends(get_db)):
    attendee = db.get(entities.MeetingAttendee, attendee_id)
    if not attendee:
        raise HTTPException(status_code=404, detail="Meeting attendee not found")
    db.delete(attendee)
    db.commit()


# ==========================================
# MEETING AGENDA ITEMS ENDPOINTS
# ==========================================

@app.post("/meeting-agenda-items/", response_model=schemas.MeetingAgendaItemResponse)
def create_meeting_agenda_item(item: schemas.MeetingAgendaItemCreate, db: Session = Depends(get_db)):
    obj = entities.MeetingAgendaItem(**item.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/meeting-agenda-items/", response_model=List[schemas.MeetingAgendaItemResponse])
def get_all_meeting_agenda_items(db: Session = Depends(get_db)):
    return db.query(entities.MeetingAgendaItem).all()

@app.get("/meeting-agenda-items/{item_id}", response_model=schemas.MeetingAgendaItemResponse)
def get_meeting_agenda_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(entities.MeetingAgendaItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Meeting agenda item not found")
    return item

@app.put("/meeting-agenda-items/{item_id}", response_model=schemas.MeetingAgendaItemResponse)
def update_meeting_agenda_item(item_id: int, data: schemas.MeetingAgendaItemCreate, db: Session = Depends(get_db)):
    item = db.get(entities.MeetingAgendaItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Meeting agenda item not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item

@app.delete("/meeting-agenda-items/{item_id}", status_code=204)
def delete_meeting_agenda_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(entities.MeetingAgendaItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Meeting agenda item not found")
    db.delete(item)
    db.commit()


# ==========================================
# ACTION ITEMS ENDPOINTS
# ==========================================

@app.post("/action-items/", response_model=schemas.ActionItemResponse)
def create_action_item(item: schemas.ActionItemCreate, db: Session = Depends(get_db)):
    obj = entities.ActionItem(**item.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/action-items/", response_model=List[schemas.ActionItemResponse])
def get_all_action_items(db: Session = Depends(get_db)):
    return db.query(entities.ActionItem).all()

@app.get("/action-items/{item_id}", response_model=schemas.ActionItemResponse)
def get_action_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(entities.ActionItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    return item

@app.put("/action-items/{item_id}", response_model=schemas.ActionItemResponse)
def update_action_item(item_id: int, data: schemas.ActionItemCreate, db: Session = Depends(get_db)):
    item = db.get(entities.ActionItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item

@app.delete("/action-items/{item_id}", status_code=204)
def delete_action_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(entities.ActionItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    db.delete(item)
    db.commit()


# ==========================================
# USERS ENDPOINTS
# ==========================================

@app.post("/users/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    obj = entities.User(**user.model_dump())
    db.add(obj)
    try:
        db.commit()
        db.refresh(obj)
        return obj
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Username already exists")

@app.get("/users/", response_model=List[schemas.UserResponse])
def get_all_users(db: Session = Depends(get_db)):
    return db.query(entities.User).all()

@app.get("/users/{user_id}", response_model=schemas.UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.get(entities.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{user_id}", response_model=schemas.UserResponse)
def update_user(user_id: int, data: schemas.UserCreate, db: Session = Depends(get_db)):
    user = db.get(entities.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user

@app.delete("/users/{user_id}", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.get(entities.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()


# ==========================================
# AUDIT LOGS ENDPOINTS
# ==========================================

@app.post("/audit-logs/", response_model=schemas.AuditLogResponse)
def create_audit_log(log: schemas.AuditLogCreate, db: Session = Depends(get_db)):
    obj = entities.AuditLog(**log.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/audit-logs/", response_model=List[schemas.AuditLogResponse])
def get_all_audit_logs(db: Session = Depends(get_db)):
    return db.query(entities.AuditLog).all()

@app.get("/audit-logs/{log_id}", response_model=schemas.AuditLogResponse)
def get_audit_log(log_id: int, db: Session = Depends(get_db)):
    log = db.get(entities.AuditLog, log_id)
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    return log

@app.put("/audit-logs/{log_id}", response_model=schemas.AuditLogResponse)
def update_audit_log(log_id: int, data: schemas.AuditLogCreate, db: Session = Depends(get_db)):
    log = db.get(entities.AuditLog, log_id)
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log

@app.delete("/audit-logs/{log_id}", status_code=204)
def delete_audit_log(log_id: int, db: Session = Depends(get_db)):
    log = db.get(entities.AuditLog, log_id)
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    db.delete(log)
    db.commit()


# ==========================================
# COMPANY ADDRESSES ENDPOINTS
# ==========================================

@app.post("/company-addresses/", response_model=schemas.CompanyAddressResponse)
def create_company_address(address: schemas.CompanyAddressCreate, db: Session = Depends(get_db)):
    obj = entities.CompanyAddress(**address.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/company-addresses/", response_model=List[schemas.CompanyAddressResponse])
def get_all_company_addresses(db: Session = Depends(get_db)):
    return db.query(entities.CompanyAddress).all()

@app.get("/company-addresses/{address_id}", response_model=schemas.CompanyAddressResponse)
def get_company_address(address_id: int, db: Session = Depends(get_db)):
    address = db.get(entities.CompanyAddress, address_id)
    if not address:
        raise HTTPException(status_code=404, detail="Company address not found")
    return address

@app.put("/company-addresses/{address_id}", response_model=schemas.CompanyAddressResponse)
def update_company_address(address_id: int, data: schemas.CompanyAddressCreate, db: Session = Depends(get_db)):
    address = db.get(entities.CompanyAddress, address_id)
    if not address:
        raise HTTPException(status_code=404, detail="Company address not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(address, field, value)
    db.commit()
    db.refresh(address)
    return address

@app.delete("/company-addresses/{address_id}", status_code=204)
def delete_company_address(address_id: int, db: Session = Depends(get_db)):
    address = db.get(entities.CompanyAddress, address_id)
    if not address:
        raise HTTPException(status_code=404, detail="Company address not found")
    db.delete(address)
    db.commit()


# ==========================================
# COMPANY DOCUMENTS ENDPOINTS
# ==========================================

@app.post("/company-documents/", response_model=schemas.CompanyDocumentResponse)
def create_company_document(document: schemas.CompanyDocumentCreate, db: Session = Depends(get_db)):
    obj = entities.CompanyDocument(**document.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/company-documents/", response_model=List[schemas.CompanyDocumentResponse])
def get_all_company_documents(db: Session = Depends(get_db)):
    return db.query(entities.CompanyDocument).all()

@app.get("/company-documents/{document_id}", response_model=schemas.CompanyDocumentResponse)
def get_company_document(document_id: int, db: Session = Depends(get_db)):
    document = db.get(entities.CompanyDocument, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Company document not found")
    return document

@app.put("/company-documents/{document_id}", response_model=schemas.CompanyDocumentResponse)
def update_company_document(document_id: int, data: schemas.CompanyDocumentCreate, db: Session = Depends(get_db)):
    document = db.get(entities.CompanyDocument, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Company document not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(document, field, value)
    db.commit()
    db.refresh(document)
    return document

@app.delete("/company-documents/{document_id}", status_code=204)
def delete_company_document(document_id: int, db: Session = Depends(get_db)):
    document = db.get(entities.CompanyDocument, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Company document not found")
    db.delete(document)
    db.commit()


# ==========================================
# COMPANY REPRESENTATIVES ENDPOINTS
# ==========================================

@app.post("/company-representatives/", response_model=schemas.CompanyRepresentativeResponse)
def create_company_representative(representative: schemas.CompanyRepresentativeCreate, db: Session = Depends(get_db)):
    obj = entities.CompanyRepresentative(**representative.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.get("/company-representatives/", response_model=List[schemas.CompanyRepresentativeResponse])
def get_all_company_representatives(db: Session = Depends(get_db)):
    return db.query(entities.CompanyRepresentative).all()

@app.get("/company-representatives/{representative_id}", response_model=schemas.CompanyRepresentativeResponse)
def get_company_representative(representative_id: int, db: Session = Depends(get_db)):
    representative = db.get(entities.CompanyRepresentative, representative_id)
    if not representative:
        raise HTTPException(status_code=404, detail="Company representative not found")
    return representative

@app.put("/company-representatives/{representative_id}", response_model=schemas.CompanyRepresentativeResponse)
def update_company_representative(representative_id: int, data: schemas.CompanyRepresentativeCreate, db: Session = Depends(get_db)):
    representative = db.get(entities.CompanyRepresentative, representative_id)
    if not representative:
        raise HTTPException(status_code=404, detail="Company representative not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(representative, field, value)
    db.commit()
    db.refresh(representative)
    return representative

@app.delete("/company-representatives/{representative_id}", status_code=204)
def delete_company_representative(representative_id: int, db: Session = Depends(get_db)):
    representative = db.get(entities.CompanyRepresentative, representative_id)
    if not representative:
        raise HTTPException(status_code=404, detail="Company representative not found")
    db.delete(representative)
    db.commit()
