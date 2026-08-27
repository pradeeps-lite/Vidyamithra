import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { PatientProfile, AuditLog } from '../types';
import { dataStore } from '../services/dataStore';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: PatientProfile | null;
  onPatientUpdated: (updated: PatientProfile) => void;
}

export const QRModal: React.FC<QRModalProps> = ({
  isOpen,
  onClose,
  patient,
  onPatientUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'QR' | 'AUDIT' | 'MANAGE'>('QR');
  const [revokeReason, setRevokeReason] = useState('');
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  if (!patient) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-sm rounded-2xl border border-[#e2bebf] shadow-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">person_off</span>
          </div>
          <h3 className="font-bold text-sm text-[#261819]">No Patient Profile Selected</h3>
          <p className="text-xs text-[#5a4042]">
            Patient registration and official QR Health Card issuance are performed by the Hospital Admin Counter.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-xl hover:bg-[#92002a]"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const logs: AuditLog[] = dataStore.getPatientAuditLogs(patient.id);

  const handleRevoke = () => {
    if (!revokeReason.trim()) {
      setActionMessage({ text: 'Please specify a reason for revocation (e.g. lost printed card).', type: 'error' });
      return;
    }
    const success = dataStore.revokePatientQR(patient.id, revokeReason);
    if (success) {
      const updated = dataStore.getPatientById(patient.id);
      if (updated) onPatientUpdated(updated);
      setActionMessage({ text: 'QR successfully revoked! Subsequent scans with old token will fail safely.', type: 'success' });
      setRevokeReason('');
    }
  };

  const handleRegenerate = () => {
    const updated = dataStore.regeneratePatientQR(patient.id);
    if (updated) {
      onPatientUpdated(updated);
      setActionMessage({ text: 'New high-entropy QR identity issued and activated!', type: 'success' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#fff8f7] w-full max-w-lg rounded-2xl border border-[#e2bebf] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#ffffff] border-b border-[#e2bebf]/60 p-5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#b31a3c] text-2xl">qr_code_2</span>
            <div>
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
                My Vaidya Mithra Health QR
              </h3>
              <p className="text-[11px] text-[#5a4042]">
                One Patient. One Secure Health Journey.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5a4042] hover:text-[#261819] hover:bg-[#fff0f0] p-1.5 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#e2bebf]/60 bg-[#fff0f0] px-4 pt-2">
          <button
            onClick={() => { setActiveTab('QR'); setActionMessage(null); }}
            className={`px-4 py-2 text-xs font-bold font-['Be_Vietnam_Pro'] border-b-2 transition-all ${
              activeTab === 'QR'
                ? 'border-[#b31a3c] text-[#b31a3c] bg-white rounded-t-lg'
                : 'border-transparent text-[#5a4042] hover:text-[#261819]'
            }`}
          >
            Health ID Card
          </button>
          <button
            onClick={() => { setActiveTab('AUDIT'); setActionMessage(null); }}
            className={`px-4 py-2 text-xs font-bold font-['Be_Vietnam_Pro'] border-b-2 transition-all flex items-center gap-1 ${
              activeTab === 'AUDIT'
                ? 'border-[#b31a3c] text-[#b31a3c] bg-white rounded-t-lg'
                : 'border-transparent text-[#5a4042] hover:text-[#261819]'
            }`}
          >
            <span className="material-symbols-outlined text-sm">history</span>
            Access History ({logs.length})
          </button>
          <button
            onClick={() => { setActiveTab('MANAGE'); setActionMessage(null); }}
            className={`px-4 py-2 text-xs font-bold font-['Be_Vietnam_Pro'] border-b-2 transition-all flex items-center gap-1 ${
              activeTab === 'MANAGE'
                ? 'border-[#b31a3c] text-[#b31a3c] bg-white rounded-t-lg'
                : 'border-transparent text-[#5a4042] hover:text-[#261819]'
            }`}
          >
            <span className="material-symbols-outlined text-sm">security</span>
            Security Controls
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {actionMessage && (
            <div
              className={`mb-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                actionMessage.type === 'success'
                  ? 'bg-[#84f9ba]/30 border border-[#006a42] text-[#002111]'
                  : 'bg-[#ffdad6] border border-[#ba1a1a] text-[#93000a]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {actionMessage.type === 'success' ? 'check_circle' : 'error'}
              </span>
              {actionMessage.text}
            </div>
          )}

          {activeTab === 'QR' && (
            <div className="flex flex-col items-center">
              {/* Printable Physical Slip / Health Card */}
              <div
                id="printable-health-card"
                className="w-full bg-white border-2 border-[#b31a3c] rounded-2xl p-5 shadow-sm relative overflow-hidden"
              >
                {/* Decorative Pattern */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#ffdadb]/40 rounded-bl-full -z-10 pointer-events-none" />

                <div className="flex justify-between items-start border-b border-[#e2bebf]/60 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#b31a3c] text-white flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg fill">volunteer_activism</span>
                    </div>
                    <div>
                      <div className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#b31a3c] leading-none">
                        Vaidya Mithra
                      </div>
                      <div className="text-[9px] text-[#5a4042]">Digital Public Health Card</div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      patient.qrStatus === 'ACTIVE'
                        ? 'bg-[#84f9ba]/40 text-[#005232]'
                        : 'bg-[#ffdad6] text-[#ba1a1a]'
                    }`}
                  >
                    {patient.qrStatus === 'ACTIVE' ? '● ACTIVE TOKEN' : '✕ REVOKED'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  {/* Real Scannable QR Code */}
                  <div className="p-3 bg-white border border-[#e2bebf] rounded-xl shadow-xs shrink-0 flex flex-col items-center">
                    {patient.qrStatus === 'ACTIVE' ? (
                      <QRCodeSVG
                        value={patient.qrToken}
                        size={140}
                        level="H"
                        includeMargin={false}
                        fgColor="#261819"
                      />
                    ) : (
                      <div className="w-[140px] h-[140px] bg-[#fff0f0] rounded flex flex-col items-center justify-center text-center p-2 text-[#ba1a1a]">
                        <span className="material-symbols-outlined text-3xl mb-1">block</span>
                        <span className="text-[10px] font-bold">QR REVOKED</span>
                      </div>
                    )}
                    <span className="text-[9px] font-mono text-[#5a4042] mt-1.5">
                      {patient.qrToken.substring(0, 14)}...
                    </span>
                  </div>

                  {/* Citizen Metadata */}
                  <div className="flex-grow space-y-1.5 text-left w-full sm:w-auto">
                    <div>
                      <div className="text-[10px] font-medium text-[#5a4042]">PATIENT NAME</div>
                      <div className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819]">
                        {patient.name}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-medium text-[#5a4042]">HEALTH ID</div>
                      <div className="font-mono text-sm font-bold text-[#b31a3c] bg-[#fff0f0] px-2 py-0.5 rounded inline-block">
                        {patient.healthId}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-[#5a4042] text-[10px]">Age/Gender: </span>
                        <strong className="text-[#261819]">{patient.age}y / {patient.gender[0]}</strong>
                      </div>
                      <div>
                        <span className="text-[#5a4042] text-[10px]">Blood Group: </span>
                        <strong className="text-[#261819]">{patient.bloodGroup}</strong>
                      </div>
                    </div>

                    <div className="text-[10px] text-[#5a4042] truncate">
                      📍 {patient.city}, India
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#e2bebf]/60 mt-4 pt-2 flex justify-between items-center text-[9px] text-[#5a4042]">
                  <span>National Health Stack Compliant</span>
                  <span>Issued: {patient.createdAt.substring(0, 10)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 w-full mt-5">
                <button
                  onClick={handlePrint}
                  className="w-full py-2.5 bg-[#b31a3c] text-white font-['Be_Vietnam_Pro'] text-xs font-bold rounded-xl hover:bg-[#92002a] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span className="material-symbols-outlined text-base">print</span>
                  Print Card / Slip
                </button>
              </div>

              {/* Issuance Notice */}
              <div className="mt-4 p-3 bg-[#fff0f0] rounded-xl text-[11px] text-[#5a4042] text-center w-full space-y-1">
                <div>
                  🔒 <strong>Hospital-Issued Card:</strong> Digital Health Card & QR tokens are verified and issued exclusively by the Hospital Admin registration desk.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'AUDIT' && (
            <div className="space-y-3">
              <div className="text-xs text-[#5a4042] mb-2">
                Every access to your Health ID is recorded in the zero-trust audit trail.
              </div>
              {logs.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#5a4042]">No audit records found.</div>
              ) : (
                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {logs.map((log) => (
                    <div
                      key={log.logId}
                      className="p-3 bg-white rounded-xl border border-[#e2bebf] text-xs space-y-1"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-[#261819] flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm text-[#b31a3c]">
                            {log.action === 'QR_SCANNED' ? 'qr_code_scanner' : log.action === 'CONSULTATION_CREATED' ? 'stethoscope' : log.action === 'PRESCRIPTION_DISPENSED' ? 'medication' : 'verified_user'}
                          </span>
                          {log.userName} ({log.userRole.replace('_', ' ')})
                        </span>
                        <span className="text-[10px] text-[#5a4042]">{log.timestamp}</span>
                      </div>
                      <div className="text-[#5a4042]">{log.purpose}</div>
                      {log.details && (
                        <div className="text-[10px] text-[#006a42] bg-[#84f9ba]/20 px-2 py-0.5 rounded font-mono">
                          {log.details}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'MANAGE' && (
            <div className="space-y-4">
              <div className="p-4 bg-white border border-[#ba1a1a]/30 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-[#ba1a1a] font-bold text-xs">
                  <span className="material-symbols-outlined text-base">warning</span>
                  Revoke Active QR Code
                </div>
                <p className="text-[11px] text-[#5a4042]">
                  If you lost your printed card or suspect someone photographed your QR slip, revoke it immediately. All future scan attempts with the old token will be rejected.
                </p>
                <input
                  type="text"
                  placeholder="Reason for revocation (e.g. Lost slip at pharmacy)"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#fff8f7] border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#ba1a1a]"
                />
                <button
                  onClick={handleRevoke}
                  disabled={patient.qrStatus === 'REVOKED'}
                  className="w-full py-2 bg-[#ba1a1a] text-white font-['Be_Vietnam_Pro'] text-xs font-bold rounded-lg hover:bg-[#93000a] disabled:opacity-50 transition-colors"
                >
                  Confirm QR Revocation
                </button>
              </div>

              <div className="p-4 bg-[#fff8f7] border border-[#e2bebf] rounded-xl space-y-2 text-xs text-[#5a4042]">
                <div className="flex items-center gap-1.5 font-bold text-[#261819]">
                  <span className="material-symbols-outlined text-base text-[#b31a3c]">local_hospital</span>
                  Replacement QR Generation by Hospital Admin
                </div>
                <p>
                  To receive a new physical QR card or generate a new active QR token, visit the <strong>Hospital Admin / Registration Counter</strong> at any public hospital. The authorized administrator will verify your identity and generate a new token.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
