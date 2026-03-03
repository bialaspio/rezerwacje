
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CALENDAR = 'CALENDAR',
  PATIENTS = 'PATIENTS',
  SETTINGS = 'SETTINGS'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  THERAPIST = 'THERAPIST',
  PARENT = 'PARENT'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  // For parents: list of patient IDs they look after
  childrenIds?: string[]; 
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  parentName?: string;
  parentId?: string; // Link to a parent User
  contact: string;
  diagnosis: string;
  notes: string;
  createdAt: number;
}

export interface AppointmentNotes {
  internal?: string; // Visible only to Admin/Therapist
  summary?: string;  // Visible to All
  homework?: string; // Visible to All
}

export interface Appointment {
  id: string;
  patientId: string;
  therapistId: string; // Link to the therapist performing the session
  date: string; // ISO string for date part YYYY-MM-DD
  time: string; // HH:mm
  duration: number; // minutes
  type: 'CONSULTATION' | 'THERAPY' | 'DIAGNOSIS';
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  notes?: AppointmentNotes; // Changed from string to structured object
}
