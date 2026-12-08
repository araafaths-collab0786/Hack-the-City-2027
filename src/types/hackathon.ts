export type PaymentStatus = 'Pending' | 'Verified';

export type ParticipantRole = 'Lead' | 'Member 2' | 'Member 3' | 'Member 4';

export interface ParticipantRecord {
  id: number;
  teamId: number;
  role: ParticipantRole;
  name: string;
  email: string;
  phone: string;
  college: string;
  present: boolean;
}

export interface TeamRecord {
  id: number;
  bookingId: string;
  teamName: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadCollege: string;
  upiTransactionId: string;
  paymentScreenshot?: string;
  paymentStatus: PaymentStatus;
  confirmedAccurate: boolean;
  totalAmount: number;
  qrToken: string;
  createdAt: string;
  participants: ParticipantRecord[];
}

export interface PublicStats {
  teamsCount: number;
  totalParticipants: number;
  registrationClosed: boolean;
}

export interface AdminStats {
  teamsCount: number;
  paymentsDone: number;
  totalParticipants: number;
}

export interface VerificationResult {
  bookingId: string;
  teamName: string;
  leadName: string;
  college: string;
  paymentStatus: PaymentStatus;
  timeline: string;
  venue: string;
  participants: Array<{
    id: number;
    role: ParticipantRole;
    name: string;
    college: string;
    present: boolean;
  }>;
}
