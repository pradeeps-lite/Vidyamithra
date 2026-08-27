import React from 'react';

interface MobileNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentView, onNavigate }) => {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-2 md:hidden bg-[#fff8f7] border-t border-[#e2bebf]/60 shadow-lg pb-safe">
      <button
        onClick={() => onNavigate('dashboard')}
        className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
          currentView === 'dashboard' || currentView === 'home'
            ? 'text-[#b31a3c] bg-[#ffdadb] font-bold'
            : 'text-[#5a4042] hover:bg-[#fff0f0]'
        }`}
      >
        <span className={`material-symbols-outlined text-xl ${currentView === 'dashboard' || currentView === 'home' ? 'fill' : ''}`}>dashboard</span>
        <span className="text-[10px] mt-0.5">Dashboard</span>
      </button>

      <button
        onClick={() => onNavigate('hospitals')}
        className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
          currentView === 'hospitals'
            ? 'text-[#b31a3c] bg-[#ffdadb] font-bold'
            : 'text-[#5a4042] hover:bg-[#fff0f0]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">local_hospital</span>
        <span className="text-[10px] mt-0.5">Hospitals</span>
      </button>

      <button
        onClick={() => onNavigate('specialists')}
        className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
          currentView === 'specialists'
            ? 'text-[#b31a3c] bg-[#ffdadb] font-bold'
            : 'text-[#5a4042] hover:bg-[#fff0f0]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">stethoscope</span>
        <span className="text-[10px] mt-0.5">Specialists</span>
      </button>

      <button
        onClick={() => onNavigate('report-saathi')}
        className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
          currentView === 'report-saathi'
            ? 'text-[#b31a3c] bg-[#ffdadb] font-bold'
            : 'text-[#5a4042] hover:bg-[#fff0f0]'
        }`}
      >
        <span className="material-symbols-outlined text-xl text-[#006a42]">psychiatry</span>
        <span className="text-[10px] mt-0.5">AI Saathi</span>
      </button>

      <button
        onClick={() => onNavigate('schemes')}
        className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
          currentView === 'schemes'
            ? 'text-[#b31a3c] bg-[#ffdadb] font-bold'
            : 'text-[#5a4042] hover:bg-[#fff0f0]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">account_balance</span>
        <span className="text-[10px] mt-0.5">Schemes</span>
      </button>
    </nav>
  );
};
