import React, { useState } from 'react';
import { PatientProfile, Encounter, Prescription, Investigation, User, LanguageCode } from '../types';
import { dataStore, SEED_USERS } from '../services/dataStore';
import { getTranslation } from '../services/localization';

interface HealthJourneyViewProps {
  patient?: PatientProfile | null;
  currentUser: User | null;
  onOpenQR: () => void;
  onOpenReportSaathi: (labParam?: { name: string; value: number | string; unit: string; range: string }) => void;
  language: LanguageCode;
}

export const HealthJourneyView: React.FC<HealthJourneyViewProps> = ({
  patient,
  currentUser,
  onOpenQR,
  onOpenReportSaathi,
  language,
}) => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ENCOUNTERS' | 'PRESCRIPTIONS' | 'LABS'>('ALL');
  const [selectedEncounter, setSelectedEncounter] = useState<Encounter | null>(null);
  const [dispenseSuccess, setDispenseSuccess] = useState<string | null>(null);
  const [showAddEncounterModal, setShowAddEncounterModal] = useState(false);

  // New Encounter form state for Doctors
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newComplaint, setNewComplaint] = useState('');
  const [newObservations, setNewObservations] = useState('BP: 130/80 mmHg, PR: 74 bpm. Normal heart sounds.');
  const [newMedName, setNewMedName] = useState('Tab. Amlodipine 5mg');
  const [newMedFreq, setNewMedFreq] = useState('1-0-0 (Morning after breakfast)');

  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  if (!patient) {
    return (
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-12 text-center">
        <div className="max-w-md mx-auto bg-white border border-[#e2bebf] rounded-3xl p-8 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-3xl">badge</span>
          </div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
            No Citizen Health Record Loaded
          </h2>
          <p className="text-xs text-[#5a4042] leading-relaxed">
            Patient registration and official QR Health Card issuance are performed by the <strong>Hospital Admin Counter</strong>. Once registered or when a Doctor scans a QR card, the unified chronological Health Journey will appear here.
          </p>
        </div>
      </div>
    );
  }

  const encounters: Encounter[] = dataStore.getEncountersForPatient(patient.id);
  const prescriptions: Prescription[] = dataStore.getPrescriptionsForPatient(patient.id);
  const investigations: Investigation[] = dataStore.getInvestigationsForPatient(patient.id);

  const handleDispense = (prescriptionId: string) => {
    const pharmaUser = currentUser?.role === 'PHARMACIST' ? currentUser : SEED_USERS.find(u => u.role === 'PHARMACIST') || SEED_USERS[3];
    const success = dataStore.dispensePrescription(prescriptionId, pharmaUser);
    if (success) {
      setDispenseSuccess(`Prescription #${prescriptionId} successfully verified & dispensed by ${pharmaUser.name}!`);
      setTimeout(() => setDispenseSuccess(null), 4000);
    }
  };

  const handleCreateEncounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiagnosis.trim()) return;

    dataStore.createEncounter({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: currentUser?.id || 'user_doc_sharma',
      doctorName: currentUser?.name || 'Dr. Arvind Sharma',
      hospitalId: 'hosp_gdh_01',
      hospitalName: 'Government District Hospital',
      department: 'Cardiology OPD',
      chiefComplaint: newComplaint || 'Routine follow-up consultation',
      clinicalObservations: newObservations,
      assessment: newDiagnosis,
      followUpDate: 'In 30 days',
      medicines: [
        {
          name: newMedName,
          dosage: '5 mg',
          frequency: newMedFreq,
          duration: '30 Days',
          instructions: 'Take daily in morning after breakfast with water.',
        },
      ],
      investigationTitle: 'Serum Electrolytes & Lipid Profile',
    });

    setShowAddEncounterModal(false);
    setNewDiagnosis('');
    setNewComplaint('');
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 animate-in fade-in duration-150">
      {/* Top Patient Identity & Overview Banner */}
      <div className="bg-white rounded-2xl border border-[#e2bebf] p-6 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#ffe9e9] border border-[#e2bebf] text-[#b31a3c] flex items-center justify-center font-bold text-2xl shadow-xs">
            {patient.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">
                {patient.name}'s Health Journey
              </h1>
              <span className="bg-[#84f9ba]/40 text-[#005232] text-xs font-bold px-2.5 py-0.5 rounded-full">
                Active ID
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5a4042] mt-1">
              <span className="font-mono font-bold text-[#b31a3c] bg-[#fff0f0] px-2 py-0.5 rounded">
                {patient.healthId}
              </span>
              <span>•</span>
              <span>{patient.age} yrs / {patient.gender}</span>
              <span>•</span>
              <span>Blood Group: <strong className="text-[#261819]">{patient.bloodGroup}</strong></span>
              <span>•</span>
              <span>📍 {patient.city}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={onOpenQR}
            className="flex-1 md:flex-none px-4 py-2.5 bg-[#b31a3c] text-white text-xs font-bold font-['Be_Vietnam_Pro'] rounded-xl hover:bg-[#92002a] active:scale-95 transition-all shadow-xs flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">qr_code_2</span>
            Show Health QR Card
          </button>

          {/* Doctor Add Encounter Action */}
          <button
            onClick={() => setShowAddEncounterModal(true)}
            className="px-4 py-2.5 bg-[#fff0f0] border border-[#b31a3c] text-[#b31a3c] text-xs font-bold font-['Be_Vietnam_Pro'] rounded-xl hover:bg-[#ffe9e9] transition-colors flex items-center gap-1.5"
            title="Add Clinical Encounter (Doctor Action)"
          >
            <span className="material-symbols-outlined text-base">post_add</span>
            + New Clinical Note
          </button>
        </div>
      </div>

      {dispenseSuccess && (
        <div className="p-4 bg-[#84f9ba]/30 border border-[#006a42] rounded-xl text-[#002111] text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-base text-[#006a42]">check_circle</span>
          {dispenseSuccess}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e2bebf]/60 pb-3">
        <button
          onClick={() => setActiveFilter('ALL')}
          className={`px-4 py-1.5 rounded-full font-['Be_Vietnam_Pro'] text-xs font-bold transition-all ${
            activeFilter === 'ALL'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          All Timeline Records ({encounters.length + investigations.length})
        </button>
        <button
          onClick={() => setActiveFilter('ENCOUNTERS')}
          className={`px-4 py-1.5 rounded-full font-['Be_Vietnam_Pro'] text-xs font-bold transition-all ${
            activeFilter === 'ENCOUNTERS'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          Doctor Encounters ({encounters.length})
        </button>
        <button
          onClick={() => setActiveFilter('PRESCRIPTIONS')}
          className={`px-4 py-1.5 rounded-full font-['Be_Vietnam_Pro'] text-xs font-bold transition-all ${
            activeFilter === 'PRESCRIPTIONS'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          Prescriptions & Medicines ({prescriptions.length})
        </button>
        <button
          onClick={() => setActiveFilter('LABS')}
          className={`px-4 py-1.5 rounded-full font-['Be_Vietnam_Pro'] text-xs font-bold transition-all ${
            activeFilter === 'LABS'
              ? 'bg-[#b31a3c] text-white shadow-xs'
              : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
          }`}
        >
          Lab Investigations & AI ({investigations.length})
        </button>
      </div>

      {/* Main Longitudinal Timeline Stream */}
      {encounters.length === 0 && investigations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e2bebf] p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#fff0f0] text-[#b31a3c] flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-3xl">history_edu</span>
          </div>
          <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819]">
            No Health Journey Milestones Recorded Yet
          </h3>
          <p className="text-xs text-[#5a4042] max-w-md mx-auto mt-1 leading-relaxed">
            When you visit an empanelled government hospital or diagnostic lab, your verified OP consultation notes, prescriptions, and lab reports will appear chronologically here.
          </p>
        </div>
      ) : (
        <div className="space-y-6 relative before:absolute before:inset-0 before:left-6 md:before:left-8 before:w-0.5 before:bg-[#e2bebf] before:-z-0">
        {/* Encounters */}
        {(activeFilter === 'ALL' || activeFilter === 'ENCOUNTERS' || activeFilter === 'PRESCRIPTIONS') &&
          encounters.map((enc, idx) => (
            <div key={enc.encounterId} className="relative pl-14 md:pl-18">
              {/* Timeline Node Icon */}
              <div className="absolute left-2.5 md:left-4.5 top-0 w-8 h-8 rounded-full bg-[#b31a3c] text-white flex items-center justify-center shadow-md z-10">
                <span className="material-symbols-outlined text-base fill">stethoscope</span>
              </div>

              {/* Encounter Card */}
              <div className="bg-white rounded-2xl border border-[#e2bebf] p-6 shadow-xs hover:shadow-md transition-all space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-[#e2bebf]/60 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#ffe9e9] text-[#b31a3c] font-bold text-[10px] rounded uppercase">
                        {enc.department} Consultation
                      </span>
                      <span className="text-xs text-[#5a4042]">
                        📅 {enc.createdAt.substring(0, 10)}
                      </span>
                    </div>
                    <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819] mt-1">
                      {enc.doctorName}
                    </h3>
                    <div className="text-xs text-[#5a4042]">
                      🏥 {enc.hospitalName} • {enc.department}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedEncounter(enc)}
                      className="px-3 py-1.5 bg-[#fff0f0] border border-[#e2bebf] text-[#b31a3c] text-xs font-bold rounded-lg hover:bg-[#ffe9e9] transition-colors"
                    >
                      View OP Slip Details
                    </button>
                  </div>
                </div>

                {/* Clinical Assessment */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                    <div className="text-[10px] font-bold text-[#8e7071] uppercase">Clinical Assessment</div>
                    <div className="font-bold text-sm text-[#261819] mt-0.5">{enc.assessment}</div>
                    <div className="text-[#5a4042] text-[11px] mt-1">Complaint: {enc.chiefComplaint}</div>
                  </div>

                  <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                    <div className="text-[10px] font-bold text-[#8e7071] uppercase">Observations & Vitals</div>
                    <div className="text-[#261819] text-[11px] mt-0.5 leading-relaxed">
                      {enc.clinicalObservations}
                    </div>
                  </div>

                  <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                    <div className="text-[10px] font-bold text-[#8e7071] uppercase">Follow-up Schedule</div>
                    <div className="text-[#006a42] font-semibold text-xs mt-0.5">
                      📅 {enc.followUpDate}
                    </div>
                    <div className="text-[#5a4042] text-[10px] mt-1">
                      Encounter ID: {enc.encounterId}
                    </div>
                  </div>
                </div>

                {/* Linked Prescriptions */}
                {prescriptions.filter((p) => p.encounterId === enc.encounterId).length > 0 && (
                  <div className="border-t border-[#e2bebf]/40 pt-3">
                    <div className="flex justify-between items-center mb-2">
                      <div className="font-['Plus_Jakarta_Sans'] font-bold text-xs text-[#261819] uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-[#b31a3c]">medication</span>
                        Prescribed Medicines
                      </div>
                    </div>

                    <div className="space-y-2">
                      {prescriptions
                        .filter((p) => p.encounterId === enc.encounterId)
                        .flatMap((p) => p.medicines)
                        .map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs"
                          >
                            <div>
                              <div className="font-bold text-sm text-[#261819]">
                                {m.name}
                              </div>
                              <div className="text-[11px] text-[#5a4042] mt-0.5">
                                Dosage: <strong className="text-[#b31a3c]">{m.dosage}</strong> • Frequency: <strong>{m.frequency}</strong> • Duration: {m.duration}
                              </div>
                              {m.instructions && (
                                <div className="text-[10px] text-[#8e7071] italic mt-0.5">
                                  Instructions: {m.instructions}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center">
                              <span className="px-2.5 py-1 bg-[#84f9ba]/30 text-[#005232] rounded-md font-bold text-[10px] flex items-center gap-1">
                                <span className="material-symbols-outlined text-xs">verified</span>
                                Verified Public Rx
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

        {/* LAB INVESTIGATIONS NODE */}
        {(activeFilter === 'ALL' || activeFilter === 'LABS') &&
          investigations.map((inv) => (
            <div key={inv.investigationId} className="relative pl-14 md:pl-18">
              <div className="absolute left-2.5 md:left-4.5 top-0 w-8 h-8 rounded-full bg-[#006a42] text-white flex items-center justify-center shadow-md z-10">
                <span className="material-symbols-outlined text-base">science</span>
              </div>

              <div className="bg-white rounded-2xl border-2 border-[#006a42]/30 p-6 shadow-xs hover:shadow-md transition-all space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-[#e2bebf]/60 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#84f9ba]/40 text-[#005232] font-bold text-[10px] rounded uppercase">
                        Verified Diagnostic Lab Report
                      </span>
                      <span className="text-xs text-[#5a4042]">
                        📅 {inv.date.substring(0, 10)}
                      </span>
                    </div>
                    <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819] mt-1">
                      {inv.title} ({inv.category})
                    </h3>
                  </div>

                  <button
                    onClick={() =>
                      onOpenReportSaathi({
                        name: 'Hemoglobin',
                        value: 10.2,
                        unit: 'g/dL',
                        range: '13.5 - 17.5 g/dL',
                      })
                    }
                    className="px-3.5 py-2 bg-[#006a42] text-white text-xs font-bold font-['Be_Vietnam_Pro'] rounded-xl hover:bg-[#005232] transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span className="material-symbols-outlined text-base">psychiatry</span>
                    Explain with Report Saathi AI
                  </button>
                </div>

                {/* Results Table */}
                {inv.results && inv.results.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#fff8f7] border-b border-[#e2bebf] text-[#5a4042] text-[11px]">
                          <th className="p-2.5 font-bold">Investigation Parameter</th>
                          <th className="p-2.5 font-bold">Observed Value</th>
                          <th className="p-2.5 font-bold">Reference Range</th>
                          <th className="p-2.5 font-bold">Status</th>
                          <th className="p-2.5 font-bold text-right">AI Explanation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e2bebf]/40">
                        {inv.results.map((r, i) => (
                          <tr key={i} className="hover:bg-[#fff0f0]/50 transition-colors">
                            <td className="p-2.5 font-semibold text-[#261819]">{r.parameter}</td>
                            <td className="p-2.5 font-mono font-bold text-[#261819]">
                              {r.value} {r.unit}
                            </td>
                            <td className="p-2.5 text-[#5a4042] font-mono text-[11px]">{r.referenceRange}</td>
                            <td className="p-2.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  r.status === 'LOW' || r.status === 'HIGH'
                                    ? 'bg-[#ffdad6] text-[#ba1a1a]'
                                    : 'bg-[#84f9ba]/40 text-[#005232]'
                                }`}
                              >
                                {r.status === 'LOW' ? '▼ Low Range' : r.status === 'HIGH' ? '▲ High Range' : '● Normal'}
                              </span>
                            </td>
                            <td className="p-2.5 text-right">
                              <button
                                onClick={() =>
                                  onOpenReportSaathi({
                                    name: r.parameter,
                                    value: r.value,
                                    unit: r.unit,
                                    range: r.referenceRange,
                                  })
                                }
                                className="text-[#006a42] hover:text-[#002111] font-bold text-[11px] underline"
                              >
                                Explain
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Doctor Add Encounter Modal */}
      {showAddEncounterModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#e2bebf] shadow-2xl overflow-hidden p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-[#e2bebf] pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#b31a3c] text-2xl">post_add</span>
                <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
                  Add Outpatient Clinical Record
                </h3>
              </div>
              <button onClick={() => setShowAddEncounterModal(false)} className="text-[#5a4042]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateEncounter} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#261819] mb-1">Clinical Assessment / Diagnosis *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Essential Hypertension follow-up"
                  value={newDiagnosis}
                  onChange={(e) => setNewDiagnosis(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e2bebf] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-[#261819] mb-1">Chief Complaint & Symptoms</label>
                <input
                  type="text"
                  placeholder="e.g. Mild headache, generalized weakness"
                  value={newComplaint}
                  onChange={(e) => setNewComplaint(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e2bebf] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-[#261819] mb-1">Vitals & Clinical Observations</label>
                <input
                  type="text"
                  value={newObservations}
                  onChange={(e) => setNewObservations(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e2bebf] rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#261819] mb-1">Prescription Medicine</label>
                  <input
                    type="text"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e2bebf] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#261819] mb-1">Dosage Frequency</label>
                  <input
                    type="text"
                    value={newMedFreq}
                    onChange={(e) => setNewMedFreq(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e2bebf] rounded-lg text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#b31a3c] text-white font-bold rounded-xl hover:bg-[#92002a] text-sm mt-2"
              >
                Sign & Append to Health Journey
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Encounter Detail Modal */}
      {selectedEncounter && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#e2bebf] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#e2bebf] pb-3">
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
                Official OP Consultation Slip
              </h3>
              <button onClick={() => setSelectedEncounter(null)} className="text-[#5a4042]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="text-[11px] text-[#5a4042]">
                Encounter ID: <span className="font-mono">{selectedEncounter.encounterId}</span> • Date: {selectedEncounter.createdAt.substring(0, 10)}
              </div>
              <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                <div className="font-bold text-[#261819]">{selectedEncounter.hospitalName}</div>
                <div className="text-[#5a4042]">{selectedEncounter.department} — {selectedEncounter.doctorName}</div>
              </div>
              <div className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf]">
                <div className="font-bold text-[#b31a3c]">Assessment: {selectedEncounter.assessment}</div>
                <div className="text-[#5a4042] mt-1">{selectedEncounter.clinicalObservations}</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-[#b31a3c] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">print</span> Print OP Slip
              </button>
              <button
                onClick={() => setSelectedEncounter(null)}
                className="px-4 py-2.5 border border-[#e2bebf] text-[#5a4042] font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
