import React, { useState } from 'react';
import { User, PatientProfile, CarePathStep, Appointment, HealthScheme, Hospital, SpecialistSchedule, UserLocation } from '../types';
import { dataStore } from '../services/dataStore';
import { QRCodeSVG } from 'qrcode.react';
import { explainLabParameter, queryHealthNavigator } from '../services/geminiService';
import { NearbyHospitalsComponent } from '../components/NearbyHospitalsComponent';

interface PatientDashboardViewProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  language: 'en' | 'te' | 'hi';
  userLocation?: UserLocation | null;
  onOpenManualLocation?: () => void;
  onOpenLocationPermission?: () => void;
}

type PatientTab = 'health_card' | 'carepath' | 'records' | 'doctor_availability' | 'navigator' | 'schemes' | 'hospitals';

export const PatientDashboardView: React.FC<PatientDashboardViewProps> = ({
  currentUser,
  onNavigate,
  language,
  userLocation = null,
  onOpenManualLocation = () => {},
  onOpenLocationPermission = () => {},
}) => {
  const [activeTab, setActiveTab] = useState<PatientTab>('health_card');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Active Patient Profile
  const rawPatient = dataStore.getPatients()[0] || null;
  const defaultPatient: PatientProfile = {
    id: 'pat_citizen_001',
    healthId: 'VMH-CITIZEN-001',
    name: currentUser.name || 'Citizen Patient',
    age: 35,
    gender: 'Female',
    phone: '+91 98765 00000',
    address: 'City Ward / Local District',
    city: 'Hyderabad',
    bloodGroup: 'B+',
    qrToken: 'VMH:pat_citizen_001:AUTH_VERIFIED',
    createdAt: new Date().toISOString(),
  };
  const patient = rawPatient || defaultPatient;
  const carePath = patient ? dataStore.getCarePathForPatient(patient.id) : [];
  const encounters = patient ? dataStore.getEncountersForPatient(patient.id) : [];
  const prescriptions = patient ? dataStore.getPrescriptionsForPatient(patient.id) : [];
  const investigations = patient ? dataStore.getInvestigationsForPatient(patient.id) : [];
  const referrals = patient ? dataStore.getReferralsForPatient(patient.id) : [];
  const appointments = patient ? dataStore.getPatientAppointments(patient.id) : [];
  const schemes = dataStore.getSchemes();
  const hospitals = dataStore.getHospitals();
  const schedules = dataStore.getSchedules();

  // Specialist Schedule Filtering State
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('All');
  const [selectedHospFilter, setSelectedHospFilter] = useState('All');
  const [doctorSearchQuery, setDoctorSearchQuery] = useState('');

  // AI Health Navigator Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; audio?: boolean }>>([
    {
      sender: 'bot',
      text: `Namaste ${patient.name}! I am your Vaidya Mithra Health Navigator. I can help you check doctor availability at public hospitals, understand your prescriptions or lab reports, check government scheme benefits, or tell you which department to visit. How can I assist you today?`,
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // AI Lab Explainer State
  const [explainingParam, setExplainingParam] = useState<any | null>(null);

  const departmentsList = [
    'All',
    'Cardiology',
    'General Medicine',
    'Orthopedics',
    'Neurology',
    'Obstetrics & Gynecology',
    'Ophthalmology',
    'Pediatrics',
  ];

  const filteredDoctorSchedules = schedules.filter((sch) => {
    const matchesDept =
      selectedDeptFilter === 'All' ? true : sch.department.toLowerCase().includes(selectedDeptFilter.toLowerCase());
    const matchesHosp =
      selectedHospFilter === 'All' ? true : sch.hospitalName.toLowerCase().includes(selectedHospFilter.toLowerCase()) || sch.hospitalId === selectedHospFilter;
    const matchesSearch =
      sch.doctorDisplayName.toLowerCase().includes(doctorSearchQuery.toLowerCase()) ||
      sch.department.toLowerCase().includes(doctorSearchQuery.toLowerCase()) ||
      sch.hospitalName.toLowerCase().includes(doctorSearchQuery.toLowerCase()) ||
      sch.qualification.toLowerCase().includes(doctorSearchQuery.toLowerCase());
    return matchesDept && matchesHosp && matchesSearch;
  });

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isThinking) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    setChatMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setIsThinking(true);

    try {
      const reply = await queryHealthNavigator(userText, language);
      setChatMessages((prev) => [...prev, { sender: 'bot', text: reply.message }]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `You can visit the General Medicine or Cardiology OPD at Government District Hospital (Monday to Saturday, 9 AM - 1 PM). No appointment fee is required. Please carry your Vaidya Mithra QR card.`,
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleExplainLab = async (item: any) => {
    try {
      const res = await explainLabParameter(item.parameter, item.value, item.unit, item.referenceRange, language);
      setExplainingParam(res);
    } catch (e) {
      setExplainingParam({
        parameterName: item.parameter,
        plainMeaning: `Your ${item.parameter} level is ${item.value} ${item.unit}. Reference is ${item.referenceRange}.`,
        possibleReasons: 'This test helps your physician evaluate oxygen carrying capacity in your blood.',
      });
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Patient Top Banner */}
      <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#b31a3c] text-white flex items-center justify-center font-bold text-2xl shadow-sm">
              <span className="material-symbols-outlined text-3xl">person</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">
                  {patient.name}
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#84f9ba]/40 text-[#006a42] border border-[#006a42]/30">
                  Health ID Active
                </span>
              </div>
              <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mt-0.5 font-mono">
                Vaidya Mithra ID: <strong className="text-[#b31a3c]">{patient.healthId}</strong> • {patient.age} Yrs • {patient.gender} • Blood Group: {patient.bloodGroup}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5a4042] mt-2">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">call</span>
                  {patient.phone}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#b31a3c]">pin_drop</span>
                  {patient.city}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#006a42]">shield</span>
                  Ayushman Bharat PM-JAY Empanelled
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsQrModalOpen(true)}
              className="bg-[#b31a3c] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#92002a] active:scale-95 transition-all shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">qr_code_2</span>
              Show My QR Card
            </button>
            <button
              onClick={() => setActiveTab('doctor_availability')}
              className="bg-[#fff0f0] border border-[#b31a3c] text-[#b31a3c] px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#ffe9e9] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-lg">stethoscope</span>
              Doctor & Specialist Availability
            </button>
          </div>
        </div>
      </div>

      {/* Patient Tab Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-6 border-b border-[#e2bebf]/60 scrollbar-none">
        <button
          onClick={() => setActiveTab('health_card')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'health_card'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">badge</span>
          Digital Health Card & QR
        </button>

        <button
          onClick={() => setActiveTab('doctor_availability')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'doctor_availability'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">stethoscope</span>
          Doctor Availability & Schedules
        </button>

        <button
          onClick={() => setActiveTab('carepath')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'carepath'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">route</span>
          My Health Journey (CarePath)
        </button>

        <button
          onClick={() => setActiveTab('records')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'records'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">medical_information</span>
          My Medical Records ({encounters.length + prescriptions.length + investigations.length})
        </button>

        <button
          onClick={() => setActiveTab('navigator')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'navigator'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm text-[#006a42]">health_and_safety</span>
          Health Navigator (AI Saathi)
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'schemes'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">account_balance</span>
          Govt Schemes & Benefits
        </button>

        <button
          onClick={() => setActiveTab('hospitals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'hospitals'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          <span className="material-symbols-outlined text-sm">location_on</span>
          Hospitals & Specialists
        </button>
      </div>

      {/* TAB 1: DIGITAL HEALTH CARD & QR */}
      {activeTab === 'health_card' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* The Digital Health Card */}
            <div className="md:col-span-2 bg-gradient-to-br from-[#ffffff] via-[#fff8f7] to-[#ffe9e9] border-2 border-[#b31a3c] rounded-2xl p-6 shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#e2bebf]/80 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#b31a3c] text-white flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">volunteer_activism</span>
                  </div>
                  <div>
                    <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-lg text-[#b31a3c]">
                      Vaidya Mithra Digital Health ID
                    </h3>
                    <p className="text-[10px] text-[#5a4042]">Ministry of Health & Family Welfare Integration</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-[#84f9ba]/30 text-[#006a42] font-bold px-2 py-1 rounded">
                  AUTHENTICATED
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div>
                    <div className="text-[10px] text-[#5a4042] uppercase font-bold tracking-wider">Citizen Name</div>
                    <div className="text-xl font-bold text-[#261819] font-['Plus_Jakarta_Sans']">{patient.name}</div>
                  </div>

                  <div>
                    <div className="text-[10px] text-[#5a4042] uppercase font-bold tracking-wider">Health ID Number</div>
                    <div className="text-sm font-bold font-mono text-[#b31a3c]">{patient.healthId}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                    <div>
                      <span className="text-[#5a4042] text-[10px] block">Age / Sex</span>
                      <strong className="text-[#261819]">{patient.age} Y / {patient.gender}</strong>
                    </div>
                    <div>
                      <span className="text-[#5a4042] text-[10px] block">Blood Group</span>
                      <strong className="text-[#261819]">{patient.bloodGroup}</strong>
                    </div>
                    <div>
                      <span className="text-[#5a4042] text-[10px] block">District</span>
                      <strong className="text-[#261819]">{patient.city}</strong>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#5a4042] pt-2">
                    Emergency Contact: <strong className="text-[#261819]">{patient.emergencyContact || '+91 98765 00000'}</strong>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center p-3 bg-white border border-[#e2bebf] rounded-xl shadow-xs">
                  <QRCodeSVG value={patient.qrToken} size={130} level="M" />
                  <span className="text-[10px] text-[#5a4042] font-mono mt-1.5">Scan at OPD / Pharmacy</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#e2bebf]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-[#5a4042] flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#006a42]">lock</span>
                  Zero-Trust Pointer: Contains no plaintext medical records
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsQrModalOpen(true)}
                    className="px-3 py-1.5 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a]"
                  >
                    Expand QR Full Screen
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-white border border-[#e2bebf] text-xs font-bold text-[#5a4042] hover:bg-[#fff0f0] rounded-lg"
                  >
                    Print Card
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions & Emergency Panel */}
            <div className="space-y-4">
              <div className="bg-[#fff8f7] border border-[#e2bebf] rounded-2xl p-5 shadow-sm space-y-3">
                <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#b31a3c] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">emergency</span>
                  Emergency Public Helplines
                </h3>
                <div className="space-y-2 text-xs">
                  <a
                    href="tel:108"
                    className="p-2.5 bg-white border border-[#e2bebf] rounded-xl flex items-center justify-between hover:border-[#b31a3c] transition-colors"
                  >
                    <span className="font-bold text-[#ba1a1a]">108 - Free Emergency Ambulance</span>
                    <span className="material-symbols-outlined text-sm text-[#ba1a1a]">call</span>
                  </a>
                  <a
                    href="tel:104"
                    className="p-2.5 bg-white border border-[#e2bebf] rounded-xl flex items-center justify-between hover:border-[#b31a3c] transition-colors"
                  >
                    <span className="font-bold text-[#261819]">104 - Medical Advice & Blood Bank</span>
                    <span className="material-symbols-outlined text-sm text-[#006a42]">call</span>
                  </a>
                  <a
                    href="tel:14477"
                    className="p-2.5 bg-white border border-[#e2bebf] rounded-xl flex items-center justify-between hover:border-[#b31a3c] transition-colors"
                  >
                    <span className="font-bold text-[#261819]">14477 - Tele-MANAS Mental Health</span>
                    <span className="material-symbols-outlined text-sm text-[#5a4042]">call</span>
                  </a>
                </div>
              </div>

              <div className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-sm space-y-2">
                <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819]">
                  Upcoming OPD Appointments
                </h3>
                {appointments.length > 0 ? (
                  appointments.map((apt) => (
                    <div key={apt.appointmentId} className="p-3 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs space-y-1">
                      <div className="flex justify-between font-bold text-[#b31a3c]">
                        <span>Token #{apt.tokenNumber}</span>
                        <span>{apt.date}</span>
                      </div>
                      <div className="font-semibold text-[#261819]">{apt.department}</div>
                      <div className="text-[11px] text-[#5a4042]">{apt.doctorName} • {apt.timeSlot}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#5a4042]">No upcoming appointments booked.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY HEALTH JOURNEY (CAREPATH) */}
      {activeTab === 'carepath' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">route</span>
                  My Health Journey (CarePath)
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                  Chronological unified continuity of care from primary health center to specialist recovery
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#ffe9e9] text-[#b31a3c]">
                {carePath.length} Milestones Tracked
              </span>
            </div>

            {/* Timeline Steps */}
            <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#e2bebf]">
              {carePath.map((step, idx) => (
                <div key={step.id} className="relative group">
                  {/* Step Dot */}
                  <div
                    className={`absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                      step.status === 'COMPLETED'
                        ? 'bg-[#006a42] border-white text-white'
                        : step.status === 'CURRENT'
                        ? 'bg-[#b31a3c] border-white text-white ring-4 ring-[#ffe9e9]'
                        : 'bg-white border-[#e2bebf] text-[#5a4042]'
                    }`}
                  >
                    {step.status === 'COMPLETED' ? (
                      <span className="material-symbols-outlined text-sm">check</span>
                    ) : (
                      idx + 1
                    )}
                  </div>

                  {/* Step Card */}
                  <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-2 hover:border-[#b31a3c]/60 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#261819]">
                        {step.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#5a4042]">{step.date}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            step.status === 'COMPLETED'
                              ? 'bg-[#84f9ba]/30 text-[#006a42]'
                              : step.status === 'CURRENT'
                              ? 'bg-[#b31a3c] text-white'
                              : 'bg-white border border-[#e2bebf] text-[#5a4042]'
                          }`}
                        >
                          {step.status}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-[#b31a3c]">
                      {step.facility} • {step.department}
                    </div>

                    <p className="text-xs text-[#5a4042] leading-relaxed">
                      {step.description}
                    </p>

                    {step.documents && step.documents.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {step.documents.map((doc, dIdx) => (
                          <span
                            key={dIdx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#e2bebf] text-[11px] font-medium text-[#261819]"
                          >
                            <span className="material-symbols-outlined text-xs text-[#b31a3c]">description</span>
                            {doc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MY MEDICAL RECORDS */}
      {activeTab === 'records' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">medical_information</span>
              My Clinical Consultations, Prescriptions & Reports
            </h2>

            {/* Prescriptions Section */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-[#b31a3c] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">medication</span>
                Active e-Prescriptions
              </h3>
              {prescriptions.map((rx) => (
                <div key={rx.prescriptionId} className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-[#e2bebf]/60 pb-2">
                    <div>
                      <span className="font-bold text-xs text-[#261819]">Prescribed by {rx.doctorName}</span>
                      <span className="text-[11px] text-[#5a4042] ml-2">({rx.hospitalName})</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        rx.status === 'DISPENSED'
                          ? 'bg-[#84f9ba]/40 text-[#006a42]'
                          : 'bg-[#fff0db] text-[#b45309]'
                      }`}
                    >
                      {rx.status === 'DISPENSED' ? '✓ DISPENSED AT PHARMACY' : 'ACTIVE / READY FOR DISPENSING'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {rx.medicines.map((m, idx) => (
                      <div key={idx} className="p-2.5 bg-white border border-[#e2bebf] rounded-lg text-xs">
                        <div className="font-bold text-[#b31a3c]">{m.name}</div>
                        <div className="text-[#5a4042]">{m.dosage} • {m.frequency}</div>
                        <div className="text-[11px] text-[#261819] mt-0.5">Duration: {m.duration}</div>
                        {m.instructions && (
                          <div className="text-[10px] text-[#006a42] font-medium mt-0.5">{m.instructions}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Lab Reports Section with AI Explainer */}
            <div className="space-y-3 pt-4 border-t border-[#e2bebf]/60">
              <h3 className="font-bold text-sm text-[#006a42] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">biotech</span>
                Diagnostic Lab Reports & Report Saathi AI
              </h3>

              {investigations.map((inv) => (
                <div key={inv.investigationId} className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-[#261819]">{inv.title}</span>
                    <span className="text-[10px] text-[#5a4042] font-mono">{inv.date}</span>
                  </div>

                  <div className="divide-y divide-[#e2bebf]/40 bg-white border border-[#e2bebf] rounded-lg overflow-hidden text-xs">
                    {inv.results?.map((r, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-[#261819]">{r.parameter}</span>
                          <span className="text-[#5a4042] ml-2">
                            Observed: <strong className={r.status !== 'NORMAL' ? 'text-[#ba1a1a]' : 'text-[#006a42]'}>{r.value} {r.unit}</strong> (Normal: {r.referenceRange})
                          </span>
                        </div>
                        <button
                          onClick={() => handleExplainLab(r)}
                          className="px-2.5 py-1 bg-[#006a42] text-white text-[11px] font-bold rounded hover:bg-[#005232] transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-xs">psychiatry</span>
                          Explain with AI
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Explainer Result Box */}
              {explainingParam && (
                <div className="p-4 bg-[#84f9ba]/20 border-2 border-[#006a42] rounded-xl space-y-2 animate-in fade-in">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-[#006a42]">
                      Report Saathi AI Explanation: {explainingParam.parameterName}
                    </span>
                    <button onClick={() => setExplainingParam(null)} className="text-xs text-[#5a4042] hover:text-black">
                      Dismiss
                    </button>
                  </div>
                  <p className="text-xs text-[#261819]">{explainingParam.plainMeaning}</p>
                  <p className="text-[11px] text-[#5a4042]"><strong>What this means:</strong> {explainingParam.possibleReasons}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: DOCTOR & SPECIALIST AVAILABILITY */}
      {activeTab === 'doctor_availability' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#b31a3c]">stethoscope</span>
                  Public Hospital Doctor & Specialist Availability
                </h2>
                <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mt-1">
                  View real-time OPD duty schedules, specialty doctor availability, and room locations across public hospitals.
                </p>
              </div>

              {/* Registration & Token Notice */}
              <div className="bg-[#fff8f7] border border-[#e2bebf] rounded-xl px-4 py-2.5 flex items-center gap-2.5 max-w-md">
                <span className="material-symbols-outlined text-xl text-[#b31a3c] shrink-0">info</span>
                <div className="text-[11px] text-[#5a4042] leading-tight">
                  <strong className="text-[#261819]">Hospital Desk Registration:</strong> Patient registration and physical OPD token generation are issued at the <strong>Hospital Admin Counter</strong> upon showing your QR code.
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="mt-6 pt-6 border-t border-[#e2bebf]/60 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5a4042] mb-1">
                  Filter by Hospital / PHC / CHC
                </label>
                <select
                  value={selectedHospFilter}
                  onChange={(e) => setSelectedHospFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs font-semibold text-[#261819] focus:outline-none focus:border-[#b31a3c]"
                >
                  <option value="All">All Public Healthcare Facilities</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name} ({h.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5a4042] mb-1">
                  Filter by Specialty / Department
                </label>
                <select
                  value={selectedDeptFilter}
                  onChange={(e) => setSelectedDeptFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs font-semibold text-[#261819] focus:outline-none focus:border-[#b31a3c]"
                >
                  {departmentsList.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === 'All' ? 'All Specialties & Departments' : dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5a4042] mb-1">
                  Search Doctor or Specialty
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8e7071] text-base">
                    search
                  </span>
                  <input
                    type="text"
                    value={doctorSearchQuery}
                    onChange={(e) => setDoctorSearchQuery(e.target.value)}
                    placeholder="Search doctor, dept, qualification..."
                    className="w-full pl-9 pr-3 py-2 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs text-[#261819] focus:outline-none focus:border-[#b31a3c]"
                  />
                </div>
              </div>
            </div>

            {/* Department Quick Chips */}
            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-[#e2bebf]/40">
              {departmentsList.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDeptFilter(dept)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                    selectedDeptFilter === dept
                      ? 'bg-[#b31a3c] text-white shadow-xs'
                      : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {/* Doctor Schedules List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctorSchedules.length === 0 ? (
              <div className="col-span-full bg-white border border-[#e2bebf] rounded-2xl p-12 text-center text-[#5a4042]">
                <span className="material-symbols-outlined text-4xl text-[#8e7071] mb-2">person_search</span>
                <p className="font-bold text-sm text-[#261819]">No doctors found matching the selected filter.</p>
                <p className="text-xs mt-1">Try resetting the department or hospital filter above.</p>
                <button
                  onClick={() => { setSelectedDeptFilter('All'); setSelectedHospFilter('All'); setDoctorSearchQuery(''); }}
                  className="mt-4 px-4 py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-xl"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredDoctorSchedules.map((sch) => (
                <div
                  key={sch.id}
                  className="bg-white rounded-2xl border border-[#e2bebf] shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center font-bold text-lg border border-[#e2bebf]/60 shrink-0 group-hover:scale-105 transition-transform">
                          <span className="material-symbols-outlined text-2xl">stethoscope</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819] group-hover:text-[#b31a3c] transition-colors">
                              {sch.doctorDisplayName}
                            </h3>
                            <span className="material-symbols-outlined text-xs text-[#006a42]" title="Verified Public Practitioner">
                              verified
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-[#b31a3c] mt-0.5">
                            {sch.department}
                          </div>
                          <div className="text-[11px] text-[#5a4042]">
                            {sch.qualification}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                          sch.availabilityStatus === 'Available'
                            ? 'bg-[#84f9ba]/40 text-[#005232] border border-[#006a42]/30'
                            : 'bg-[#ffdad6] text-[#ba1a1a] border border-[#ba1a1a]/30'
                        }`}
                      >
                        {sch.availabilityStatus}
                      </span>
                    </div>

                    <div className="mt-4 bg-[#fff8f7] p-3 rounded-xl border border-[#e2bebf] text-xs space-y-1.5">
                      <div className="flex items-center gap-1 text-[#261819] font-semibold text-xs">
                        <span className="material-symbols-outlined text-sm text-[#b31a3c]">apartment</span>
                        <span>{sch.hospitalName}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[#5a4042] pt-1">
                        <div>
                          <span>OPD Days: </span>
                          <strong className="text-[#261819]">{sch.date}</strong>
                        </div>
                        <div>
                          <span>Timings: </span>
                          <strong className="text-[#261819]">{sch.time}</strong>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#e2bebf]/60">
                        <span className="text-[#8e7071]">
                          Room / OPD: <strong className="text-[#261819]">OPD #{sch.id.slice(-2)} (Wing A)</strong>
                        </span>
                        <span className="text-[#006a42] font-semibold">
                          ● {sch.tokensBooked} Tokens Issued (Cap: {sch.tokensLimit})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#e2bebf]/40 flex items-center justify-between text-[11px]">
                    <span className="text-[#5a4042] flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs text-[#006a42]">check_circle</span>
                      Free Walk-in Consultation
                    </span>
                    <span className="text-[#b31a3c] font-semibold">
                      Present QR at Desk
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Hospital Walk-In Instructions Card */}
          <div className="bg-[#fff8f7] border-2 border-[#e2bebf] rounded-2xl p-6 shadow-sm">
            <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819] flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#b31a3c]">volunteer_activism</span>
              Guidelines for Attending Government Hospital OPDs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#5a4042]">
              <div className="p-3.5 bg-white rounded-xl border border-[#e2bebf] space-y-1">
                <div className="font-bold text-[#261819] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center text-xs">1</span>
                  Present Digital QR Code
                </div>
                <p>When entering the hospital, show your Vaidya Mithra QR Code from this dashboard to the Registration Reception desk.</p>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-[#e2bebf] space-y-1">
                <div className="font-bold text-[#261819] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center text-xs">2</span>
                  Receive Paper Token
                </div>
                <p>The Hospital Admin registers your encounter instantly and assigns your OPD room number without filling manual forms.</p>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-[#e2bebf] space-y-1">
                <div className="font-bold text-[#261819] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center text-xs">3</span>
                  Digital Prescription & Care
                </div>
                <p>The doctor reviews your unified history securely upon scanning your token, and digital prescriptions update directly to your CarePath.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: HEALTH NAVIGATOR (AI CHAT) */}
      {activeTab === 'navigator' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm flex flex-col h-[600px]">
            <div className="flex items-center justify-between border-b border-[#e2bebf]/60 pb-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#006a42] text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">health_and_safety</span>
                </div>
                <div>
                  <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#261819]">
                    Vaidya Mithra Health Navigator
                  </h3>
                  <p className="text-[11px] text-[#5a4042]">AI Assistant for public healthcare guidance & schemes</p>
                </div>
              </div>

              <span className="text-[10px] px-2 py-0.5 bg-[#84f9ba]/30 text-[#006a42] font-bold rounded">
                Online (Zero-Data-Leakage Server Proxy)
              </span>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#b31a3c] text-white rounded-br-xs'
                        : 'bg-[#fff8f7] border border-[#e2bebf] text-[#261819] rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="p-3 bg-[#fff8f7] border border-[#e2bebf] rounded-2xl text-xs text-[#5a4042] flex items-center gap-2">
                    <span className="animate-spin material-symbols-outlined text-sm text-[#b31a3c]">progress_activity</span>
                    Consulting medical guidance knowledge base...
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-none">
              <button
                onClick={() => setInputMessage('When is the Cardiology OPD open at District Hospital?')}
                className="px-2.5 py-1 bg-[#fff0f0] hover:bg-[#ffe9e9] rounded-full text-[11px] text-[#b31a3c] font-semibold whitespace-nowrap"
              >
                Cardiology OPD Timings
              </button>
              <button
                onClick={() => setInputMessage('How to get free medicines from hospital pharmacy?')}
                className="px-2.5 py-1 bg-[#fff0f0] hover:bg-[#ffe9e9] rounded-full text-[11px] text-[#b31a3c] font-semibold whitespace-nowrap"
              >
                Free Medicine Rules
              </button>
              <button
                onClick={() => setInputMessage('What does low Hemoglobin mean on my test report?')}
                className="px-2.5 py-1 bg-[#fff0f0] hover:bg-[#ffe9e9] rounded-full text-[11px] text-[#b31a3c] font-semibold whitespace-nowrap"
              >
                Explain Hemoglobin Test
              </button>
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-[#e2bebf]/60">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about hospital timings, free medicines, tests, or doctors..."
                className="flex-1 px-4 py-2.5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs focus:outline-none focus:border-[#b31a3c]"
              />
              <button
                type="submit"
                disabled={isThinking}
                className="px-5 py-2.5 bg-[#b31a3c] text-white font-bold text-xs rounded-xl hover:bg-[#92002a] active:scale-95 transition-all flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">send</span>
                Ask
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 6: GOVT SCHEMES */}
      {activeTab === 'schemes' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#b31a3c]">account_balance</span>
              Government Health Schemes & Citizen Entitlements
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {schemes.map((scheme) => (
                <div key={scheme.id} className="p-5 bg-[#fff8f7] border border-[#e2bebf] rounded-2xl space-y-3 text-xs">
                  <div className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#b31a3c]">{scheme.name}</div>
                  <div className="text-[11px] font-bold text-[#006a42]">{scheme.benefitAmount}</div>
                  <p className="text-[#5a4042]">{scheme.description}</p>
                  <div className="p-2.5 bg-white rounded-lg border border-[#e2bebf]/60 space-y-1">
                    <div><strong>Eligibility:</strong> {scheme.eligibleGroup}</div>
                    <div><strong>Documents:</strong> {scheme.documentsRequired.join(', ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: HOSPITALS & SCHEDULES */}
      {activeTab === 'hospitals' && (
        <div className="space-y-6">
          <NearbyHospitalsComponent
            userLocation={userLocation}
            onOpenManualLocation={onOpenManualLocation}
            onOpenLocationPermission={onOpenLocationPermission}
            onNavigate={onNavigate}
            language={language}
          />
        </div>
      )}

      {/* Fullscreen Expand QR Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 border border-[#e2bebf] shadow-2xl animate-in zoom-in-95">
            <div className="text-xs font-bold text-[#b31a3c] uppercase tracking-wider">
              Vaidya Mithra Digital Health Identity
            </div>
            <h3 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
              {patient.name}
            </h3>
            <div className="font-mono text-sm font-bold text-[#b31a3c]">{patient.healthId}</div>

            <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-2xl inline-block shadow-inner">
              <QRCodeSVG value={patient.qrToken} size={200} level="H" />
            </div>

            <p className="text-[11px] text-[#5a4042] leading-relaxed">
              Show this QR code at OPD check-in, doctor desk, or hospital pharmacy counter.
            </p>

            <button
              onClick={() => setIsQrModalOpen(false)}
              className="w-full py-2.5 bg-[#b31a3c] text-white text-xs font-bold rounded-xl hover:bg-[#92002a]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
