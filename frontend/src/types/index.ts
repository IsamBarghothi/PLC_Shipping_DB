export interface Company {
  id: number;
  name_en: string;
  name_ar?: string;
  registration_number: string;
  tax_id?: string;
  type: string; // Importer/Exporter/Shipping Line
  status: string; // Active/Suspended
}

export interface CreateCompanyInput {
  name_en: string;
  name_ar?: string;
  registration_number: string;
  tax_id?: string;
  type: string;
  status: string;
}

export interface CompanyAddress {
  id: number;
  company_id: number;
  city?: string;
  governorate?: string;
  address_line?: string;
  is_primary: boolean;
}

export type CreateCompanyAddressInput = Omit<CompanyAddress, 'id'>;

export interface CompanyDocument {
  id: number;
  company_id: number;
  doc_type: string; // License/Reg/Cert
  file_url: string;
  expiry_date?: string; // stored as ISO date string
}

export type CreateCompanyDocumentInput = Omit<CompanyDocument, 'id'>;

export interface Individual {
  id: number;
  national_id: string;
  full_name_en: string;
  full_name_ar?: string;
  mobile?: string;
  email?: string;
  photo_url?: string;
  home_address?: string;
}

export type CreateIndividualInput = Omit<Individual, 'id'>;

export interface CompanyRepresentative {
  id: number;
  company_id: number;
  individual_id: number;
  role: string; // Director/Agent/Staff
  start_date?: string;
  active: boolean;
  individual?: Individual; // when joined
}

export type CreateCompanyRepresentativeInput = Omit<CompanyRepresentative, 'id' | 'individual'>;

export interface Meeting {
  id: number;
  title: string;
  meeting_date?: string;
  location?: string;
  minutes_pdf_url?: string;
  attachments?: string;
}

export type CreateMeetingInput = Omit<Meeting, 'id'>;

export interface MeetingAttendee {
  id: number;
  meeting_id: number;
  individual_id: number;
  role: string; // Chair/Observer/Member
  present: boolean;
  individual?: Individual; // joined
}

export type CreateMeetingAttendeeInput = Omit<MeetingAttendee, 'id' | 'individual'>;

export interface MeetingAgendaItem {
  id: number;
  meeting_id: number;
  sequence_no: number;
  title: string;
  decision_text?: string;
}

export type CreateMeetingAgendaItemInput = Omit<MeetingAgendaItem, 'id'>;

export interface ActionItem {
  id: number;
  agenda_item_id: number;
  assigned_to_id: number;
  description: string;
  due_date?: string;
  status: string; // Open/In_Progress/Done
  assignee?: Individual;
}

export type CreateActionItemInput = Omit<ActionItem, 'id' | 'assignee'>;

export interface User {
  id: number;
  username: string;
  role: string; // Admin/Staff
}

export interface CreateUserInput {
  username: string;
  password_hash: string;
  role?: string;
}

export interface AuditLog {
  id: number;
  user_id: number;
  table_name: string;
  action: string;
  changes?: string;
  timestamp: string;
}
