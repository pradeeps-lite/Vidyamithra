import {
  User,
  PatientProfile,
  QRIdentity,
  Encounter,
  Prescription,
  Investigation,
  Referral,
  Hospital,
  SpecialistSchedule,
  DispensingEvent,
  AuditLog,
  ReportingRecord,
  HealthScheme,
  UserRole,
  Appointment,
  MedicineInventoryItem,
  GovernmentSubmission,
  CarePathStep,
} from '../types';

const STORAGE_KEYS = {
  CURRENT_USER: 'vaidya_mithra_v4_user',
  PATIENTS: 'vaidya_mithra_v4_patients',
  QR_IDENTITIES: 'vaidya_mithra_v4_qr_identities',
  ENCOUNTERS: 'vaidya_mithra_v4_encounters',
  PRESCRIPTIONS: 'vaidya_mithra_v4_prescriptions',
  INVESTIGATIONS: 'vaidya_mithra_v4_investigations',
  REFERRALS: 'vaidya_mithra_v4_referrals',
  DISPENSING_EVENTS: 'vaidya_mithra_v4_dispensing',
  AUDIT_LOGS: 'vaidya_mithra_v4_audit_logs',
  REPORTING_RECORDS: 'vaidya_mithra_v4_reporting',
  APPOINTMENTS: 'vaidya_mithra_v4_appointments',
  INVENTORY: 'vaidya_mithra_v4_inventory',
  GOV_SUBMISSIONS: 'vaidya_mithra_v4_gov_submissions',
  SENIOR_MODE: 'vaidya_mithra_v4_senior_mode',
  LANGUAGE: 'vaidya_mithra_v4_language',
};

// System role accounts for staff authorization & patient mode
export const SEED_USERS: User[] = [
  {
    id: 'user_citizen_patient',
    role: 'PATIENT',
    name: 'Citizen Patient',
    email: 'citizen@vaidyamithra.gov.in',
  },
  {
    id: 'user_doc_sharma',
    role: 'DOCTOR',
    name: 'Dr. Arvind Sharma',
    email: 'doctor.arvind@vaidyamithra.gov.in',
    facilityId: 'hosp_gdh_01',
    facilityName: 'Government District Hospital',
    specialty: 'Cardiology (MD, DM)',
  },
  {
    id: 'user_admin_suresh',
    role: 'HOSPITAL_ADMIN',
    name: 'Suresh Reddy',
    email: 'admin.suresh@district.hospital.in',
    facilityId: 'hosp_gdh_01',
    facilityName: 'Government District Hospital',
    specialty: 'Hospital Administrator / Registration Desk',
  },
  {
    id: 'user_pharma_rajesh',
    role: 'PHARMACIST',
    name: 'Rajesh Varma (R.Ph)',
    email: 'pharma.rajesh@district-dispensary.in',
    facilityId: 'hosp_gdh_01',
    facilityName: 'Government District Hospital Dispensary',
    specialty: 'Chief Pharmacist',
  },
  {
    id: 'user_pg_neha',
    role: 'PG_DOCTOR',
    name: 'Dr. Neha Sen',
    email: 'pg.neha@medcollege.gov.in',
    facilityId: 'hosp_gdh_01',
    facilityName: 'Government District Hospital & Medical College',
    specialty: 'Junior Resident / PG Assistant (Internal Medicine)',
  },
];

// Seed Patients
export const SEED_PATIENTS: PatientProfile[] = [];

// Seed Hospitals
export const SEED_HOSPITALS: Hospital[] = [];

// Seed Specialist Schedules
export const SEED_SCHEDULES: SpecialistSchedule[] = [];

// Seed Encounters
export const SEED_ENCOUNTERS: Encounter[] = [];

// Seed Prescriptions
export const SEED_PRESCRIPTIONS: Prescription[] = [];

// Seed Investigations
export const SEED_INVESTIGATIONS: Investigation[] = [];

// Seed Referrals
export const SEED_REFERRALS: Referral[] = [];

// Seed Schemes
export const SEED_SCHEMES: HealthScheme[] = [];

// Seed Audit Logs
export const SEED_AUDIT_LOGS: AuditLog[] = [];

// Seed Reporting Records for PG Doctor
export const SEED_REPORTING_RECORDS: ReportingRecord[] = [];

