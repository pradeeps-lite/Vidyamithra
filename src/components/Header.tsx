import React from 'react';
import { User, LanguageCode, UserLocation } from '../types';
import { getTranslation } from '../services/localization';

interface HeaderProps {
  currentUser: User | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  seniorMode: boolean;
  onSeniorModeToggle: (val: boolean) => void;
  userLocation?: UserLocation | null;
  onOpenManualLocation?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  currentView,
  onNavigate,
  onOpenLogin,
  onLogout,
  language,
  onLanguageChange,
  seniorMode,
  onSeniorModeToggle,
  userLocation = null,
  onOpenManualLocation = () => {},
}) => {
  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  return (
    <header className="sticky top-0 z-50 bg-[#fff8f7] border-b border-[#e2bebf]/40 shadow-sm backdrop-blur-md">
      {/* Top Demo & Synthetic Data Banner */}
      <div className="bg-[#ffe9e9] border-b border-[#e2bebf]/60 px-4 py-1.5 text-xs text-[#5a4042] flex flex-wrap justify-between items-center max-w-[1280px] mx-auto gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#b31a3c] text-white tracking-wide">
            PUBLIC HEALTHCARE SERVICE
          </span>
          <span className="hidden sm:inline">
            Vaidya Mithra Unified Health System • Synthetic Sandbox Integration
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Location Quick Indicator */}
          {userLocation ? (
            <button
              onClick={onOpenManualLocation}
              className="flex items-center gap-1 px-2.5 py-0.5 bg-white border border-[#e2bebf] hover:border-[#b31a3c] rounded-full text-[11px] font-semibold text-[#261819] transition-colors"
              title="Change your public health service area"
            >
              <span className="material-symbols-outlined text-[13px] text-[#b31a3c]">pin_drop</span>
              <span>{userLocation.city}</span>
              <span className="text-[10px] text-[#006a42] font-bold">{userLocation.isGPS ? 'GPS ✓' : '✎'}</span>
            </button>
          ) : (
            <button
              onClick={onOpenManualLocation}
              className="flex items-center gap-1 px-2.5 py-0.5 bg-white border border-[#e2bebf] hover:bg-[#fff0f0] rounded-full text-[11px] font-semibold text-[#b31a3c] transition-colors"
            >
              <span className="material-symbols-outlined text-[13px]">add_location_alt</span>
              <span>Set Location</span>
            </button>
          )}

          {/* Senior Mode Toggle */}
          <button
            onClick={() => onSeniorModeToggle(!seniorMode)}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium transition-all ${
              seniorMode
                ? 'bg-[#006a42] text-white shadow-xs'
                : 'bg-white border border-[#e2bebf] text-[#261819] hover:bg-[#fff0f0]'
            }`}
            title="Toggle Senior Mode with larger font sizes and high contrast"
          >
            <span className="material-symbols-outlined text-[14px]">visibility</span>
            <span>{t('seniorMode')} {seniorMode ? '✓' : ''}</span>
          </button>

          {/* Language Switcher */}
          <div className="flex items-center bg-white border border-[#e2bebf] rounded-full p-0.5 text-[11px]">
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors ${
                language === 'en' ? 'bg-[#b31a3c] text-white' : 'text-[#5a4042] hover:text-[#b31a3c]'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => onLanguageChange('hi')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors ${
                language === 'hi' ? 'bg-[#b31a3c] text-white' : 'text-[#5a4042] hover:text-[#b31a3c]'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => onLanguageChange('te')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors ${
                language === 'te' ? 'bg-[#b31a3c] text-white' : 'text-[#5a4042] hover:text-[#b31a3c]'
              }`}
            >
              తెలుగు
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="flex justify-between items-center w-full px-5 py-3 max-w-[1280px] mx-auto">
        {/* Brand Logo & Tagline */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 text-left group transition-transform focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-[#b31a3c] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined fill text-2xl">volunteer_activism</span>
          </div>
          <div>
            <div className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#b31a3c] tracking-tight leading-none">
              Vaidya Mithra
            </div>
            <div className="font-['Be_Vietnam_Pro'] text-[11px] font-medium text-[#5a4042]">
              {currentUser?.role === 'DOCTOR'
                ? 'Doctor Clinical Console'
                : currentUser?.role === 'HOSPITAL_ADMIN'
                ? 'Hospital & Pharmacy Operations'
                : 'Citizen Health Portal'}
            </div>
          </div>
        </button>

        {/* Dynamic Role Navigation Links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`font-['Be_Vietnam_Pro'] text-sm font-semibold transition-all px-2 py-1 rounded ${
              currentView === 'dashboard'
                ? 'text-[#b31a3c] border-b-2 border-[#b31a3c]'
                : 'text-[#5a4042] hover:text-[#b31a3c] hover:bg-[#fff0f0]'
            }`}
          >
            {currentUser?.role === 'DOCTOR'
              ? 'Doctor Console'
              : currentUser?.role === 'HOSPITAL_ADMIN'
              ? 'Hospital Admin'
              : 'Patient Dashboard'}
          </button>

          {/* Additional Public/Patient Links */}
          <button
            onClick={() => onNavigate('hospitals')}
            className={`font-['Be_Vietnam_Pro'] text-sm font-semibold transition-all px-2 py-1 rounded ${
              currentView === 'hospitals'
                ? 'text-[#b31a3c] border-b-2 border-[#b31a3c]'
                : 'text-[#5a4042] hover:text-[#b31a3c] hover:bg-[#fff0f0]'
            }`}
          >
            Hospitals & Timings
          </button>

          <button
            onClick={() => onNavigate('specialists')}
            className={`font-['Be_Vietnam_Pro'] text-sm font-semibold transition-all px-2 py-1 rounded ${
              currentView === 'specialists'
                ? 'text-[#b31a3c] border-b-2 border-[#b31a3c]'
                : 'text-[#5a4042] hover:text-[#b31a3c] hover:bg-[#fff0f0]'
            }`}
          >
            Specialists
          </button>

          <button
            onClick={() => onNavigate('schemes')}
            className={`font-['Be_Vietnam_Pro'] text-sm font-semibold transition-all px-2 py-1 rounded ${
              currentView === 'schemes'
                ? 'text-[#b31a3c] border-b-2 border-[#b31a3c]'
                : 'text-[#5a4042] hover:text-[#b31a3c] hover:bg-[#fff0f0]'
            }`}
          >
            Govt Schemes
          </button>

          <button
            onClick={() => onNavigate('report-saathi')}
            className={`font-['Be_Vietnam_Pro'] text-sm font-semibold transition-all px-2 py-1 rounded flex items-center gap-1 ${
              currentView === 'report-saathi'
                ? 'text-[#b31a3c] border-b-2 border-[#b31a3c]'
                : 'text-[#5a4042] hover:text-[#b31a3c] hover:bg-[#fff0f0]'
            }`}
          >
            <span className="material-symbols-outlined text-sm text-[#006a42]">psychiatry</span>
            Report Saathi AI
          </button>
        </nav>

        {/* Action Controls & Role Badge */}
        <div className="flex items-center gap-3">
          {/* Switch Role Button */}
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-2 bg-[#fff0f0] hover:bg-[#ffe9e9] border border-[#e2bebf] text-[#261819] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors shadow-xs"
            title="Switch Access Mode: Doctor, Patient, or Hospital Admin"
          >
            <div className="w-6 h-6 rounded-full bg-[#b31a3c] text-white flex items-center justify-center text-[10px] font-bold">
              {currentUser?.role === 'DOCTOR'
                ? 'Dr'
                : currentUser?.role === 'HOSPITAL_ADMIN'
                ? 'Ad'
                : 'Pt'}
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-bold text-xs text-[#b31a3c] leading-tight flex items-center gap-1">
                {currentUser?.name || 'Sita Devi'}
                <span className="material-symbols-outlined text-[12px]">swap_vert</span>
              </div>
              <div className="text-[10px] text-[#5a4042]">
                Mode: {currentUser?.role || 'PATIENT'}
              </div>
            </div>
          </button>

          {currentUser && (
            <button
              onClick={onLogout}
              className="text-xs text-[#5a4042] hover:text-[#ba1a1a] p-1.5 rounded-lg hover:bg-[#fff0f0] transition-colors"
              title="Sign Out"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
