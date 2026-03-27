from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean, Date, Enum
from sqlalchemy.orm import relationship, declarative_base
import datetime

Base = declarative_base()


# ==========================================
# 1. COMPANIES & RELATED TABLES
# ==========================================
class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name_en = Column(String, nullable=False)
    name_ar = Column(String)
    registration_number = Column(String, unique=True)
    tax_id = Column(String)
    type = Column(String)  # Importer/Exporter/Shipping Line
    status = Column(String, default="Active")

    # Relationships
    addresses = relationship("CompanyAddress", back_populates="company", cascade="all, delete")
    documents = relationship("CompanyDocument", back_populates="company", cascade="all, delete")
    representatives = relationship("CompanyRepresentative", back_populates="company")


class CompanyAddress(Base):
    __tablename__ = "company_addresses"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    city = Column(String)
    governorate = Column(String)
    address_line = Column(String)
    is_primary = Column(Boolean, default=False)

    company = relationship("Company", back_populates="addresses")


class CompanyDocument(Base):
    __tablename__ = "company_documents"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    doc_type = Column(String)  # License/Reg/Cert
    file_url = Column(String, nullable=False)  # Path to the image/pdf
    expiry_date = Column(Date)

    company = relationship("Company", back_populates="documents")


# ==========================================
# 2. INDIVIDUALS & REPRESENTATIVES
# ==========================================
class Individual(Base):
    __tablename__ = "individuals"

    id = Column(Integer, primary_key=True, index=True)
    national_id = Column(String, unique=True, nullable=False)
    full_name_en = Column(String)
    full_name_ar = Column(String)
    mobile = Column(String)
    email = Column(String)
    photo_url = Column(String)
    home_address = Column(String)

    # Relationships
    companies_represented = relationship("CompanyRepresentative", back_populates="individual")
    meetings_attended = relationship("MeetingAttendee", back_populates="individual")


# Many-to-Many Join Table
class CompanyRepresentative(Base):
    __tablename__ = "company_representatives"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    individual_id = Column(Integer, ForeignKey("individuals.id"))
    role = Column(String)  # Director/Agent/Staff
    start_date = Column(Date)
    active = Column(Boolean, default=True)

    company = relationship("Company", back_populates="representatives")
    individual = relationship("Individual", back_populates="companies_represented")


# ==========================================
# 3. MEETINGS
# ==========================================
class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    meeting_date = Column(DateTime, default=datetime.datetime.utcnow)
    location = Column(String)
    minutes_pdf_url = Column(String)  # Path to the meeting presentation/notes
    attachments = Column(Text) # JSON list of file URLs

    attendees = relationship("MeetingAttendee", back_populates="meeting", cascade="all, delete")
    agenda_items = relationship("MeetingAgendaItem", back_populates="meeting", cascade="all, delete")


class MeetingAttendee(Base):
    __tablename__ = "meeting_attendees"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"))
    individual_id = Column(Integer, ForeignKey("individuals.id"))
    role = Column(String)  # Chair/Observer/Member
    present = Column(Boolean, default=False)

    meeting = relationship("Meeting", back_populates="attendees")
    individual = relationship("Individual", back_populates="meetings_attended")


# ==========================================
# 4. AGENDA ITEMS & TASKS
# ==========================================
class MeetingAgendaItem(Base):
    __tablename__ = "meeting_agenda_items"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"))
    sequence_no = Column(Integer)
    title = Column(String)
    decision_text = Column(Text)

    meeting = relationship("Meeting", back_populates="agenda_items")
    action_items = relationship("ActionItem", back_populates="agenda_item", cascade="all, delete")


class ActionItem(Base):
    __tablename__ = "action_items"

    id = Column(Integer, primary_key=True, index=True)
    agenda_item_id = Column(Integer, ForeignKey("meeting_agenda_items.id"))
    assigned_to_id = Column(Integer, ForeignKey("individuals.id"))
    description = Column(Text)
    due_date = Column(Date)
    status = Column(Enum("Open", "In_Progress", "Done", name="action_status"), default="Open")

    agenda_item = relationship("MeetingAgendaItem", back_populates="action_items")
    assignee = relationship("Individual")


# ==========================================
# 5. SECURITY / AUDIT
# ==========================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(Enum("Admin", "Staff", name="user_roles"), default="Staff")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    table_name = Column(String)
    action = Column(Enum("Create", "Update", "Delete", name="audit_actions"))
    changes = Column(Text)  # JSON string of changes
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    