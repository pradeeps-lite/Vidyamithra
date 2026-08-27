export type UserRole = 'PATIENT' | 'DOCTOR' | 'HOSPITAL_ADMIN' | 'PHARMACIST' | 'PG_DOCTOR' | 'RECEPTIONIST';

export type LanguageCode = 'en' | 'te' | 'hi';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  facilityId?: string;
  facilityName?: string;
  specialty?: string;
  avatar?: string;
}

export interface PatientProfile {
  id: string;
  healthId: string; // e.g. "VMH1234567890"
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  address: string;
  city: string;
  bloodGroup: string;
  emergencyContact: string;
  preferredLanguage: LanguageCode;
  createdAt: string;
  qrToken: string;
  qrStatus: 'ACTIVE' | 'REVOKED';
  photo?: string;
}

export interface QRIdentity {
  qrId: string;
  patientId: string;
  token: string;
  status: 'ACTIVE' | 'REVOKED';
  createdAt: string;
  revokedAt?: string;
  replacedBy?: string;
}

export interface MedicinePrescription {
  name: string;
  dosage: string;
  frequency: string; // e.g. "1-0-1 (After Food)"
  duration: string;  // e.g. "5 Days"
  instructions?: string;
}

export interface Prescription {
  prescriptionId: string;
  encounterId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  hospitalId: string;
  hospitalName: string;
  department: string;
  medicines: MedicinePrescription[];
  issuedAt: string;
  status: 'ISSUED' | 'DISPENSED';
  dispensedAt?: string;
  dispensedBy?: string;
  prescriptionQrToken: string;
}

export interface InvestigationItem {
  parameter: string;
  value: number | string;
  unit: string;
  referenceRange: string;
  status: 'NORMAL' | 'LOW' | 'HIGH';
  description: string;
  advice: string;
}

export interface Investigation {
  investigationId: string;
  encounterId: string;
  patientId: string;
  title: string;
  category: string;
  status: 'REQUESTED' | 'SAMPLE_COLLECTED' | 'COMPLETED';
  date: string;
  results?: InvestigationItem[];
}

export interface Encounter {
  encounterId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  hospitalId: string;
  hospitalName: string;
  department: string;
  chiefComplaint: string;
  clinicalObservations: string;
  assessment: string;
  investigationIds: string[];
  prescriptionIds: string[];
  followUpDate: string;
  createdAt: string;
  status: 'COMPLETED' | 'IN_PROGRESS';
}

export interface Referral {
  referralId: string;
  patientId: string;
  sourceFacility: string;
  destinationFacility: string;
  department: string;
  purpose: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  requiredDocuments: string[];
  nextAction: string;
  date: string;
}

export type LocationPermissionState = 'granted' | 'denied' | 'unavailable' | 'pending' | 'prompt';

export interface UserLocation {
  latitude: number;
  longitude: number;
  city: string;
  area: string;
  state: string;
  pincode?: string;
  isGPS: boolean;
  formattedAddress: string;
  timestamp: number;
}

export interface Hospital {
  id: string;
  name: string;
  type: 'District Hospital' | 'Primary Health Centre' | 'Community Health Centre' | 'Sub-Centre' | 'Medical College' | 'Government Pharmacy' | 'Diagnostic Centre';
  distance: string;
  distanceKm?: number;
  address: string;
  city?: string;
  lat?: number;
  lng?: number;
  openHours: string;
  status: 'Available' | 'High Wait Time' | 'Moderate';
  services: string[];
  specialties: string[];
  phone: string;
  isGovernment: boolean;
  emergencyAvailable: boolean;
  availableBeds: number;
}

export interface SpecialistSchedule {
  id: string;
  hospitalId: string;
  hospitalName: string;
  department: string;
  doctorDisplayName: string;
  qualification: string;
  date: string;
  time: string;
  availabilityStatus: 'Available' | 'Full' | 'On Leave';
  tokensLimit: number;
  tokensBooked: number;
}

export interface DispensingEvent {
  dispensingId: string;
  prescriptionId: string;
  patientId: string;
  patientName: string;
  pharmacistId: string;
  pharmacistName: string;
  facilityName: string;
  medicines: MedicinePrescription[];
  timestamp: string;
}

export interface AuditLog {
  logId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  patientId: string;
  patientName?: string;
  action: 'QR_CREATED' | 'QR_SCANNED' | 'RECORD_ACCESSED' | 'CONSULTATION_CREATED' | 'PRESCRIPTION_DISPENSED' | 'QR_REVOKED' | 'QR_REGENERATED' | 'LOGIN' | 'REPORTING_SUBMITTED';
  purpose: string;
  timestamp: string;
  outcome: 'SUCCESS' | 'DENIED';
  details?: string;
}

export interface ReportingRecord {
  reportId: string;
  encounterId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  hospitalName: string;
  department: string;
  completenessStatus: 'Complete' | 'Need Review' | 'Missing Information';
  pgReviewerId?: string;
  pgReviewerName?: string;
  submittedAt?: string;
  notes?: string;
}

export interface HealthScheme {
  id: string;
  name: string;
  shortCode: string;
  category: string;
  benefitAmount: string;
  eligibleGroup: string;
  description: string;
  documentsRequired: string[];
  applyLink: string;
}

export interface Appointment {
  appointmentId: string;
  patientId: string;
  patientName: string;
  healthId: string;
  hospitalId: string;
  hospitalName: string;
  department: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  tokenNumber: number;
  status: 'SCHEDULED' | 'WAITING' | 'IN_CONSULTATION' | 'COMPLETED' | 'CANCELLED';
  chiefComplaint?: string;
  createdAt: string;
}

export interface MedicineInventoryItem {
  id: string;
  name: string;
  category: string;
  dosageForm: string;
  currentStock: number;
  minimumThreshold: number;
  unit: string;
  batchNumber: string;
  expiryDate: string;
  isFreePublicSupply: boolean;
}

export interface GovernmentSubmission {
  submissionId: string;
  type: 'PATIENT_REGISTRATION' | 'OPD_CONSULTATION' | 'PRESCRIPTION_DATA' | 'DIAGNOSTIC_REPORT';
  entityId: string;
  patientHealthId: string;
  patientName: string;
  facilityName: string;
  timestamp: string;
  status: 'SYNCED_DEMO' | 'PENDING' | 'FAILED_RETRY';
  verificationHash: string;
  apiGateway: string;
}

export interface CarePathStep {
  id: string;
  title: string;
  facility: string;
  department: string;
  status: 'COMPLETED' | 'CURRENT' | 'UPCOMING';
  date?: string;
  description: string;
  documents?: string[];
  actionRequired?: string;
}
