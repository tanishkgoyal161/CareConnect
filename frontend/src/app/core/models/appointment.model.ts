import { Patient } from './patient.model';

export interface Appointment {
  id?: number;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | string;
  patient?: Patient | null;
}
