import React, { useState } from 'react';
import { User, PatientProfile, Encounter, Prescription, Investigation } from '../types';
import { dataStore, SEED_PATIENTS } from '../services/dataStore';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onScanResolved: (data: {
    patient: PatientProfile;
    encounters?: Encounter[];
    prescriptions?: Prescription[];
    investigations?: Investigation[];
  }) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onScanResolved,
}) => {
  const [manualToken, setManualToken] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  if (!isOpen) return null;

  const handleResolve = (tokenToTest: string) => {
    setErrorMsg(null);
    setIsScanning(true);

    setTimeout(() => {
      setIsScanning(false);
      const res = dataStore.resolveQR(tokenToTest);
      if (!res.success || !res.patient) {
        setErrorMsg(res.error || 'Invalid or revoked QR code token.');
        return;
      }

      onScanResolved({
        patient: res.patient,
        encounters: res.encounters,
        prescriptions: res.prescriptions,
        investigations: res.investigations,
      });
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#fff8f7] w-full max-w-md rounded-2xl border border-[#e2bebf] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#ffffff] border-b border-[#e2bebf]/60 p-5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#b31a3c] text-2xl">qr_code_scanner</span>
            <div>
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
                Scan Vaidya Mithra QR
              </h3>
              <p className="text-[11px] text-[#5a4042]">
                Zero-Trust Token Resolution Engine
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

        <div className="p-6 space-y-4">
          {/* Scanner Viewfinder Box */}
          <div className="relative w-full aspect-video bg-[#261819] rounded-xl overflow-hidden flex flex-col items-center justify-center border-2 border-[#b31a3c]">
            {/* Animated Scanning Line */}
            <div className="w-48 h-48 border-2 border-[#84f9ba] rounded-lg relative flex items-center justify-center">
              <div className="absolute inset-0 border-t-4 border-b-4 border-[#84f9ba] animate-pulse opacity-80" />
              <div className="w-full h-0.5 bg-[#84f9ba] shadow-[0_0_8px_#84f9ba] animate-bounce" />
              <span className="material-symbols-outlined text-white/40 text-6xl absolute">qr_code</span>
            </div>
            <div className="absolute bottom-2 text-[10px] text-white/80 font-mono">
              {isScanning ? 'Validating Token Server-Side...' : 'Position QR card within frame'}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-[#ffdad6] border border-[#ba1a1a] rounded-xl text-xs font-semibold text-[#93000a] flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">error</span>
              {errorMsg}
            </div>
          )}

          {/* Quick Demo QR Scan Buttons for seeded patients */}
          <div>
            <div className="text-[11px] font-bold text-[#5a4042] uppercase tracking-wider mb-2">
              1-Click Instant Demo Scans:
            </div>
            <div className="space-y-2">
              {SEED_PATIENTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleResolve(p.qrToken)}
                  className="w-full p-2.5 bg-white hover:bg-[#fff0f0] border border-[#e2bebf] rounded-xl text-left text-xs transition-all flex items-center justify-between group hover:border-[#b31a3c]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center font-bold text-xs">
                      {p.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-[#261819] group-hover:text-[#b31a3c]">
                        {p.name}
                      </div>
                      <div className="text-[10px] font-mono text-[#5a4042]">
                        {p.healthId} • {p.bloodGroup}
                      </div>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-sm text-[#b31a3c] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Manual Token Input */}
          <div className="border-t border-[#e2bebf]/60 pt-3">
            <div className="text-[11px] font-bold text-[#5a4042] mb-1.5">
              Or Test Raw Opaque Token:
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="e.g. vmtk_sita_890aef92cd44"
                className="flex-grow px-3 py-2 text-xs bg-white border border-[#e2bebf] rounded-lg focus:outline-none focus:border-[#b31a3c]"
              />
              <button
                onClick={() => handleResolve(manualToken)}
                disabled={!manualToken.trim() || isScanning}
                className="px-4 py-2 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a] disabled:opacity-50 transition-colors"
              >
                Resolve
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
