from pydantic import BaseModel
from typing import Optional
import datetime

# This validates the data coming IN from the user/frontend
class CompanyCreate(BaseModel):
    name_en: str
    name_ar: Optional[str] = None
    registration_number: str
    tax_id: Optional[str] = None
    type: str

# Fields that may be changed on an existing Company; all are optional so the
# API can perform partial updates.
class CompanyUpdate(BaseModel):
    name_en: Optional[str]
    name_ar: Optional[str]
    registration_number: Optional[str]
    tax_id: Optional[str]
    type: Optional[str]
    status: Optional[str]

# This validates the data going OUT to the user/frontend
class CompanyResponse(BaseModel):
    id: int
    name_en: str
    name_ar: Optional[str] = None
    registration_number: str
    tax_id: Optional[str] = None
    type: str
    status: str

    # This config tells Pydantic to translate the SQLAlchemy database model into JSON
    class Config:
        from_attributes = True



# --- INDIVIDUAL SCHEMAS ---

class IndividualCreate(BaseModel):
    national_id: str
    full_name_en: str
    full_name_ar: Optional[str] = None
    mobile: Optional[str] = None
    email: Optional[str] = None
    photo_url: Optional[str] = None
    home_address: Optional[str] = None

class IndividualUpdate(BaseModel):
    full_name_en: Optional[str]
    full_name_ar: Optional[str]
    mobile: Optional[str]
    email: Optional[str]
    photo_url: Optional[str]
    home_address: Optional[str]

class IndividualResponse(BaseModel):
    id: int
    national_id: str
    full_name_en: str
    full_name_ar: Optional[str] = None
    mobile: Optional[str] = None
    email: Optional[str] = None
    photo_url: Optional[str] = None
    home_address: Optional[str] = None

    class Config:
        from_attributes = True

# Meetings and related objects
class MeetingCreate(BaseModel):
    title: str
    meeting_date: Optional[datetime.datetime] = None
    location: Optional[str] = None
    minutes_pdf_url: Optional[str] = None
    attachments: Optional[str] = None

class MeetingResponse(BaseModel):
    id: int
    title: str
    meeting_date: Optional[datetime.datetime] = None
    location: Optional[str] = None
    minutes_pdf_url: Optional[str] = None
    attachments: Optional[str] = None

    class Config:
        from_attributes = True


# Meeting Attendees
class MeetingAttendeeCreate(BaseModel):
    meeting_id: int
    individual_id: int
    role: str
    present: Optional[bool] = False

class MeetingAttendeeResponse(MeetingAttendeeCreate):
    id: int

    class Config:
        from_attributes = True


# Agenda Items
class MeetingAgendaItemCreate(BaseModel):
    meeting_id: int
    sequence_no: int
    title: str
    decision_text: Optional[str] = None

class MeetingAgendaItemResponse(MeetingAgendaItemCreate):
    id: int

    class Config:
        from_attributes = True


# Action Items
class ActionItemCreate(BaseModel):
    agenda_item_id: int
    assigned_to_id: int
    description: str
    due_date: Optional[datetime.date] = None
    status: Optional[str] = "Open"

class ActionItemResponse(ActionItemCreate):
    id: int

    class Config:
        from_attributes = True


# Users
class UserCreate(BaseModel):
    username: str
    password_hash: str
    role: Optional[str] = "Staff"

class UserResponse(UserCreate):
    id: int

    class Config:
        from_attributes = True


# Audit Logs
class AuditLogCreate(BaseModel):
    user_id: int
    table_name: str
    action: str
    changes: Optional[str] = None

class AuditLogResponse(AuditLogCreate):
    id: int
    timestamp: datetime.datetime

    class Config:
        from_attributes = True


# Company Addresses
class CompanyAddressCreate(BaseModel):
    company_id: int
    city: Optional[str] = None
    governorate: Optional[str] = None
    address_line: Optional[str] = None
    is_primary: Optional[bool] = False

class CompanyAddressResponse(CompanyAddressCreate):
    id: int

    class Config:
        from_attributes = True


# Company Documents
class CompanyDocumentCreate(BaseModel):
    company_id: int
    doc_type: str
    file_url: str
    expiry_date: Optional[datetime.date] = None

class CompanyDocumentResponse(CompanyDocumentCreate):
    id: int

    class Config:
        from_attributes = True


# Company Representatives
class CompanyRepresentativeCreate(BaseModel):
    company_id: int
    individual_id: int
    role: str
    start_date: Optional[datetime.date] = None
    active: Optional[bool] = True

class CompanyRepresentativeResponse(CompanyRepresentativeCreate):
    id: int

    class Config:
        from_attributes = True


class MeetingAgendaItemCreate(BaseModel):
    meeting_id: int
    sequence_no: int
    title: str
    decision_text: Optional[str] = None

class MeetingAgendaItemResponse(MeetingAgendaItemCreate):
    id: int
    class Config:
        from_attributes = True

# …similar for ActionItem, User, AuditLog…

class CompanyUpdate(BaseModel):
    name_en: Optional[str]
    name_ar: Optional[str]
    registration_number: Optional[str]
    tax_id: Optional[str]
    type: Optional[str]
    status: Optional[str]