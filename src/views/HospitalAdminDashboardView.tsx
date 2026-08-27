import React, { useState } from 'react';
import { User, PatientProfile, Prescription, MedicineInventoryItem, GovernmentSubmission, AuditLog, Appointment } from '../types';
import { dataStore } from '../services/dataStore';
import { QRCodeSVG } from 'qrcode.react';

interface HospitalAdminDashboardViewProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  language: 'en' | 'te' | 'hi';
}

type AdminTab = 'overview' | 'reception' | 'pharmacy' | 'gov_reporting' | 'inventory' | 'audit_logs';

export const HospitalAdminDashboardView: React.FC<HospitalAdminDashboardViewProps> = ({
  currentUser,
  onNavigate,
  language,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Reception State
  const [regName, setRegName] = useState('');
  const [regAge, setRegAge] = useState<number | ''>(45);
  const [regGender, setRegGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [regPhone, setRegPhone] = useState('+91 ');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('Hyderabad');
  const [regBlood, setRegBlood] = useState('B+');
  const [regEmergency, setRegEmergency] = useState('');
  const [registeredPatient, setRegisteredPatient] = useState<PatientProfile | null>(null);

  // Search & Patient Card State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile | null>(
    dataStore.getPatientById('pat_sita_001') || null
  );

  // Pharmacy State
  const [rxSearchQuery, setRxSearchQuery] = useState('');
  const [activePrescription, setActivePrescription] = useState<Prescription | null>(
    dataStore.getAllPrescriptions()[0] || null
  );
  const [dispenseSuccess, setDispenseSuccess] = useState<string | null>(null);

  // Mock Government Submission State
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);

  // New OPD Token Booking State (Reception)
  const [bookingDept, setBookingDept] = useState('Cardiology OPD');
  const [bookingDate, setBookingDate] = useState('2023-10-19');
  const [bookingComplaint, setBookingComplaint] = useState('General Consultation & Token');
  const [bookedTokenMsg, setBookedTokenMsg] = useState<string | null>(null);

  // Live Data
  const inventory = dataStore.getMedicineInventory();
  const allPrescriptions = dataStore.getAllPrescriptions();
  const govSubmissions = dataStore.getGovernmentSubmissions();
  const auditLogs = dataStore.getAuditLogs().slice(0, 25);
  const appointments = dataStore.getAppointments();

  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return;

    const newPatient = dataStore.createPatient({
      name: regName.trim(),
      age: Number(regAge) || 30,
      gender: regGender,
      phone: regPhone || '+91 98765 00000',
      address: regAddress || 'Public Housing, Ward 3',
      city: regCity || 'Hyderabad',
      bloodGroup: regBlood,
      emergencyContact: regEmergency || '+91 98765 11111',
      preferredLanguage: language,
    });

    setRegisteredPatient(newPatient);
    setSelectedPatient(newPatient);
    setRegName('');
    setRegPhone('+91 ');
    setRegAddress('');
  };

  const handleDispenseRx = (prescriptionId: string) => {
    const success = dataStore.dispensePrescription(prescriptionId, currentUser);
    if (success) {
      setDispenseSuccess(`Prescription ${prescriptionId} successfully dispensed to patient under NHM quota.`);
      // Deduct stock for demo
      inventory.forEach((i) => dataStore.updateMedicineStock(i.id, -1));
      setTimeout(() => setDispenseSuccess(null), 3000);
    }
  };

  const handleGovSubmit = (type: GovernmentSubmission['type'], entityId: string, patientName: string, healthId: string) => {
    const sub = dataStore.submitToGovernmentPortal({
      type,
      entityId,
      patientHealthId: healthId,
      patientName,
      facilityName: currentUser.facilityName || 'Government District Hospital',
    });

    setSubmissionSuccess(`Synced to National Health Registry (MOHFW)! Submission ID: ${sub.submissionId}`);
    setTimeout(() => setSubmissionSuccess(null), 3500);
  };

  const handleBookToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const newApt = dataStore.bookAppointment({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      healthId: selectedPatient.healthId,
      hospitalId: currentUser.facilityId || 'hosp_gdh_01',
      hospitalName: currentUser.facilityName || 'Government District Hospital',
      department: bookingDept,
      doctorName: 'Dr. Arvind Sharma',
      date: bookingDate,
      timeSlot: '10:00 AM - 11:00 AM',
      chiefComplaint: bookingComplaint,
    });

    setBookedTokenMsg(`OPD Token #${newApt.tokenNumber} successfully issued for ${selectedPatient.name}!`);
    setTimeout(() => setBookedTokenMsg(null), 3000);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Top Hospital Admin Profile Header */}
      <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#b31a3c] text-white flex items-center justify-center font-bold text-2xl shadow-sm">
              <span className="material-symbols-outlined text-3xl">local_hospital</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">
                  {currentUser.name}
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-[#b31a3c] text-white">
                  Hospital Operations & Pharmacy In-Charge
                </span>
              </div>
              <p className="font-['Be_Vietnam_Pro'] text-sm text-[#5a4042] mt-0.5">
                {currentUser.facilityName || 'Government District Hospital'} • Facility Code: HOSP-GDH-01
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5a4042] mt-2">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#006a42]">verified</span>
                  National Health Mission Empanelled
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">inventory_2</span>
                  Dispensary Counter Active
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">cloud_done</span>
                  Synthetic MOHFW Gateway Online
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('reception')}
              className="bg-[#b31a3c] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#92002a] active:scale-95 transition-all shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">person_add</span>
              Register New Patient
            </button>
            <button
              onClick={() => setActiveTab('pharmacy')}
              className="bg-[#fff0f0] border border-[#b31a3c] text-[#b31a3c] px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#ffe9e9] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-lg">medication</span>
              Dispense Pharmacy Rx
            </button>
          </div>
        </div>
      </div>

      {/* Admin Module Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-6 border-b border-[#e2bebf]/60 scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'overview'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">dashboard</span>
          Hospital Overview
        </button>

        <button
          onClick={() => setActiveTab('reception')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'reception'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">badge</span>
          Reception & Registration
        </button>

        <button
          onClick={() => setActiveTab('pharmacy')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'pharmacy'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">vaccines</span>
          Pharmacy Counter & Dispensing
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'inventory'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">inventory_2</span>
          Medicine Stock ({inventory.length} Items)
        </button>

        <button
          onClick={() => setActiveTab('gov_reporting')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'gov_reporting'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">cloud_upload</span>
          Government Reporting (Demo MOHFW)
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
          Hospital Audit Logs
        </button>
      </div>

      {/* MODULE 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm">
              <div className="text-xs text-[#5a4042] font-semibold">Patients Today</div>
              <div className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#b31a3c] mt-1">142</div>
              <div className="text-[11px] text-[#006a42] font-medium mt-1">↑ +14% vs yesterday</div>
            </div>

            <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm">
              <div className="text-xs text-[#5a4042] font-semibold">New Registrations</div>
              <div className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#261819] mt-1">28</div>
              <div className="text-[11px] text-[#5a4042] mt-1">Health IDs Issued</div>
            </div>

            <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm">
              <div className="text-xs text-[#5a4042] font-semibold">Prescriptions Issued</div>
              <div className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#261819] mt-1">89</div>
              <div className="text-[11px] text-[#5a4042] mt-1">Across 6 OPDs</div>
            </div>

            <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm">
              <div className="text-xs text-[#5a4042] font-semibold">Pharmacy Dispensed</div>
              <div className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#006a42] mt-1">85</div>
              <div className="text-[11px] text-[#006a42] font-medium mt-1">95.5% fulfill rate</div>
            </div>

            <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1">
              <div className="text-xs text-[#5a4042] font-semibold">MOHFW Demo Sync</div>
              <div className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#b31a3c] mt-1">100%</div>
              <div className="text-[11px] text-[#006a42] font-medium mt-1">Zero pending syncs</div>
            </div>
          </div>

          {/* Quick Shortcuts & Live Activity Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#b31a3c]">dynamic_feed</span>
                Live Hospital Operations Stream
              </h3>

              <div className="divide-y divide-[#e2bebf]/50">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.logId} className="py-3 flex items-start gap-3 text-xs">
                    <div className="w-8 h-8 rounded-lg bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-sm">
                        {log.action.includes('PRESCRIPTION')
                          ? 'medication'
                          : log.action.includes('QR')
                          ? 'qr_code_2'
                          : 'assignment_turned_in'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#261819]">{log.action.replace(/_/g, ' ')}</span>
                        <span className="text-[10px] text-[#5a4042] font-mono">{log.timestamp}</span>
                      </div>
                      <div className="text-[#5a4042] mt-0.5">{log.purpose}</div>
                      <div className="text-[10px] text-[#006a42] mt-0.5">By {log.userName} ({log.userRole})</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-[#fff8f7] border border-[#e2bebf] rounded-2xl p-5 shadow-sm space-y-3">
                <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819]">
                  Emergency & Beds Status
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#5a4042]">General Ward Beds:</span>
                    <span className="font-bold text-[#006a42]">42 / 120 Available</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5a4042]">ICU / CCU Beds:</span>
                    <span className="font-bold text-[#b45309]">3 / 24 Available</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5a4042]">Emergency Casualty:</span>
                    <span className="font-bold text-[#006a42]">Active (24/7)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5a4042]">Free NHM Medicine Stock:</span>
                    <span className="font-bold text-[#006a42]">Adequate</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-sm space-y-2">
                <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819]">
                  Admin Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => setActiveTab('reception')}
                    className="p-2.5 bg-[#fff0f0] rounded-xl font-bold text-[#b31a3c] hover:bg-[#ffe9e9] text-center"
                  >
                    + New Patient
                  </button>
                  <button
                    onClick={() => setActiveTab('pharmacy')}
                    className="p-2.5 bg-[#fff0f0] rounded-xl font-bold text-[#b31a3c] hover:bg-[#ffe9e9] text-center"
                  >
                    Scan Rx Token
                  </button>
                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="p-2.5 bg-[#fff0f0] rounded-xl font-bold text-[#b31a3c] hover:bg-[#ffe9e9] text-center"
                  >
                    Medicine Stock
                  </button>
                  <button
                    onClick={() => setActiveTab('gov_reporting')}
                    className="p-2.5 bg-[#fff0f0] rounded-xl font-bold text-[#b31a3c] hover:bg-[#ffe9e9] text-center"
                  >
                    MOHFW Sync
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: RECEPTION & REGISTRATION */}
      {activeTab === 'reception' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Patient Registration Form */}
            <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
              <h2 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819] mb-1 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#b31a3c]">person_add</span>
                Patient Registration & Health ID Generation
              </h2>
              <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mb-5">
                Generates a unique Vaidya Mithra Health ID and secure zero-trust QR Identity
              </p>

              <form onSubmit={handleRegisterPatient} className="space-y-4">
                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Full Name (as per Govt ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={regAge}
                      onChange={(e) => setRegAge(Number(e.target.value) || '')}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    />
                  </div>
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Gender *
                    </label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Blood Group
                    </label>
                    <select
                      value={regBlood}
                      onChange={(e) => setRegBlood(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    />
                  </div>
                  <div>
                    <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                      City / District
                    </label>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="House / Street / Locality"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                <div>
                  <label className="block font-['Be_Vietnam_Pro'] text-xs font-bold text-[#261819] mb-1">
                    Emergency Contact Name & Phone
                  </label>
                  <input
                    type="text"
                    value={regEmergency}
                    onChange={(e) => setRegEmergency(e.target.value)}
                    placeholder="e.g. +91 98480 12349 (Suresh - Son)"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#b31a3c] text-white font-['Plus_Jakarta_Sans'] font-bold text-xs rounded-xl hover:bg-[#92002a] active:scale-98 transition-all shadow-sm flex items-center justify-center gap-2 mt-2"
                >
                  <span className="material-symbols-outlined text-base">badge</span>
                  Register Patient & Issue Health ID
                </button>
              </form>
            </div>

            {/* Printable Health ID Card & Issue OPD Token */}
            <div className="space-y-6">
              {registeredPatient ? (
                <div className="bg-white border-2 border-[#b31a3c] rounded-2xl p-6 shadow-md space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-[#e2bebf]/60 pb-3">
                    <span className="font-bold text-xs text-[#006a42] flex items-center gap-1">
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      Newly Registered Patient
                    </span>
                    <span className="text-[10px] text-[#5a4042] font-mono">Issued at {currentUser.facilityName}</span>
                  </div>

                  {/* Printable Health Card Mock */}
                  <div className="p-4 bg-gradient-to-br from-[#fff8f7] to-[#ffe9e9] border border-[#e2bebf] rounded-xl flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold text-[#b31a3c] uppercase tracking-wider">
                        Vaidya Mithra Digital Health ID
                      </div>
                      <div className="font-bold text-base text-[#261819]">{registeredPatient.name}</div>
                      <div className="font-mono text-xs font-bold text-[#b31a3c]">{registeredPatient.healthId}</div>
                      <div className="text-[11px] text-[#5a4042]">
                        {registeredPatient.age} yrs • {registeredPatient.gender} • Blood: {registeredPatient.bloodGroup}
                      </div>
                      <div className="text-[10px] text-[#5a4042]">{registeredPatient.city} • {registeredPatient.phone}</div>
                    </div>

                    <div className="p-2 bg-white rounded-lg border border-[#e2bebf] shadow-xs">
                      <QRCodeSVG value={registeredPatient.qrToken} size={84} level="M" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="flex-1 py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a] flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">print</span>
                      Print Health ID Slip
                    </button>
                    <button
                      onClick={() => alert(`QR Token Copied: ${registeredPatient.qrToken}`)}
                      className="px-3 py-2 bg-white border border-[#e2bebf] text-xs font-bold text-[#5a4042] hover:bg-[#fff0f0] rounded-lg"
                    >
                      Copy Token
                    </button>
                  </div>
                </div>
              ) : (
                /* Patient Lookup & OPD Token Booking */
                <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819]">
                    Reception OPD Token & Appointment Counter
                  </h3>

                  {bookedTokenMsg && (
                    <div className="p-3 bg-[#84f9ba]/30 border border-[#006a42] rounded-xl text-[#002111] text-xs font-semibold flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-[#006a42]">check_circle</span>
                      {bookedTokenMsg}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#5a4042]">Select Citizen:</label>
                    <select
                      value={selectedPatient?.id || ''}
                      onChange={(e) => {
                        const p = dataStore.getPatientById(e.target.value);
                        if (p) setSelectedPatient(p);
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg"
                    >
                      {dataStore.getPatients().map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.healthId}) - {p.age}y {p.gender}
                        </option>
                      ))}
                    </select>
                  </div>

                  <form onSubmit={handleBookToken} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#5a4042] mb-1">OPD Department</label>
                        <select
                          value={bookingDept}
                          onChange={(e) => setBookingDept(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg"
                        >
                          <option value="Cardiology OPD">Cardiology OPD (Dr. Arvind Sharma)</option>
                          <option value="General Medicine OPD">General Medicine OPD</option>
                          <option value="Orthopedics OPD">Orthopedics OPD</option>
                          <option value="Gynecology OPD">Gynecology OPD</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#5a4042] mb-1">OPD Date</label>
                        <input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#5a4042] mb-1">Chief Complaint</label>
                      <input
                        type="text"
                        value={bookingComplaint}
                        onChange={(e) => setBookingComplaint(e.target.value)}
                        placeholder="e.g. Chest pain / follow-up / general checkup"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#b31a3c] text-white text-xs font-bold rounded-xl hover:bg-[#92002a] flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">confirmation_number</span>
                      Generate OPD Token
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: PHARMACY COUNTER & DISPENSING */}
      {activeTab === 'pharmacy' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">vaccines</span>
                  Hospital Pharmacy Counter & Public Medicine Dispensing
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                  NHM Free Drugs Initiative • Verify doctor e-Prescriptions and dispense medicines
                </p>
              </div>
            </div>

            {dispenseSuccess && (
              <div className="p-4 bg-[#84f9ba]/30 border border-[#006a42] rounded-xl text-[#002111] font-semibold text-xs flex items-center gap-2 mb-6 animate-in fade-in">
                <span className="material-symbols-outlined text-lg text-[#006a42]">check_circle</span>
                {dispenseSuccess}
              </div>
            )}

            <div className="space-y-6">
              {allPrescriptions.map((rx) => (
                <div
                  key={rx.prescriptionId}
                  className="p-5 bg-[#fff8f7] border border-[#e2bebf] rounded-2xl space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e2bebf]/60 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#261819]">{rx.patientName}</span>
                        <span className="font-mono text-xs text-[#5a4042]">({rx.prescriptionId})</span>
                      </div>
                      <div className="text-xs text-[#5a4042]">
                        Prescribed By: {rx.doctorName} • {rx.department} • {rx.hospitalName}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          rx.status === 'DISPENSED'
                            ? 'bg-[#84f9ba]/40 text-[#006a42]'
                            : 'bg-[#fff0db] text-[#b45309]'
                        }`}
                      >
                        {rx.status === 'DISPENSED' ? '✓ DISPENSED' : 'PENDING DISPENSING'}
                      </span>

                      {rx.status !== 'DISPENSED' && (
                        <button
                          onClick={() => handleDispenseRx(rx.prescriptionId)}
                          className="bg-[#006a42] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#005232] active:scale-95 transition-all shadow-xs flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-base">check</span>
                          Confirm Dispensing
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Medicines List */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {rx.medicines.map((m, idx) => (
                      <div key={idx} className="p-3.5 bg-white border border-[#e2bebf] rounded-xl space-y-1 text-xs">
                        <div className="font-bold text-[#b31a3c]">{m.name}</div>
                        <div className="text-[#5a4042] font-semibold">{m.dosage} • {m.frequency}</div>
                        <div className="text-[11px] text-[#261819]">Duration: {m.duration}</div>
                        {m.instructions && (
                          <div className="text-[10px] text-[#5a4042] italic bg-[#fff8f7] p-1.5 rounded">
                            {m.instructions}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-[#5a4042] pt-2">
                    <span>Free Public Supply (Zero cost to citizen under NHM)</span>
                    <span className="font-mono">Security Token: {rx.prescriptionQrToken}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 4: MEDICINE INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">inventory_2</span>
                  Dispensary Essential Medicine Stock Inventory
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                  Central Medical Stores Organization (CMSO) Batch Tracker
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2bebf] bg-[#fff8f7] text-[#5a4042] uppercase text-[10px] font-bold">
                    <th className="py-3 px-4">Medicine Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4">Threshold</th>
                    <th className="py-3 px-4">Batch #</th>
                    <th className="py-3 px-4">Expiry Date</th>
                    <th className="py-3 px-4 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2bebf]/40">
                  {inventory.map((item) => (
                    <tr key={item.id} className="hover:bg-[#fff8f7]/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#261819]">
                        {item.name}
                        <div className="text-[10px] text-[#006a42] font-semibold">Free Public Supply</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#5a4042]">{item.category}</td>
                      <td className="py-3.5 px-4 font-bold text-sm text-[#b31a3c]">
                        {item.currentStock} <span className="text-xs font-normal text-[#5a4042]">{item.unit}</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#5a4042]">{item.minimumThreshold}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#5a4042]">{item.batchNumber}</td>
                      <td className="py-3.5 px-4 text-[#5a4042]">{item.expiryDate}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            dataStore.updateMedicineStock(item.id, 100);
                            alert(`Added +100 units to ${item.name}`);
                          }}
                          className="px-2.5 py-1 bg-[#fff0f0] border border-[#b31a3c] text-[#b31a3c] rounded text-xs font-bold hover:bg-[#ffe9e9]"
                        >
                          +100 Restock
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

      {/* MODULE 5: GOVERNMENT REPORTING (MOCK) */}
      {activeTab === 'gov_reporting' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2bebf]/60 pb-4">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">cloud_sync</span>
                  Demo Government Portal Submissions (Synthetic)
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                  Synthetic National Health Mission & NDHM Registry Synchronization Sandbox
                </p>
              </div>

              <div className="p-2 bg-[#ffe9e9] border border-[#b31a3c] rounded-xl text-[11px] text-[#b31a3c] font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">shield</span>
                DEMO ENVIRONMENT ONLY
              </div>
            </div>

            {submissionSuccess && (
              <div className="p-4 bg-[#84f9ba]/30 border border-[#006a42] rounded-xl text-[#002111] font-semibold text-xs flex items-center gap-2 animate-in fade-in">
                <span className="material-symbols-outlined text-lg text-[#006a42]">check_circle</span>
                {submissionSuccess}
              </div>
            )}

            {/* Quick Trigger Submissions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                <div className="font-bold text-xs text-[#261819]">Submit Patient Registration Data</div>
                <p className="text-[11px] text-[#5a4042]">Syncs synthetic citizen Health ID registry records.</p>
                <button
                  onClick={() => handleGovSubmit('PATIENT_REGISTRATION', 'pat_sita_001', 'Sita Devi', 'VMH-DEMO-1024')}
                  className="w-full py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a]"
                >
                  Submit Registration Sync
                </button>
              </div>

              <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                <div className="font-bold text-xs text-[#261819]">Submit OPD Consultation Records</div>
                <p className="text-[11px] text-[#5a4042]">Syncs completed Cardiology consultation summaries.</p>
                <button
                  onClick={() => handleGovSubmit('OPD_CONSULTATION', 'enc_sita_001', 'Sita Devi', 'VMH-DEMO-1024')}
                  className="w-full py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a]"
                >
                  Submit Consultation Sync
                </button>
              </div>

              <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                <div className="font-bold text-xs text-[#261819]">Submit Pharmacy Dispensing Logs</div>
                <p className="text-[11px] text-[#5a4042]">Uploads free drug inventory consumption figures.</p>
                <button
                  onClick={() => handleGovSubmit('PRESCRIPTION_DATA', 'rx_sita_001', 'Sita Devi', 'VMH-DEMO-1024')}
                  className="w-full py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a]"
                >
                  Submit Pharmacy Log Sync
                </button>
              </div>
            </div>

            {/* Submission History Table */}
            <div className="space-y-3 pt-4 border-t border-[#e2bebf]/60">
              <h3 className="font-bold text-sm text-[#261819]">MOHFW Portal Submission Audit Log:</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e2bebf] bg-[#fff8f7] text-[#5a4042] uppercase text-[10px] font-bold">
                      <th className="py-2.5 px-3">Submission ID</th>
                      <th className="py-2.5 px-3">Record Type</th>
                      <th className="py-2.5 px-3">Citizen Health ID</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Verification Hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2bebf]/40">
                    {govSubmissions.map((sub) => (
                      <tr key={sub.submissionId} className="hover:bg-[#fff8f7]/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#b31a3c]">{sub.submissionId}</td>
                        <td className="py-2.5 px-3 font-semibold">{sub.type}</td>
                        <td className="py-2.5 px-3 font-mono">{sub.patientHealthId} ({sub.patientName})</td>
                        <td className="py-2.5 px-3 text-[#5a4042]">{sub.timestamp}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#84f9ba]/30 text-[#006a42]">
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[10px] text-[#5a4042] truncate max-w-xs">
                          {sub.verificationHash}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 6: AUDIT LOGS */}
      {activeTab === 'audit_logs' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">security</span>
              Hospital Enterprise Audit Trail
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e2bebf] bg-[#fff8f7] text-[#5a4042] uppercase text-[10px] font-bold">
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Officer / User</th>
                    <th className="py-2.5 px-3">Entity</th>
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
    </div>
  );
};
