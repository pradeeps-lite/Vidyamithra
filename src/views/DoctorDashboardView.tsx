import React, { useState } from 'react';
import { User, PatientProfile, Encounter, Prescription, Investigation, Referral, Appointment } from '../types';
import { dataStore } from '../services/dataStore';
import { QRScannerModal } from '../components/QRScannerModal';
import { explainLabParameter } from '../services/geminiService';

interface DoctorDashboardViewProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  language: 'en' | 'te' | 'hi';
}

type DoctorTab =
  | 'opd_queue'
  | 'new_consultation'
  | 'patient_records'
  | 'prescriptions'
  | 'lab_orders'
  | 'referrals'
  | 'pending_reports'
  | 'followups'
  | 'audit_logs';

export const DoctorDashboardView: React.FC<DoctorDashboardViewProps> = ({
  currentUser,
  onNavigate,
  language,
}) => {
  const [activeTab, setActiveTab] = useState<DoctorTab>('opd_queue');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedPatient, setScannedPatient] = useState<PatientProfile | null>(null);

  // Search & Patient Selection
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(
    dataStore.getPatientById('pat_sita_001') || dataStore.getPatients()[0] || null
  );

  // New Consultation Form State
  const [consultPatientId, setConsultPatientId] = useState('pat_sita_001');
  const [chiefComplaint, setChiefComplaint] = useState('Exertional fatigue, mild breathlessness on climbing stairs');
  const [clinicalObservations, setClinicalObservations] = useState('BP 130/84 mmHg, PR 78 bpm regular. Mild pallor noted. S1 S2 normal, no murmurs.');
  const [assessment, setAssessment] = useState('Mild Microcytic Hypochromic Anemia with exertional fatigue. Advised 2D Echo and hematinic replacement.');
  const [followUpDate, setFollowUpDate] = useState('2023-10-19');
  const [investigationTitle, setInvestigationTitle] = useState('Complete Blood Count (CBC) & Serum Ferritin');
  const [referralDept, setReferralDept] = useState('');
  const [medicines, setMedicines] = useState([
    {
      name: 'Tab. Ferrous Ascorbate + Folic Acid (100mg/1.5mg)',
      dosage: '100 mg',
      frequency: '1-0-0 (Once daily after breakfast)',
      duration: '30 Days',
      instructions: 'Avoid tea/milk 1 hour before and after.',
    },
    {
      name: 'Tab. Atorvastatin',
      dosage: '10 mg',
      frequency: '0-0-1 (Bedtime)',
      duration: '15 Days',
      instructions: 'Take regularly at night.',
    },
  ]);
  const [consultationSuccess, setConsultationSuccess] = useState<string | null>(null);

  // AI Explainer in Pending Reports
  const [explainingReport, setExplainingReport] = useState<string | null>(null);
  const [aiReportExplanation, setAiReportExplanation] = useState<any | null>(null);

  // Fetch Live Data from DataStore
  const appointments = dataStore.getDoctorAppointments(currentUser.name);
  const allPrescriptions = dataStore.getAllPrescriptions();
  const allPatients = dataStore.getPatients();
  const allEncounters = selectedPatient ? dataStore.getEncountersForPatient(selectedPatient.id) : [];
  const patientPrescriptions = selectedPatient ? dataStore.getPrescriptionsForPatient(selectedPatient.id) : [];
  const patientInvestigations = selectedPatient ? dataStore.getInvestigationsForPatient(selectedPatient.id) : [];
  const patientReferrals = selectedPatient ? dataStore.getReferralsForPatient(selectedPatient.id) : [];
  const auditLogs = dataStore.getAuditLogs().slice(0, 20);

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      {
        name: '',
        dosage: '1 Tab',
        frequency: '1-0-1 (After Food)',
        duration: '5 Days',
        instructions: 'Take with warm water.',
      },
    ]);
  };

  const handleRemoveMedicine = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index: number, field: string, val: string) => {
    const updated = [...medicines];
    updated[index] = { ...updated[index], [field]: val };
    setMedicines(updated);
  };

  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = dataStore.getPatientById(consultPatientId);
    if (!patient) return;

    const newEncounter = dataStore.createEncounter({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: currentUser.id,
      doctorName: currentUser.name,
      hospitalId: currentUser.facilityId || 'hosp_gdh_01',
      hospitalName: currentUser.facilityName || 'Government District Hospital',
      department: currentUser.specialty || 'Cardiology OPD',
      chiefComplaint,
      clinicalObservations,
      assessment,
      followUpDate,
      medicines: medicines.filter((m) => m.name.trim() !== ''),
      investigationTitle: investigationTitle.trim() || undefined,
    });

    setConsultationSuccess(`Consultation saved successfully! Generated e-Prescription with secure digital token.`);
    setTimeout(() => {
      setConsultationSuccess(null);
      setActiveTab('prescriptions');
    }, 1500);
  };

  const handleScanSuccess = (patient: PatientProfile) => {
    setScannedPatient(patient);
    setSelectedPatient(patient);
    setConsultPatientId(patient.id);
    setActiveTab('new_consultation');
    setIsScannerOpen(false);
  };

  const handleExplainLabResult = async (item: any) => {
    setExplainingReport(item.parameter);
    try {
      const res = await explainLabParameter(item.parameter, item.value, item.unit, item.referenceRange, language);
      setAiReportExplanation(res);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Doctor Top Profile & Specialization Header */}
      <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#b31a3c] text-white flex items-center justify-center font-bold text-2xl shadow-sm">
              <span className="material-symbols-outlined text-3xl">stethoscope</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">
                  {currentUser.name}
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-[#84f9ba]/40 text-[#006a42] border border-[#006a42]/30">
                  Authorized Clinician
                </span>
              </div>
              <p className="font-['Be_Vietnam_Pro'] text-sm text-[#5a4042] mt-0.5">
                {currentUser.specialty || 'MD DM Cardiology'} • {currentUser.facilityName || 'Government District Hospital'}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5a4042] mt-2">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">pin_drop</span>
                  OPD Room 104 (Wing B)
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#006a42]">schedule</span>
                  Mon - Sat: 9:00 AM - 1:00 PM
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">notifications_active</span>
                  3 Waiting in Queue
                </span>
              </div>
            </div>
          </div>

          {/* Quick Doctor Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsScannerOpen(true)}
              className="bg-[#b31a3c] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#92002a] active:scale-95 transition-all shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">qr_code_scanner</span>
              Scan Patient QR
            </button>
            <button
              onClick={() => setActiveTab('new_consultation')}
              className="bg-[#fff0f0] border border-[#b31a3c] text-[#b31a3c] px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#ffe9e9] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-lg">edit_note</span>
              New Consultation
            </button>
          </div>
        </div>
      </div>

      {/* Doctor Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-6 border-b border-[#e2bebf]/60 scrollbar-none">
        <button
          onClick={() => setActiveTab('opd_queue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'opd_queue'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">view_list</span>
          Today's OPD Queue ({appointments.length})
        </button>

        <button
          onClick={() => setActiveTab('new_consultation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'new_consultation'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">clinical_notes</span>
          Consultation & Rx
        </button>

        <button
          onClick={() => setActiveTab('patient_records')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'patient_records'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">folder_shared</span>
          Patient Records
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'prescriptions'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">medication</span>
          e-Prescriptions
        </button>

        <button
          onClick={() => setActiveTab('lab_orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'lab_orders'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">biotech</span>
          Lab / Test Orders
        </button>

        <button
          onClick={() => setActiveTab('referrals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'referrals'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">swap_horiz</span>
          Referrals
        </button>

        <button
          onClick={() => setActiveTab('pending_reports')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'pending_reports'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm text-[#006a42]">psychiatry</span>
          Pending Lab Review (AI)
        </button>

        <button
          onClick={() => setActiveTab('followups')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'followups'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">event_repeat</span>
          Follow-up Patients
        </button>

        <button
          onClick={() => setActiveTab('audit_logs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'audit_logs'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">security</span>
          Access Logs
        </button>
      </div>

      {/* TAB 1: OPD QUEUE */}
      {activeTab === 'opd_queue' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">format_list_numbered</span>
                  Today's OPD Queue & Scheduled Tokens
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mt-0.5">
                  Cardiology Clinic • Dr. Arvind Sharma • Thursday OPD Batch
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#ffe9e9] text-[#b31a3c] border border-[#e2bebf]">
                  Total Tokens: {appointments.length}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2bebf] bg-[#fff8f7] text-[#5a4042] uppercase text-[10px] font-bold tracking-wider">
                    <th className="py-3 px-4">Token #</th>
                    <th className="py-3 px-4">Patient Name & Health ID</th>
                    <th className="py-3 px-4">Time Slot</th>
                    <th className="py-3 px-4">Chief Complaint</th>
                    <th className="py-3 px-4">Queue Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2bebf]/40">
                  {appointments.map((apt) => (
                    <tr key={apt.appointmentId} className="hover:bg-[#fff8f7]/60 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-sm text-[#b31a3c]">
                        #{String(apt.tokenNumber).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#261819]">{apt.patientName}</div>
                        <div className="text-[11px] text-[#5a4042] font-mono">{apt.healthId}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#5a4042]">{apt.timeSlot}</td>
                      <td className="py-3.5 px-4 text-[#261819] max-w-xs truncate">
                        {apt.chiefComplaint || 'Follow-up consultation'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            apt.status === 'SCHEDULED'
                              ? 'bg-[#e0e7ff] text-[#3730a3]'
                              : apt.status === 'WAITING'
                              ? 'bg-[#fff0db] text-[#b45309]'
                              : 'bg-[#84f9ba]/30 text-[#006a42]'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            const p = dataStore.getPatientById(apt.patientId) || dataStore.getPatientByHealthId(apt.healthId);
                            if (p) {
                              setSelectedPatient(p);
                              setConsultPatientId(p.id);
                            }
                            setActiveTab('new_consultation');
                          }}
                          className="bg-[#b31a3c] text-white px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-[#92002a] active:scale-95 transition-all shadow-xs"
                        >
                          Consult Patient
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NEW CONSULTATION */}
      {activeTab === 'new_consultation' && (
        <div className="space-y-6">
          {consultationSuccess && (
            <div className="p-4 bg-[#84f9ba]/30 border border-[#006a42] rounded-2xl text-[#002111] font-semibold text-sm flex items-center gap-2 shadow-sm animate-in fade-in">
              <span className="material-symbols-outlined text-xl text-[#006a42]">check_circle</span>
              {consultationSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Patient Quick Card & Summary */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#261819]">
                    Active Patient Record
                  </h3>
                  <button
                    onClick={() => setIsScannerOpen(true)}
                    className="text-xs text-[#b31a3c] font-bold hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-xs">qr_code_scanner</span>
                    Scan Different
                  </button>
                </div>

                <div className="flex items-center gap-3 p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]/60 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#b31a3c] text-white flex items-center justify-center font-bold text-lg">
                    {selectedPatient?.name.charAt(0) || 'P'}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[#261819]">{selectedPatient?.name || 'Sita Devi'}</div>
                    <div className="text-xs text-[#5a4042] font-mono">{selectedPatient?.healthId || 'VMH-DEMO-1024'}</div>
                    <div className="text-[11px] text-[#5a4042]">
                      {selectedPatient?.age} yrs • {selectedPatient?.gender} • Blood: {selectedPatient?.bloodGroup}
                    </div>
                  </div>
                </div>

                {/* Patient Selector for Demo */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#5a4042]">Select / Switch Demo Patient:</label>
                  <select
                    value={consultPatientId}
                    onChange={(e) => {
                      setConsultPatientId(e.target.value);
                      const p = dataStore.getPatientById(e.target.value);
                      if (p) setSelectedPatient(p);
                    }}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  >
                    {allPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.healthId}) - {p.age}y {p.gender}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Previous History Quick glance */}
                <div className="mt-4 pt-4 border-t border-[#e2bebf]/60 space-y-2 text-xs">
                  <div className="font-bold text-[#261819]">Previous Encounters ({allEncounters.length}):</div>
                  {allEncounters.slice(0, 2).map((enc) => (
                    <div key={enc.encounterId} className="p-2 bg-[#fff8f7] rounded-lg border border-[#e2bebf]/40">
                      <div className="font-semibold text-[#b31a3c]">{enc.department}</div>
                      <div className="text-[11px] text-[#5a4042] line-clamp-1">{enc.assessment}</div>
                      <div className="text-[10px] text-[#5a4042] mt-0.5">{enc.createdAt.split('T')[0]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: New Consultation Clinical Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSaveConsultation} className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-[#e2bebf]/60 pb-3">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#b31a3c]">edit_document</span>
                    Outpatient Clinical Assessment & e-Prescription
                  </h3>
                  <span className="text-xs text-[#5a4042] font-mono">Date: {new Date().toISOString().split('T')[0]}</span>
                </div>

                {/* Chief Complaint */}
                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Chief Complaint / Reason for Visit *
                  </label>
                  <input
                    type="text"
                    required
                    value={chiefComplaint}
                    onChange={(e) => setChiefComplaint(e.target.value)}
                    placeholder="e.g. Exertional fatigue, dyspnea, palpitations..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                {/* Clinical Observations & Vitals */}
                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Vitals & Clinical Examination Observations
                  </label>
                  <textarea
                    rows={2}
                    value={clinicalObservations}
                    onChange={(e) => setClinicalObservations(e.target.value)}
                    placeholder="BP, Pulse, Pallor, Heart sounds, Chest clear..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                {/* Assessment / Clinical Diagnosis */}
                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Clinical Assessment / Provisional Diagnosis *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={assessment}
                    onChange={(e) => setAssessment(e.target.value)}
                    placeholder="Provisional Diagnosis & Management plan..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                {/* e-Prescription Medicines */}
                <div className="border border-[#e2bebf] rounded-xl p-4 bg-[#fff8f7]/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-['Plus_Jakarta_Sans'] text-xs font-bold text-[#b31a3c] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">medication</span>
                      Prescribed Medications (Dispensary Free Supply)
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddMedicine}
                      className="text-xs bg-[#b31a3c] text-white px-2.5 py-1 rounded-lg font-bold hover:bg-[#92002a] active:scale-95 transition-all flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-xs">add</span>
                      Add Medicine
                    </button>
                  </div>

                  <div className="space-y-3">
                    {medicines.map((med, idx) => (
                      <div key={idx} className="p-3 bg-white border border-[#e2bebf] rounded-lg space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={med.name}
                            onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                            placeholder="Medicine Name (e.g. Tab. Ferrous Ascorbate)"
                            className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#e2bebf] rounded focus:border-[#b31a3c]"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(idx)}
                            className="text-[#ba1a1a] hover:bg-[#ffe9e9] p-1 rounded transition-colors"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={med.dosage}
                            onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                            placeholder="Dosage (100mg)"
                            className="px-2 py-1 text-xs bg-white border border-[#e2bebf] rounded"
                          />
                          <input
                            type="text"
                            value={med.frequency}
                            onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                            placeholder="Frequency (1-0-1)"
                            className="px-2 py-1 text-xs bg-white border border-[#e2bebf] rounded"
                          />
                          <input
                            type="text"
                            value={med.duration}
                            onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                            placeholder="Duration (15 Days)"
                            className="px-2 py-1 text-xs bg-white border border-[#e2bebf] rounded"
                          />
                        </div>
                        <input
                          type="text"
                          value={med.instructions || ''}
                          onChange={(e) => handleMedicineChange(idx, 'instructions', e.target.value)}
                          placeholder="Special instructions (e.g. Avoid tea within 1 hour)"
                          className="w-full px-2 py-1 text-xs bg-white border border-[#e2bebf] rounded"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lab Investigation Requisition */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Lab / Diagnostic Order
                    </label>
                    <input
                      type="text"
                      value={investigationTitle}
                      onChange={(e) => setInvestigationTitle(e.target.value)}
                      placeholder="e.g. Complete Blood Count (CBC) or 2D Echo"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    />
                  </div>

                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Follow-up Return Date
                    </label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e2bebf]/60 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('opd_queue')}
                    className="px-4 py-2 text-xs font-bold text-[#5a4042] hover:bg-[#fff0f0] rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#b31a3c] text-white text-xs font-bold rounded-xl hover:bg-[#92002a] active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">verified</span>
                    Sign & Issue e-Prescription
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PATIENT RECORDS */}
      {activeTab === 'patient_records' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
                  Authorized Patient Medical Records
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                  Zero-trust clinical audit log recorded on every access
                </p>
              </div>
              <div className="w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search by Health ID, Name, Phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#fff8f7] border border-[#e2bebf] rounded-xl focus:outline-none focus:border-[#b31a3c]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {dataStore.searchPatients(searchQuery).map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedPatient?.id === p.id
                      ? 'border-[#b31a3c] bg-[#fff0f0]/60 shadow-xs'
                      : 'border-[#e2bebf] bg-white hover:border-[#b31a3c]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#b31a3c] text-white flex items-center justify-center font-bold">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#261819]">{p.name}</div>
                      <div className="text-[11px] text-[#5a4042] font-mono">{p.healthId}</div>
                      <div className="text-[10px] text-[#5a4042]">
                        {p.age} yrs • {p.gender} • {p.city}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selectedPatient && (
              <div className="border-t border-[#e2bebf] pt-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819]">
                    Timeline & History for {selectedPatient.name} ({selectedPatient.healthId})
                  </h3>
                  <button
                    onClick={() => {
                      setConsultPatientId(selectedPatient.id);
                      setActiveTab('new_consultation');
                    }}
                    className="bg-[#b31a3c] text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-[#92002a] transition-all"
                  >
                    Start Consultation
                  </button>
                </div>

                {/* Consultations List */}
                <div className="space-y-4">
                  {allEncounters.map((enc) => (
                    <div key={enc.encounterId} className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#b31a3c] text-sm">{enc.department} • {enc.hospitalName}</span>
                        <span className="text-[10px] text-[#5a4042] font-mono">{enc.createdAt}</span>
                      </div>
                      <div>
                        <strong>Chief Complaint:</strong> {enc.chiefComplaint}
                      </div>
                      <div>
                        <strong>Observations:</strong> {enc.clinicalObservations}
                      </div>
                      <div>
                        <strong>Assessment:</strong> {enc.assessment}
                      </div>
                      {enc.followUpDate && (
                        <div className="text-[11px] text-[#006a42] font-semibold">
                          Follow-up Date: {enc.followUpDate}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PRESCRIPTIONS */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">medication</span>
              Issued e-Prescriptions
            </h2>

            <div className="space-y-4">
              {allPrescriptions.map((rx) => (
                <div key={rx.prescriptionId} className="p-5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e2bebf]/60 pb-2">
                    <div>
                      <span className="font-bold text-sm text-[#261819]">{rx.patientName}</span>
                      <span className="text-xs text-[#5a4042] font-mono ml-2">({rx.prescriptionId})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          rx.status === 'DISPENSED'
                            ? 'bg-[#84f9ba]/40 text-[#006a42]'
                            : 'bg-[#fff0db] text-[#b45309]'
                        }`}
                      >
                        {rx.status === 'DISPENSED' ? '✓ DISPENSED AT DISPENSARY' : 'ISSUED / AWAITING DISPENSE'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {rx.medicines.map((m, idx) => (
                      <div key={idx} className="p-3 bg-white border border-[#e2bebf]/80 rounded-lg text-xs">
                        <div className="font-bold text-[#b31a3c]">{m.name}</div>
                        <div className="text-[#5a4042] mt-0.5">{m.dosage} • {m.frequency}</div>
                        <div className="text-[11px] text-[#261819] font-medium mt-1">{m.duration}</div>
                        {m.instructions && (
                          <div className="text-[10px] text-[#5a4042] italic mt-1">{m.instructions}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="text-[11px] text-[#5a4042] flex justify-between items-center pt-2">
                    <span>Issued By: {rx.doctorName} • {rx.hospitalName}</span>
                    <span className="font-mono">Security Token: {rx.prescriptionQrToken}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LAB ORDERS & PENDING REPORTS */}
      {(activeTab === 'lab_orders' || activeTab === 'pending_reports') && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#006a42]">biotech</span>
              Diagnostic Lab Investigations & Report Saathi AI Review
            </h2>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mb-6">
              Review pathology and radiology investigations with instant clinical explainer assistance
            </p>

            {/* Seed Investigation Detail */}
            <div className="p-5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e2bebf]/60 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#261819]">
                    Complete Blood Count (CBC) & Lipid Profile • Sita Devi (VMH-DEMO-1024)
                  </h3>
                  <div className="text-xs text-[#5a4042]">Order ID: inv_cbc_001 • Date: 2023-10-12</div>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#84f9ba]/30 text-[#006a42]">
                  ✓ Verified by Lab
                </span>
              </div>

              {/* Lab Parameters Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e2bebf] text-[#5a4042] font-bold text-[10px] uppercase">
                      <th className="py-2 px-3">Parameter</th>
                      <th className="py-2 px-3">Observed Value</th>
                      <th className="py-2 px-3">Reference Range</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3 text-right">AI Explainer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2bebf]/40">
                    <tr className="bg-white">
                      <td className="py-3 px-3 font-bold text-[#261819]">Hemoglobin</td>
                      <td className="py-3 px-3 font-bold text-[#ba1a1a]">10.2 g/dL</td>
                      <td className="py-3 px-3 text-[#5a4042]">13.5 - 17.5 g/dL</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#ffe9e9] text-[#ba1a1a]">
                          LOW
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() =>
                            handleExplainLabResult({
                              parameter: 'Hemoglobin',
                              value: 10.2,
                              unit: 'g/dL',
                              referenceRange: '13.5 - 17.5 g/dL',
                            })
                          }
                          className="bg-[#006a42] text-white px-2.5 py-1 rounded text-xs font-bold hover:bg-[#005232] transition-colors"
                        >
                          Explain with AI
                        </button>
                      </td>
                    </tr>
                    <tr className="bg-white">
                      <td className="py-3 px-3 font-bold text-[#261819]">Total RBC Count</td>
                      <td className="py-3 px-3 font-bold text-[#ba1a1a]">3.8 million/mcL</td>
                      <td className="py-3 px-3 text-[#5a4042]">4.0 - 5.5 million/mcL</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#ffe9e9] text-[#ba1a1a]">
                          LOW
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() =>
                            handleExplainLabResult({
                              parameter: 'Total RBC Count',
                              value: 3.8,
                              unit: 'million/mcL',
                              referenceRange: '4.0 - 5.5 million/mcL',
                            })
                          }
                          className="bg-[#006a42] text-white px-2.5 py-1 rounded text-xs font-bold hover:bg-[#005232] transition-colors"
                        >
                          Explain with AI
                        </button>
                      </td>
                    </tr>
                    <tr className="bg-white">
                      <td className="py-3 px-3 font-bold text-[#261819]">Total WBC Count</td>
                      <td className="py-3 px-3 font-medium text-[#006a42]">7400 cells/mcL</td>
                      <td className="py-3 px-3 text-[#5a4042]">4,000 - 11,000 cells/mcL</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#84f9ba]/30 text-[#006a42]">
                          NORMAL
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="text-[11px] text-[#5a4042]">Optimal</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* AI Report Saathi Result Modal / Box */}
              {aiReportExplanation && (
                <div className="p-4 bg-white border-2 border-[#006a42] rounded-xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#006a42] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-lg">psychiatry</span>
                      Report Saathi AI Clinical Interpretation ({aiReportExplanation.parameterName})
                    </span>
                    <button
                      onClick={() => setAiReportExplanation(null)}
                      className="text-xs text-[#5a4042] hover:text-[#ba1a1a]"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-xs text-[#261819] leading-relaxed">
                    {aiReportExplanation.plainMeaning}
                  </p>
                  <div className="text-xs text-[#5a4042]">
                    <strong>Clinical Consideration:</strong> {aiReportExplanation.possibleReasons}
                  </div>
                  <div className="p-2.5 bg-[#fff8f7] rounded-lg text-[11px] text-[#5a4042] border border-[#e2bebf]/60">
                    <strong>Medical AI Guardrail:</strong> This explanation assists clinical comprehension. Doctor evaluation is the primary authority.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: REFERRALS */}
      {activeTab === 'referrals' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">swap_horiz</span>
              Inter-Facility Patient Referrals
            </h2>

            <div className="space-y-4">
              <div className="p-5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[#e2bebf]/60 pb-2">
                  <div>
                    <span className="font-bold text-sm text-[#261819]">Sita Devi (VMH-DEMO-1024)</span>
                    <span className="text-[11px] text-[#5a4042] font-mono ml-2">Order: REF-SITA-01</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#84f9ba]/40 text-[#006a42]">
                    ACTIVE
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <strong>Source:</strong> Primary Health Centre (Gandipet)
                  </div>
                  <div>
                    <strong>Destination:</strong> Government District Hospital
                  </div>
                  <div>
                    <strong>Department:</strong> Cardiology Speciality Clinic
                  </div>
                  <div>
                    <strong>Purpose:</strong> 2D Echocardiography & Cardiac Evaluation for exercise fatigue.
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border border-[#e2bebf]/60">
                  <strong>Required Documents:</strong> Vaidya Mithra Health ID, Previous PHC OP slip, CBC Lab Report.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: FOLLOW-UP PATIENTS */}
      {activeTab === 'followups' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">event_repeat</span>
              Scheduled Follow-up Patients
            </h2>

            <div className="divide-y divide-[#e2bebf]/60">
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-[#261819]">Sita Devi (VMH-DEMO-1024)</div>
                  <div className="text-xs text-[#5a4042]">Follow-up: 19th October 2023 • Token #04</div>
                  <div className="text-[11px] text-[#006a42] mt-0.5">Ferrous Ascorbate + 2D Echo review</div>
                </div>
                <button
                  onClick={() => {
                    const p = dataStore.getPatientById('pat_sita_001');
                    if (p) setSelectedPatient(p);
                    setActiveTab('new_consultation');
                  }}
                  className="bg-[#b31a3c] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#92002a]"
                >
                  Open Follow-up Chart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: AUDIT LOGS */}
      {activeTab === 'audit_logs' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">security</span>
              Zero-Trust Audit & Access Logs
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2bebf] bg-[#fff8f7] text-[#5a4042] uppercase text-[10px] font-bold">
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">User & Role</th>
                    <th className="py-2.5 px-3">Patient / Entity</th>
                    <th className="py-2.5 px-3">Purpose</th>
                    <th className="py-2.5 px-3">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2bebf]/40">
                  {auditLogs.map((log) => (
                    <tr key={log.logId} className="hover:bg-[#fff8f7]/40">
                      <td className="py-2 px-3 font-mono text-[10px] text-[#5a4042]">{log.timestamp}</td>
                      <td className="py-2 px-3 font-bold text-[#261819]">{log.action}</td>
                      <td className="py-2 px-3">
                        <div>{log.userName}</div>
                        <div className="text-[10px] text-[#5a4042]">{log.userRole}</div>
                      </td>
                      <td className="py-2 px-3">{log.patientName || log.patientId}</td>
                      <td className="py-2 px-3 max-w-xs truncate text-[#5a4042]">{log.purpose}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.outcome === 'SUCCESS'
                              ? 'bg-[#84f9ba]/30 text-[#006a42]'
                              : 'bg-[#ba1a1a]/20 text-[#ba1a1a]'
                          }`}
                        >
                          {log.outcome}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Live QR Scanner Modal */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
};
