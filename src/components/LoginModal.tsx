import React, { useState } from 'react';
import { User, UserRole, LanguageCode } from '../types';
import { SEED_USERS, dataStore } from '../services/dataStore';
import { getTranslation } from '../services/localization';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  language: LanguageCode;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  language,
}) => {
  const [selectedRole, setSelectedRole] = useState<'DOCTOR' | 'PATIENT' | 'HOSPITAL_ADMIN'>('PATIENT');

  // Input states for selected role login
  const [emailInput, setEmailInput] = useState('sita.devi@citizen.health.in');
  const [passwordInput, setPasswordInput] = useState('••••••••');
  const [loginError, setLoginError] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  const roleCardDetails = {
    DOCTOR: {
      role: 'DOCTOR' as const,
      title: 'DOCTOR',
      icon: 'stethoscope',
      description: 'Consult patients and manage clinical care',
      email: 'doctor.arvind@vaidyamithra.gov.in',
      subtitle: 'Dr. Arvind Sharma (MD DM Cardiology)',
      color: '#b31a3c',
    },
    PATIENT: {
      role: 'PATIENT' as const,
      title: 'PATIENT',
      icon: 'person',
      description: 'Access your health services, doctor schedules and records',
      email: 'sita.devi@citizen.health.in',
      subtitle: 'Sita Devi (Health ID: VMH-DEMO-1024)',
      color: '#b31a3c',
    },
    HOSPITAL_ADMIN: {
      role: 'HOSPITAL_ADMIN' as const,
      title: 'HOSPITAL ADMIN',
      icon: 'local_hospital',
      description: 'Citizen registration, QR generation, pharmacy & triage',
      email: 'admin.suresh@district.hospital.in',
      subtitle: 'Suresh Reddy (Govt District Hospital)',
      color: '#b31a3c',
    },
  };

  const handleSelectRole = (role: 'DOCTOR' | 'PATIENT' | 'HOSPITAL_ADMIN') => {
    setSelectedRole(role);
    setEmailInput(roleCardDetails[role].email);
    setLoginError(null);
  };

  const handleRoleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = SEED_USERS.find((u) => u.role === selectedRole) || SEED_USERS[0];
    const logged = dataStore.loginAs(user);
    onLoginSuccess(logged);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#fff8f7] w-full max-w-2xl rounded-3xl border border-[#e2bebf] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-white border-b border-[#e2bebf]/60 p-6 relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#b31a3c] text-white flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined fill text-3xl">volunteer_activism</span>
            </div>
            <div>
              <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#b31a3c]">
                Vaidya Mithra
              </h2>
              <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                One Patient. One Unified Secure Health Journey.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-[#5a4042] hover:text-[#261819] hover:bg-[#fff0f0] p-2 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* PRD Question Prompt */}
          <div className="text-center">
            <h3 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
              Select Your Access Mode
            </h3>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mt-1">
              Choose your role to access your dedicated public healthcare interface.
            </p>
          </div>

          {/* Exactly 3 Primary Large Mode Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {(['DOCTOR', 'PATIENT', 'HOSPITAL_ADMIN'] as const).map((roleKey) => {
              const card = roleCardDetails[roleKey];
              const isSelected = selectedRole === roleKey;

              return (
                <div
                  key={roleKey}
                  onClick={() => handleSelectRole(roleKey)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between text-left relative group ${
                    isSelected
                      ? 'border-[#b31a3c] bg-white shadow-md scale-[1.02]'
                      : 'border-[#e2bebf] bg-white/70 hover:bg-white hover:border-[#b31a3c]/60'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#b31a3c] text-white flex items-center justify-center">
                      <span className="material-symbols-outlined text-xs">check</span>
                    </div>
                  )}

                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${
                        isSelected ? 'bg-[#b31a3c] text-white shadow-xs' : 'bg-[#ffe9e9] text-[#b31a3c]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-2xl">{card.icon}</span>
                    </div>

                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#261819] uppercase tracking-wide">
                      {card.title}
                    </div>

                    <p className="font-['Be_Vietnam_Pro'] text-[11px] text-[#5a4042] mt-1 leading-relaxed">
                      "{card.description}"
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#e2bebf]/60 text-[10px] text-[#5a4042] font-semibold">
                    {card.subtitle}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dynamic Login Form for the Selected Role */}
          <form onSubmit={handleRoleLogin} className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#e2bebf]/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#b31a3c] text-lg">
                  {roleCardDetails[selectedRole].icon}
                </span>
                <span className="font-['Plus_Jakarta_Sans'] font-bold text-xs text-[#261819]">
                  Authorized Login for {roleCardDetails[selectedRole].title} Mode
                </span>
              </div>
              <span className="text-[10px] font-mono bg-[#ffe9e9] text-[#b31a3c] font-semibold px-2 py-0.5 rounded">
                Demo Credentials Ready
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#5a4042] mb-1">
                  Registered Email / Official ID
                </label>
                <input
                  type="text"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#fff8f7] border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5a4042] mb-1">
                  Security Password / Passkey
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#fff8f7] border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#b31a3c] text-white font-bold text-xs rounded-xl hover:bg-[#92002a] active:scale-98 transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">login</span>
              Enter {roleCardDetails[selectedRole].title} Dashboard
            </button>
          </form>

          {/* Registration Notice & Policy */}
          <div className="p-3.5 bg-white rounded-xl border border-[#e2bebf] text-[11px] text-[#5a4042] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#261819]">
              <span className="material-symbols-outlined text-sm text-[#b31a3c]">how_to_reg</span>
              Patient Registration & Health ID Issuance Policy
            </div>
            <p>
              To maintain absolute verification accuracy, new patient registration and QR Health Card generation are performed exclusively by the <strong>Hospital Admin / Registration Counter</strong>. Patients can use their Health ID or scan their QR card at any affiliated government hospital.
            </p>
          </div>

          {/* Zero-Trust Notice */}
          <div className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf]/60 text-[11px] text-[#5a4042] flex items-start gap-2">
            <span className="material-symbols-outlined text-base text-[#b31a3c] shrink-0 mt-0.5">lock</span>
            <div>
              <strong>Zero-Trust Identity Pointer:</strong> The QR code embeds no plaintext personal or medical records. A QR scan alone never grants access without authenticated role authorization.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