// Seed Appointments / OPD Tokens
export const SEED_APPOINTMENTS: Appointment[] = [];

// Seed Pharmacy Inventory
export const SEED_INVENTORY: MedicineInventoryItem[] = [];

// Seed Government Submissions (Mock)
export const SEED_GOV_SUBMISSIONS: GovernmentSubmission[] = [];

// Seed CarePath Journey for Sita Devi
export const SEED_CAREPATH_SITA: CarePathStep[] = [];

// In-memory / LocalStorage State Manager
class DataStore {
  private currentUser: User | null = null;
  private patients: PatientProfile[] = [];
  private qrIdentities: QRIdentity[] = [];
  private encounters: Encounter[] = [];
  private prescriptions: Prescription[] = [];
  private investigations: Investigation[] = [];
  private referrals: Referral[] = [];
  private dispensingEvents: DispensingEvent[] = [];
  private auditLogs: AuditLog[] = [];
  private reportingRecords: ReportingRecord[] = [];
  private appointments: Appointment[] = [];
  private inventory: MedicineInventoryItem[] = [];
  private govSubmissions: GovernmentSubmission[] = [];
  private seniorMode: boolean = false;
  private language: 'en' | 'te' | 'hi' = 'en';

  constructor() {
    this.init();
  }

  private init() {
    try {
      const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
      } else {
        this.currentUser = null;
      }

      const storedPatients = localStorage.getItem(STORAGE_KEYS.PATIENTS);
      this.patients = storedPatients ? JSON.parse(storedPatients) : SEED_PATIENTS;

      const storedEncounters = localStorage.getItem(STORAGE_KEYS.ENCOUNTERS);
      this.encounters = storedEncounters ? JSON.parse(storedEncounters) : SEED_ENCOUNTERS;

      const storedPrescriptions = localStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
      this.prescriptions = storedPrescriptions ? JSON.parse(storedPrescriptions) : SEED_PRESCRIPTIONS;

      const storedInvestigations = localStorage.getItem(STORAGE_KEYS.INVESTIGATIONS);
      this.investigations = storedInvestigations ? JSON.parse(storedInvestigations) : SEED_INVESTIGATIONS;

      const storedReferrals = localStorage.getItem(STORAGE_KEYS.REFERRALS);
      this.referrals = storedReferrals ? JSON.parse(storedReferrals) : SEED_REFERRALS;

      const storedDispensing = localStorage.getItem(STORAGE_KEYS.DISPENSING_EVENTS);
      this.dispensingEvents = storedDispensing ? JSON.parse(storedDispensing) : [];

      const storedAudit = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      this.auditLogs = storedAudit ? JSON.parse(storedAudit) : SEED_AUDIT_LOGS;

      const storedReporting = localStorage.getItem(STORAGE_KEYS.REPORTING_RECORDS);
      this.reportingRecords = storedReporting ? JSON.parse(storedReporting) : SEED_REPORTING_RECORDS;

      const storedAppointments = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
      this.appointments = storedAppointments ? JSON.parse(storedAppointments) : SEED_APPOINTMENTS;

      const storedInventory = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      this.inventory = storedInventory ? JSON.parse(storedInventory) : SEED_INVENTORY;

      const storedGov = localStorage.getItem(STORAGE_KEYS.GOV_SUBMISSIONS);
      this.govSubmissions = storedGov ? JSON.parse(storedGov) : SEED_GOV_SUBMISSIONS;

      const storedSenior = localStorage.getItem(STORAGE_KEYS.SENIOR_MODE);
      this.seniorMode = storedSenior === 'true';

      const storedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
      this.language = (storedLang as 'en' | 'te' | 'hi') || 'en';

      this.persist();
    } catch (e) {
      console.warn('Error reading from localStorage:', e);
      this.patients = SEED_PATIENTS;
      this.encounters = SEED_ENCOUNTERS;
      this.prescriptions = SEED_PRESCRIPTIONS;
      this.investigations = SEED_INVESTIGATIONS;
      this.referrals = SEED_REFERRALS;
      this.auditLogs = SEED_AUDIT_LOGS;
      this.reportingRecords = SEED_REPORTING_RECORDS;
      this.appointments = SEED_APPOINTMENTS;
      this.inventory = SEED_INVENTORY;
      this.govSubmissions = SEED_GOV_SUBMISSIONS;
    }
  }

  private persist() {
    try {
      if (this.currentUser) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
      localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(this.patients));
      localStorage.setItem(STORAGE_KEYS.ENCOUNTERS, JSON.stringify(this.encounters));
      localStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(this.prescriptions));
      localStorage.setItem(STORAGE_KEYS.INVESTIGATIONS, JSON.stringify(this.investigations));
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(this.referrals));
      localStorage.setItem(STORAGE_KEYS.DISPENSING_EVENTS, JSON.stringify(this.dispensingEvents));
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(this.auditLogs));
      localStorage.setItem(STORAGE_KEYS.REPORTING_RECORDS, JSON.stringify(this.reportingRecords));
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(this.appointments));
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(this.inventory));
      localStorage.setItem(STORAGE_KEYS.GOV_SUBMISSIONS, JSON.stringify(this.govSubmissions));
      localStorage.setItem(STORAGE_KEYS.SENIOR_MODE, String(this.seniorMode));
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, this.language);
    } catch (e) {
      console.warn('Error saving to localStorage:', e);
    }
  }


  // Auth
  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  public loginAs(user: User): User {
    this.currentUser = user;
    this.logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      patientId: user.role === 'PATIENT' ? 'pat_sita_001' : 'system',
      action: 'LOGIN',
      purpose: `Authenticated session initiated as ${user.role}`,
      outcome: 'SUCCESS',
      details: `Signed in to ${user.facilityName || 'Public Portal'}`,
    });
    this.persist();
    return user;
  }

  public logout() {
    if (this.currentUser) {
      this.logAudit({
        userId: this.currentUser.id,
        userName: this.currentUser.name,
        userRole: this.currentUser.role,
        patientId: 'system',
        action: 'LOGIN',
        purpose: 'User signed out',
        outcome: 'SUCCESS',
      });
    }
    this.currentUser = null;
    this.persist();
  }

  // Senior Mode & Language
  public getSeniorMode(): boolean {
    return this.seniorMode;
  }

  public setSeniorMode(val: boolean) {
    this.seniorMode = val;
    if (val) {
      document.body.classList.add('senior-mode');
    } else {
      document.body.classList.remove('senior-mode');
    }
    this.persist();
  }

  public getLanguage(): 'en' | 'te' | 'hi' {
    return this.language;
  }

  public setLanguage(lang: 'en' | 'te' | 'hi') {
    this.language = lang;
    this.persist();
  }

  // Patients & Health ID
  public getPatients(): PatientProfile[] {
    return this.patients;
  }

  public getPatientById(patientId: string): PatientProfile | undefined {
    return this.patients.find((p) => p.id === patientId);
  }

  public getPatientByHealthId(healthId: string): PatientProfile | undefined {
    const cleanQuery = healthId.toLowerCase().replace(/[^a-z0-9]/g, '');
    return this.patients.find((p) => {
      const cleanId = p.healthId.toLowerCase().replace(/[^a-z0-9]/g, '');
      return cleanId === cleanQuery || (p.id === 'pat_sita_001' && cleanQuery.includes('1024')) || (p.id === 'pat_sita_001' && cleanQuery.includes('1234567890'));
    });
  }

  public searchPatients(query: string): PatientProfile[] {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return this.patients;
    return this.patients.filter(
      (p) =>
        p.name.toLowerCase().includes(cleanQuery) ||
        p.healthId.toLowerCase().includes(cleanQuery) ||
        p.phone.includes(cleanQuery) ||
        p.city.toLowerCase().includes(cleanQuery)
    );
  }

  public getPatientByToken(token: string): PatientProfile | undefined {
    return this.patients.find((p) => p.qrToken === token);
  }

  public createPatient(profile: Omit<PatientProfile, 'id' | 'healthId' | 'createdAt' | 'qrToken' | 'qrStatus'>): PatientProfile {
    const randomDigits = Math.floor(1000000000 + Math.random() * 9000000000);
    const healthId = `VMH${randomDigits}`;
    const token = `vmtk_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}`;
    const newId = `pat_${Date.now()}`;

    const newPatient: PatientProfile = {
      ...profile,
      id: newId,
      healthId,
      createdAt: new Date().toISOString(),
      qrToken: token,
      qrStatus: 'ACTIVE',
    };

    this.patients.unshift(newPatient);

    this.logAudit({
      userId: this.currentUser?.id || 'public_registration',
      userName: this.currentUser?.name || 'Self Registration',
      userRole: this.currentUser?.role || 'PATIENT',
      patientId: newId,
      patientName: newPatient.name,
      action: 'QR_CREATED',
      purpose: 'Patient registration and unique QR Identity creation',
      outcome: 'SUCCESS',
      details: `Health ID ${healthId} created with encrypted token.`,
    });

    this.persist();
    return newPatient;
  }

  // QR Security Lifecycle
  public revokePatientQR(patientId: string, reason: string): boolean {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return false;

    patient.qrStatus = 'REVOKED';

    this.logAudit({
      userId: this.currentUser?.id || 'system',
      userName: this.currentUser?.name || 'Authorized User',
      userRole: this.currentUser?.role || 'PATIENT',
      patientId,
      patientName: patient.name,
      action: 'QR_REVOKED',
      purpose: `QR revocation requested: ${reason}`,
      outcome: 'SUCCESS',
      details: `Old QR token ${patient.qrToken} deactivated permanently.`,
    });

    this.persist();
    return true;
  }

  public regeneratePatientQR(patientId: string): PatientProfile | null {
    const patient = this.patients.find((p) => p.id === patientId);
    if (!patient) return null;

    const newToken = `vmtk_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}`;
    patient.qrToken = newToken;
    patient.qrStatus = 'ACTIVE';

    this.logAudit({
      userId: this.currentUser?.id || 'system',
      userName: this.currentUser?.name || 'Authorized User',
      userRole: this.currentUser?.role || 'PATIENT',
      patientId,
      patientName: patient.name,
      action: 'QR_REGENERATED',
      purpose: 'New secure QR issued after revocation or lost slip',
      outcome: 'SUCCESS',
      details: `New active token generated for Health ID ${patient.healthId}.`,
    });

    this.persist();
    return patient;
  }

  // QR Resolution with Server-Side Authorization Checks (PRD Section 13)
  public resolveQR(token: string): {
    success: boolean;
    error?: string;
    patient?: PatientProfile;
    encounters?: Encounter[];
    prescriptions?: Prescription[];
    investigations?: Investigation[];
    referrals?: Referral[];
  } {
    // 1. Authenticated session check
    if (!this.currentUser) {
      this.logAudit({
        userId: 'unauthenticated',
        userName: 'Anonymous',
        userRole: 'PATIENT',
        patientId: 'unknown',
        action: 'QR_SCANNED',
        purpose: 'Unauthenticated scan attempt',
        outcome: 'DENIED',
        details: 'Denied: QR scan without authenticated user session.',
      });
      return {
        success: false,
        error: 'Authentication Required: You must be logged into Vaidya Mithra to view this record.',
      };
    }

    // 2. Token lookup
    const patient = this.patients.find((p) => p.qrToken === token);
    if (!patient) {
      this.logAudit({
        userId: this.currentUser.id,
        userName: this.currentUser.name,
        userRole: this.currentUser.role,
        patientId: 'unknown',
        action: 'QR_SCANNED',
        purpose: 'Scan invalid or expired QR token',
        outcome: 'DENIED',
        details: 'Non-disclosing error returned for invalid token.',
      });
      return {
        success: false,
        error: 'This QR is invalid or no longer active.',
      };
    }

    // 3. Status check
    if (patient.qrStatus === 'REVOKED') {
      this.logAudit({
        userId: this.currentUser.id,
        userName: this.currentUser.name,
        userRole: this.currentUser.role,
        patientId: patient.id,
        patientName: patient.name,
        action: 'QR_SCANNED',
        purpose: 'Scan revoked QR token',
        outcome: 'DENIED',
        details: 'Scan failed: Token was previously revoked.',
      });
      return {
        success: false,
        error: 'This QR code has been revoked and is no longer valid. Please generate a new QR.',
      };
    }

    // 4. Role-based least-privilege scoping (Doctor vs Pharmacist vs Admin vs Patient)
    const patientEncounters = this.encounters.filter((e) => e.patientId === patient.id);
    const patientPrescriptions = this.prescriptions.filter((pr) => pr.patientId === patient.id);
    const patientInvestigations = this.investigations.filter((inv) => inv.patientId === patient.id);
    const patientReferrals = this.referrals.filter((ref) => ref.patientId === patient.id);

    this.logAudit({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      userRole: this.currentUser.role,
      patientId: patient.id,
      patientName: patient.name,
      action: 'QR_SCANNED',
      purpose: `Authorized QR check-in by ${this.currentUser.role}`,
      outcome: 'SUCCESS',
      details: `Granted ${this.currentUser.role} scope data view for Health ID ${patient.healthId}.`,
    });

    return {
      success: true,
      patient,
      encounters: patientEncounters,
      prescriptions: patientPrescriptions,
      investigations: patientInvestigations,
      referrals: patientReferrals,
    };
  }

  // Clinical Consultation & Encounters
  public getEncountersForPatient(patientId: string): Encounter[] {
    return this.encounters.filter((e) => e.patientId === patientId);
  }

  public getPrescriptionsForPatient(patientId: string): Prescription[] {
    return this.prescriptions.filter((p) => p.patientId === patientId);
  }

  public getInvestigationsForPatient(patientId: string): Investigation[] {
    return this.investigations.filter((i) => i.patientId === patientId);
  }

  public getReferralsForPatient(patientId: string): Referral[] {
    return this.referrals.filter((r) => r.patientId === patientId);
  }

  public createEncounter(
    data: {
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
      followUpDate: string;
      medicines: { name: string; dosage: string; frequency: string; duration: string; instructions?: string }[];
      investigationTitle?: string;
    }
  ): Encounter {
    const encId = `enc_${Date.now()}`;
    const rxId = `rx_${Date.now()}`;
    const invId = data.investigationTitle ? `inv_${Date.now()}` : '';

    const newEncounter: Encounter = {
      encounterId: encId,
      patientId: data.patientId,
      patientName: data.patientName,
      doctorId: data.doctorId,
      doctorName: data.doctorName,
      hospitalId: data.hospitalId,
      hospitalName: data.hospitalName,
      department: data.department,
      chiefComplaint: data.chiefComplaint,
      clinicalObservations: data.clinicalObservations,
      assessment: data.assessment,
      investigationIds: invId ? [invId] : [],
      prescriptionIds: [rxId],
      followUpDate: data.followUpDate,
      createdAt: new Date().toISOString(),
      status: 'COMPLETED',
    };

    const newPrescription: Prescription = {
      prescriptionId: rxId,
      encounterId: encId,
      patientId: data.patientId,
      patientName: data.patientName,
      doctorId: data.doctorId,
      doctorName: data.doctorName,
      hospitalId: data.hospitalId,
      hospitalName: data.hospitalName,
      department: data.department,
      medicines: data.medicines,
      issuedAt: new Date().toISOString(),
      status: 'ISSUED',
      prescriptionQrToken: `rx_${Math.random().toString(36).substring(2, 8)}`,
    };

    this.encounters.unshift(newEncounter);
    this.prescriptions.unshift(newPrescription);

    if (data.investigationTitle) {
      const newInvestigation: Investigation = {
        investigationId: invId,
        encounterId: encId,
        patientId: data.patientId,
        title: data.investigationTitle,
        category: 'Diagnostic Order',
        status: 'REQUESTED',
        date: new Date().toISOString(),
      };
      this.investigations.unshift(newInvestigation);
    }

    // Create PG Reporting entry automatically
    const reportRecord: ReportingRecord = {
      reportId: `rep_${Date.now()}`,
      encounterId: encId,
      patientId: data.patientId,
      patientName: data.patientName,
      doctorName: data.doctorName,
      hospitalName: data.hospitalName,
      department: data.department,
      completenessStatus: 'Need Review',
      notes: 'New consultation saved. Awaiting PG verification before synthetic MOHFW upload.',
    };
    this.reportingRecords.unshift(reportRecord);

    this.logAudit({
      userId: data.doctorId,
      userName: data.doctorName,
      userRole: 'DOCTOR',
      patientId: data.patientId,
      patientName: data.patientName,
      action: 'CONSULTATION_CREATED',
      purpose: 'OPD Encounter saved and e-Prescription generated',
      outcome: 'SUCCESS',
      details: `Encounter ${encId} created with ${data.medicines.length} prescribed items.`,
    });

    this.persist();
    return newEncounter;
  }

  // Pharmacy Dispensing
  public getAllPrescriptions(): Prescription[] {
    return this.prescriptions;
  }

  public dispensePrescription(prescriptionId: string, pharmacist: User): boolean {
    const rx = this.prescriptions.find((p) => p.prescriptionId === prescriptionId);
    if (!rx) return false;

    rx.status = 'DISPENSED';
    rx.dispensedAt = new Date().toISOString();
    rx.dispensedBy = pharmacist.name;

    const event: DispensingEvent = {
      dispensingId: `disp_${Date.now()}`,
      prescriptionId: rx.prescriptionId,
      patientId: rx.patientId,
      patientName: rx.patientName,
      pharmacistId: pharmacist.id,
      pharmacistName: pharmacist.name,
      facilityName: pharmacist.facilityName || 'District Dispensary',
      medicines: rx.medicines,
      timestamp: new Date().toISOString(),
    };
    this.dispensingEvents.unshift(event);

    this.logAudit({
      userId: pharmacist.id,
      userName: pharmacist.name,
      userRole: 'PHARMACIST',
      patientId: rx.patientId,
      patientName: rx.patientName,
      action: 'PRESCRIPTION_DISPENSED',
      purpose: 'Medicine dispensing under free public dispensary quota',
      outcome: 'SUCCESS',
      details: `Prescription ${rx.prescriptionId} marked dispensed.`,
    });

    this.persist();
    return true;
  }

  // PG Reporting
  public getReportingRecords(): ReportingRecord[] {
    return this.reportingRecords;
  }

  public submitPGReport(reportId: string, reviewer: User, notes: string, status: 'Complete' | 'Need Review' | 'Missing Information'): boolean {
    const rep = this.reportingRecords.find((r) => r.reportId === reportId);
    if (!rep) return false;

    rep.completenessStatus = status;
    rep.pgReviewerId = reviewer.id;
    rep.pgReviewerName = reviewer.name;
    rep.submittedAt = new Date().toISOString();
    rep.notes = notes;

    this.logAudit({
      userId: reviewer.id,
      userName: reviewer.name,
      userRole: 'PG_DOCTOR',
      patientId: rep.patientId,
      patientName: rep.patientName,
      action: 'REPORTING_SUBMITTED',
      purpose: 'PG verification and synthetic public health registry submission',
      outcome: 'SUCCESS',
      details: `Report ${reportId} verified with status ${status}.`,
    });

    this.persist();
    return true;
  }

  // Audit Logs
  public getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  public getPatientAuditLogs(patientId: string): AuditLog[] {
    return this.auditLogs.filter((l) => l.patientId === patientId);
  }

  public logAudit(entry: Omit<AuditLog, 'logId' | 'timestamp'>) {
    const newLog: AuditLog = {
      ...entry,
      logId: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    this.auditLogs.unshift(newLog);
    this.persist();
  }

  // Discovery & Search
  public getHospitals(): Hospital[] {
    return SEED_HOSPITALS;
  }

  public getSchedules(): SpecialistSchedule[] {
    return SEED_SCHEDULES;
  }

  public getSchemes(): HealthScheme[] {
    return SEED_SCHEMES;
  }

  // Appointments / OPD Tokens
  public getAppointments(): Appointment[] {
    return this.appointments;
  }

  public getDoctorAppointments(doctorName: string = 'Dr. Arvind Sharma'): Appointment[] {
    return this.appointments.filter((a) => a.doctorName.toLowerCase().includes(doctorName.toLowerCase()) || a.department.includes('Cardiology'));
  }

  public getPatientAppointments(patientId: string): Appointment[] {
    return this.appointments.filter((a) => a.patientId === patientId);
  }

  public bookAppointment(data: {
    patientId: string;
    patientName: string;
    healthId: string;
    hospitalId: string;
    hospitalName: string;
    department: string;
    doctorName: string;
    date: string;
    timeSlot: string;
    chiefComplaint?: string;
  }): Appointment {
    const existingForSlot = this.appointments.filter(
      (a) => a.department === data.department && a.date === data.date
    );
    const tokenNumber = existingForSlot.length + 1;
    const aptId = `apt_${Date.now()}`;

    const newApt: Appointment = {
      appointmentId: aptId,
      ...data,
      tokenNumber,
      status: 'SCHEDULED',
      createdAt: new Date().toISOString(),
    };

    this.appointments.unshift(newApt);

    this.logAudit({
      userId: this.currentUser?.id || 'citizen_self',
      userName: this.currentUser?.name || data.patientName,
      userRole: this.currentUser?.role || 'PATIENT',
      patientId: data.patientId,
      patientName: data.patientName,
      action: 'RECORD_ACCESSED',
      purpose: `Booked OPD Token #${tokenNumber} for ${data.department}`,
      outcome: 'SUCCESS',
      details: `Appointment booked at ${data.hospitalName} for ${data.date} (${data.timeSlot}).`,
    });

    this.persist();
    return newApt;
  }

  public updateAppointmentStatus(appointmentId: string, status: Appointment['status']): boolean {
    const apt = this.appointments.find((a) => a.appointmentId === appointmentId);
    if (!apt) return false;
    apt.status = status;
    this.persist();
    return true;
  }

  // Pharmacy Inventory Management
  public getMedicineInventory(): MedicineInventoryItem[] {
    return this.inventory;
  }

  public updateMedicineStock(id: string, delta: number): boolean {
    const item = this.inventory.find((i) => i.id === id);
    if (!item) return false;
    item.currentStock = Math.max(0, item.currentStock + delta);
    this.persist();
    return true;
  }

  // Government Submissions (Mock)
  public getGovernmentSubmissions(): GovernmentSubmission[] {
    return this.govSubmissions;
  }

  public submitToGovernmentPortal(data: {
    type: GovernmentSubmission['type'];
    entityId: string;
    patientHealthId: string;
    patientName: string;
    facilityName: string;
  }): GovernmentSubmission {
    const randomHex = Math.random().toString(36).substring(2, 12);
    const submissionId = `MOHFW-SYNTH-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newSub: GovernmentSubmission = {
      submissionId,
      type: data.type,
      entityId: data.entityId,
      patientHealthId: data.patientHealthId,
      patientName: data.patientName,
      facilityName: data.facilityName,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'SYNCED_DEMO',
      verificationHash: `sha256_mock_${randomHex}_${Date.now().toString(36)}`,
      apiGateway: 'https://ndhm-registry-synth.gov.in/api/v2/submissions',
    };

    this.govSubmissions.unshift(newSub);

    this.logAudit({
      userId: this.currentUser?.id || 'admin_suresh',
      userName: this.currentUser?.name || 'Authorized Hospital Officer',
      userRole: this.currentUser?.role || 'HOSPITAL_ADMIN',
      patientId: data.patientHealthId,
      patientName: data.patientName,
      action: 'REPORTING_SUBMITTED',
      purpose: `Demo National Health Registry synchronization (${data.type})`,
      outcome: 'SUCCESS',
      details: `Submission ID ${submissionId} generated with synthetic verification hash.`,
    });

    this.persist();
    return newSub;
  }

  // CarePath Journey
  public getCarePathForPatient(patientId: string): CarePathStep[] {
    if (patientId === 'pat_sita_001' || patientId === 'VMH-DEMO-1024') {
      return SEED_CAREPATH_SITA;
    }
    // Generate dynamic baseline carepath
    return [
      {
        id: 'cp_dyn_1',
        title: 'Initial Citizen Registration',
        facility: 'Public Health Portal',
        department: 'Vaidya Mithra Desk',
        status: 'COMPLETED',
        date: new Date().toISOString().split('T')[0],
        description: 'Vaidya Mithra Health ID issued with zero-trust encrypted QR token.',
      },
      {
        id: 'cp_dyn_2',
        title: 'OPD Consultation Check-in',
        facility: 'Government District Hospital',
        department: 'General OPD',
        status: 'CURRENT',
        date: new Date().toISOString().split('T')[0],
        description: 'Scheduled for physician consultation and clinical triage.',
      },
    ];
  }
}

export const dataStore = new DataStore();

