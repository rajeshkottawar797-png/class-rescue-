export type UserRole = 'student' | 'faculty' | 'coordinator';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  division: string | null;
  avatar_initials: string;
}

export interface TimetableSlot {
  id: number;
  slot_order: number;
  time_label: string;
  is_break: number;
  break_label: string | null;
  division: 'A' | 'B' | 'C' | 'ALL';
  subject: string | null;
  faculty_id: number | null;
  faculty_name: string | null;
  room: string | null;
  is_updated: number;
  previous_faculty_name: string | null;
  previous_room: string | null;
  updated_reason: string | null;
  updated_at: string | null;
}

export interface LeaveNotice {
  id: number;
  faculty_id: number;
  faculty_name: string;
  message: string;
  status: 'pending' | 'rescued' | 'dismissed';
  created_at: string;
}

export interface RescueSuggestion {
  slotId: number;
  slotOrder: number;
  timeLabel: string;
  division: string;
  subject: string;
  beforeFaculty: string;
  beforeRoom: string;
  suggestedFacultyId: number | null;
  suggestedFaculty: string;
  suggestedRoom: string;
  reason: string;
  confidence: number;
}

export interface RescueAnalysis {
  detected: string;
  disruptionType: string;
  facultyId?: number;
  facultyName?: string;
  suggestions: RescueSuggestion[];
  summary: string;
}

export interface RescueLog {
  id: number;
  prompt: string;
  disruption_type: string;
  affected_slot_id: number;
  division: string;
  time_label: string;
  subject: string;
  before_faculty: string;
  before_room: string;
  after_faculty: string;
  after_room: string;
  reason: string;
  applied_by: string;
  created_at: string;
}
