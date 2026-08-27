import React, { useState } from 'react';
import { PatientProfile, LanguageCode, UserLocation } from '../types';
import { getTranslation } from '../services/localization';
import { discoverServiceWithAI, AIServiceDiscoveryResult } from '../services/geminiService';

interface PatientHomeViewProps {
  patient: PatientProfile;
  onNavigate: (view: string) => void;
  onOpenQR: () => void;
  onOpenScanner: () => void;
  language: LanguageCode;
  userLocation?: UserLocation | null;
  onOpenManualLocation?: () => void;
  onOpenLocationPermission?: () => void;
}

export const PatientHomeView: React.FC<PatientHomeViewProps> = ({
  patient,
  onNavigate,
  onOpenQR,
  onOpenScanner,
  language,
  userLocation = null,
  onOpenManualLocation = () => {},
  onOpenLocationPermission = () => {},
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [aiResult, setAiResult] = useState<AIServiceDiscoveryResult | null>(null);
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  const handleSearch = async (queryText?: string) => {
    const q = queryText || searchQuery;
    if (!q.trim()) return;

    setIsSearchingAI(true);
    try {
      const res = await discoverServiceWithAI(q, language);
      setAiResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearchingAI(false);
    }
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-8 animate-in fade-in duration-150">
      {/* Home Location Banner */}
      {userLocation ? (
        <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">location_on</span>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8e7071]">CURRENT LOCATION</div>
              <div className="flex items-center gap-2">
                <span className="font-['Plus_Jakarta_Sans'] font-bold text-sm text-[#261819]">
                  {userLocation.area ? `${userLocation.area}, ` : ''}{userLocation.city}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#84f9ba]/30 text-[#006a42] border border-[#006a42]/30">
                  <span className="material-symbols-outlined text-xs">{userLocation.isGPS ? 'gps_fixed' : 'edit_location'}</span>
                  {userLocation.isGPS ? 'GPS ✓' : 'Manual ✎'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onOpenManualLocation}
            className="self-start sm:self-auto px-3 py-1.5 bg-[#fff8f7] border border-[#e2bebf] hover:bg-[#ffe9e9] text-[#b31a3c] font-bold text-xs rounded-xl transition-colors flex items-center gap-1 shadow-2xs"
          >
            <span className="material-symbols-outlined text-xs">edit_location_alt</span>
            Change Location
          </button>
        </div>
      ) : (
        <div className="bg-[#fff0f0] border border-[#b31a3c]/30 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">location_off</span>
            </div>
            <div>
              <div className="font-bold text-xs text-[#261819] flex items-center gap-1">
                <span className="text-[#b31a3c]">📍</span> Location not enabled
              </div>
              <p className="text-[11px] text-[#5a4042]">
                Enable location to find nearby government hospitals, PHCs, and healthcare services.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onOpenLocationPermission}
              className="flex-1 sm:flex-none px-3.5 py-1.5 bg-[#b31a3c] hover:bg-[#92002a] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1 shadow-2xs"
            >
              <span className="material-symbols-outlined text-xs">my_location</span>
              Enable Location
            </button>
            <button
              onClick={onOpenManualLocation}
              className="flex-1 sm:flex-none px-3 py-1.5 bg-white border border-[#e2bebf] hover:bg-[#fff8f7] text-[#5a4042] font-bold text-xs rounded-xl transition-colors text-center"
            >
              Enter Location Manually
            </button>
          </div>
        </div>
      )}

      {/* Hero & Health ID Bento (Matches HTML Layout) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Greeting & Search */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div>
            <h1 className="font-['Plus_Jakarta_Sans'] text-3xl sm:text-4xl font-bold text-[#261819] tracking-tight">
              {t('greeting')}, {patient.name} 👋
            </h1>
            <p className="font-['Be_Vietnam_Pro'] text-base sm:text-lg text-[#5a4042] mt-1">
              {t('howAreYou')}
            </p>
          </div>

          {/* Search Bar with AI Discovery Engine */}
          <div className="relative w-full max-w-2xl mt-2">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-[#8e7071]">search</span>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={t('searchPlaceholder')}
              className="block w-full pl-12 pr-28 py-3.5 border border-[#e2bebf] rounded-xl bg-white text-[#261819] focus:ring-2 focus:ring-[#b31a3c] focus:border-[#b31a3c] shadow-xs font-['Be_Vietnam_Pro'] text-sm sm:text-base placeholder-[#8e7071] transition-all"
            />
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
              <button
                onClick={() => handleSearch()}
                className="bg-[#b31a3c] text-white px-3 py-1.5 rounded-lg text-xs font-bold font-['Be_Vietnam_Pro'] hover:bg-[#92002a] transition-colors flex items-center gap-1"
              >
                {isSearchingAI ? (
                  <span className="animate-spin text-xs">⏳</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">sparkles</span>
                    <span>AI Search</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Suggested Natural Language Search Prompts */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5a4042]">
            <span className="font-semibold text-[#b31a3c] flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">lightbulb</span>
              Try asking:
            </span>
            <button
              onClick={() => { setSearchQuery('My mother needs an ultrasound'); handleSearch('My mother needs an ultrasound'); }}
              className="px-2.5 py-1 bg-white border border-[#e2bebf] hover:border-[#b31a3c] rounded-full text-[#261819] transition-colors"
            >
              "My mother needs an ultrasound"
            </button>
            <button
              onClick={() => { setSearchQuery('Cardiologist for chest pain'); handleSearch('Cardiologist for chest pain'); }}
              className="px-2.5 py-1 bg-white border border-[#e2bebf] hover:border-[#b31a3c] rounded-full text-[#261819] transition-colors"
            >
              "Cardiologist for chest pain"
            </button>
            <button
              onClick={() => { setSearchQuery('Digital X-Ray near me'); handleSearch('Digital X-Ray near me'); }}
              className="px-2.5 py-1 bg-white border border-[#e2bebf] hover:border-[#b31a3c] rounded-full text-[#261819] transition-colors"
            >
              "Digital X-Ray near me"
            </button>
          </div>
        </div>

        {/* Right Column: Health ID Card */}
        <div className="lg:col-span-4 bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#b31a3c]/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
          
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819] leading-tight">
                {t('healthIdTitle')}
              </h3>
              <p className="font-mono font-bold text-lg text-[#b31a3c] mt-2">
                {patient.healthId}
              </p>
              <div className="text-xs text-[#5a4042] mt-1">
                Linked to {patient.name} • {patient.bloodGroup}
              </div>
            </div>
            <div className="bg-[#ffe9e9] p-2.5 rounded-xl border border-[#e2bebf]/60 text-[#b31a3c]">
              <span className="material-symbols-outlined text-3xl">qr_code_2</span>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-[#e2bebf]/40 flex justify-between items-center">
            <span className="text-[11px] text-[#006a42] font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">check_circle</span> Active Zero-Trust Token
            </span>
            <button
              onClick={onOpenQR}
              className="flex items-center gap-1 text-[#b31a3c] font-['Be_Vietnam_Pro'] text-sm font-bold hover:text-[#92002a] transition-colors group-hover:translate-x-0.5"
            >
              {t('viewMyQr')} <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* AI Structured Service Discovery Output (PRD Section 10.1 & 11) */}
      {aiResult && (
        <section className="bg-white border-2 border-[#b31a3c]/30 rounded-2xl p-6 shadow-sm space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#006a42] text-2xl">psychiatry</span>
              <div>
                <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-lg text-[#261819]">
                  Smart Service Discovery & CarePath Guide
                </h3>
                <p className="text-xs text-[#5a4042]">
                  Structured intent: <strong className="text-[#b31a3c]">{aiResult.detectedIntent}</strong>
                </p>
              </div>
            </div>
            <button
              onClick={() => setAiResult(null)}
              className="text-[#5a4042] hover:text-[#261819] text-xs font-bold px-2 py-1 bg-[#fff0f0] rounded-lg"
            >
              Dismiss ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-[#fff8f7] p-3.5 rounded-xl border border-[#e2bebf]">
              <div className="font-bold text-[#b31a3c] uppercase text-[10px] mb-1">Recommended Department</div>
              <div className="text-sm font-semibold text-[#261819]">{aiResult.recommendedDepartment}</div>
              <div className="text-[#5a4042] mt-1">{aiResult.recommendedFacilityType}</div>
            </div>

            <div className="bg-[#fff8f7] p-3.5 rounded-xl border border-[#e2bebf]">
              <div className="font-bold text-[#b31a3c] uppercase text-[10px] mb-1">Referral & Policies</div>
              <div className="text-sm font-semibold text-[#261819]">
                {aiResult.referralRequired ? '⚠️ Doctor Referral Slip Required' : '✓ Direct OPD Walk-In Permitted'}
              </div>
              <div className="text-[#5a4042] mt-1">Free under National Health Mission guidelines</div>
            </div>

            <div className="bg-[#fff8f7] p-3.5 rounded-xl border border-[#e2bebf]">
              <div className="font-bold text-[#b31a3c] uppercase text-[10px] mb-1">Required Documents</div>
              <ul className="list-disc pl-4 text-[#5a4042] space-y-0.5">
                {aiResult.requiredDocuments.slice(0, 2).map((doc, idx) => (
                  <li key={idx}>{doc}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommended Nearby Facilities */}
          <div>
            <div className="font-['Plus_Jakarta_Sans'] font-bold text-xs text-[#261819] uppercase tracking-wider mb-2">
              Available Facilities Near You:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {aiResult.recommendedHospitals.map((h, i) => (
                <div key={i} className="p-3 bg-[#fff0f0] rounded-xl border border-[#e2bebf] flex justify-between items-center">
                  <div>
                    <div className="font-bold text-xs text-[#261819]">{h.name}</div>
                    <div className="text-[11px] text-[#5a4042]">{h.distance} • {h.waitStatus}</div>
                  </div>
                  <button
                    onClick={() => onNavigate('hospitals')}
                    className="px-3 py-1.5 bg-[#b31a3c] text-white text-xs font-bold rounded-lg hover:bg-[#92002a]"
                  >
                    View Facility
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#84f9ba]/20 rounded-xl text-[11px] text-[#005232] flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">route</span>
            <span><strong>CarePath Sequence:</strong> {aiResult.carePathGuidance}</span>
          </div>
        </section>
      )}

      {/* Quick Actions Grid (Matches HTML Image 1 & 2 exactly) */}
      <section className="flex flex-col gap-3">
        <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
          {t('quickActions')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* Health Check */}
          <button
            onClick={() => onNavigate('report-saathi')}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">monitor_heart</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionHealthCheck')}
            </span>
          </button>

          {/* Book Appointment */}
          <button
            onClick={() => onNavigate('specialists')}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">event_available</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionBookAppointment')}
            </span>
          </button>

          {/* Scan QR */}
          <button
            onClick={onOpenScanner}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">qr_code_scanner</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionScanQr')}
            </span>
          </button>

          {/* My Records */}
          <button
            onClick={() => onNavigate('journey')}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">folder_shared</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionMyRecords')}
            </span>
          </button>

          {/* Medicines */}
          <button
            onClick={() => onNavigate('journey')}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">medication</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionMedicines')}
            </span>
          </button>

          {/* Nearby Hospitals */}
          <button
            onClick={() => onNavigate('hospitals')}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffe9e9] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#b31a3c]/15 transition-colors">
              <span className="material-symbols-outlined text-[#b31a3c] text-2xl">local_hospital</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819] text-center">
              {t('actionNearbyHospitals')}
            </span>
          </button>

          {/* Emergency Help */}
          <button
            onClick={() => setEmergencyModalOpen(true)}
            className="flex flex-col items-center justify-center p-4 bg-white border border-[#e2bebf] rounded-xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-[#ffdad6] rounded-full flex items-center justify-center mb-2.5 group-hover:bg-[#ba1a1a]/20 transition-colors">
              <span className="material-symbols-outlined text-[#ba1a1a] text-2xl fill">emergency</span>
            </div>
            <span className="font-['Be_Vietnam_Pro'] text-xs font-bold text-[#ba1a1a] text-center">
              {t('actionEmergencyHelp')}
            </span>
          </button>
        </div>
      </section>

      {/* Stats / Trust Banner (Matches HTML Image 1 & 2) */}
      <section className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-2xs flex flex-wrap justify-around items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#ffe9e9] rounded-full text-[#b31a3c]">
            <span className="material-symbols-outlined text-3xl">apartment</span>
          </div>
          <div>
            <h4 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">3,200+</h4>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">{t('statGovHospitals')}</p>
          </div>
        </div>

        <div className="w-px h-12 bg-[#e2bebf] hidden md:block" />

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#ffe9e9] rounded-full text-[#b31a3c]">
            <span className="material-symbols-outlined text-3xl">stethoscope</span>
          </div>
          <div>
            <h4 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">1,500+</h4>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">{t('statSpecialists')}</p>
          </div>
        </div>

        <div className="w-px h-12 bg-[#e2bebf] hidden md:block" />

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#ffe9e9] rounded-full text-[#b31a3c]">
            <span className="material-symbols-outlined text-3xl">medical_services</span>
          </div>
          <div>
            <h4 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">25+</h4>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">{t('statServices')}</p>
          </div>
        </div>

        <div className="w-px h-12 bg-[#e2bebf] hidden md:block" />

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#ffe9e9] rounded-full text-[#b31a3c]">
            <span className="material-symbols-outlined text-3xl">ambulance</span>
          </div>
          <div>
            <h4 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819]">24/7</h4>
            <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">{t('statEmergencySupport')}</p>
          </div>
        </div>
      </section>

      {/* Content Modules: Find Services Near You & Upcoming Appointment */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Find Services Near You */}
        <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-2xs flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
              {t('findServicesNearYou')}
            </h3>
            <button
              onClick={() => onNavigate('hospitals')}
              className="text-[#b31a3c] font-['Be_Vietnam_Pro'] text-xs font-bold hover:underline"
            >
              {t('seeAll')}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Lab Tests */}
            <button
              onClick={() => { setSearchQuery('Complete Blood Count Lab Tests'); handleSearch('Complete Blood Count Lab Tests'); }}
              className="flex flex-col items-center justify-center p-3 bg-[#fff8f7] border border-[#e2bebf]/60 rounded-xl hover:bg-[#ffe9e9] transition-colors"
            >
              <span className="material-symbols-outlined text-[#006a42] text-3xl mb-2">science</span>
              <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819]">
                {t('labTests')}
              </span>
            </button>

            {/* X-Ray */}
            <button
              onClick={() => { setSearchQuery('Digital X-Ray imaging service'); handleSearch('Digital X-Ray imaging service'); }}
              className="flex flex-col items-center justify-center p-3 bg-[#fff8f7] border border-[#e2bebf]/60 rounded-xl hover:bg-[#ffe9e9] transition-colors"
            >
              <span className="material-symbols-outlined text-[#b31a3c] text-3xl mb-2">skeleton</span>
              <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819]">
                {t('xRay')}
              </span>
            </button>

            {/* Ultrasound */}
            <button
              onClick={() => { setSearchQuery('Ultrasound scan appointment'); handleSearch('Ultrasound scan appointment'); }}
              className="flex flex-col items-center justify-center p-3 bg-[#fff8f7] border border-[#e2bebf]/60 rounded-xl hover:bg-[#ffe9e9] transition-colors"
            >
              <span className="material-symbols-outlined text-[#aa3244] text-3xl mb-2">question_mark</span>
              <span className="font-['Be_Vietnam_Pro'] text-xs font-medium text-[#261819]">
                {t('ultrasound')}
              </span>
            </button>
          </div>
        </div>

        {/* Upcoming Appointment */}
        <div className="bg-white border border-[#e2bebf] rounded-2xl p-6 shadow-2xs flex flex-col gap-4">
          <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819]">
            {t('upcomingAppointment')}
          </h3>
          <div className="flex items-start gap-4 p-4 bg-[#fff0f0] rounded-xl border border-[#b31a3c]/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#b31a3c]" />
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#b31a3c] shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-2xl">cardiology</span>
            </div>
            <div className="flex-grow">
              <h4 className="font-['Plus_Jakarta_Sans'] text-sm font-bold text-[#261819]">
                Cardiology OPD
              </h4>
              <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042]">
                Government District Hospital
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[#b31a3c] font-['Be_Vietnam_Pro'] text-xs font-bold bg-white px-2.5 py-1 rounded-md inline-flex border border-[#e2bebf]">
                <span className="material-symbols-outlined text-sm">calendar_today</span>
                Thursday, 10:00 AM
              </div>
            </div>
            <button
              onClick={() => onNavigate('journey')}
              className="text-[#5a4042] hover:text-[#b31a3c] p-1"
              title="View in Health Journey"
            >
              <span className="material-symbols-outlined">more_vert</span>
            </button>
          </div>
        </div>
      </section>

      {/* Emergency Modal */}
      {emergencyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border-2 border-[#ba1a1a] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between text-[#ba1a1a]">
              <div className="flex items-center gap-2 font-['Plus_Jakarta_Sans'] font-bold text-lg">
                <span className="material-symbols-outlined text-3xl fill">emergency</span>
                24/7 Emergency Public Helplines
              </div>
              <button onClick={() => setEmergencyModalOpen(false)} className="text-[#5a4042]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-[#ffdad6] rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-sm text-[#93000a]">National Ambulance Service</div>
                  <div className="text-[11px] text-[#5a4042]">Free 24/7 Emergency Trauma & Ambulance</div>
                </div>
                <a href="tel:108" className="px-4 py-2 bg-[#ba1a1a] text-white font-bold rounded-lg text-sm">
                  Dial 108
                </a>
              </div>

              <div className="p-3 bg-[#fff0f0] rounded-xl flex justify-between items-center border border-[#e2bebf]">
                <div>
                  <div className="font-bold text-sm text-[#261819]">Maternal & Child Health Ambulance</div>
                  <div className="text-[11px] text-[#5a4042]">Janani Shishu Suraksha Express</div>
                </div>
                <a href="tel:102" className="px-4 py-2 bg-[#b31a3c] text-white font-bold rounded-lg text-sm">
                  Dial 102
                </a>
              </div>

              <div className="p-3 bg-[#fff0f0] rounded-xl flex justify-between items-center border border-[#e2bebf]">
                <div>
                  <div className="font-bold text-sm text-[#261819]">Tele-MANAS Mental Health Support</div>
                  <div className="text-[11px] text-[#5a4042]">Govt of India 24x7 Counseling</div>
                </div>
                <a href="tel:14416" className="px-4 py-2 bg-[#006a42] text-white font-bold rounded-lg text-sm">
                  Dial 14416
                </a>
              </div>
            </div>

            <div className="text-center text-[10px] text-[#5a4042]">
              Emergency services are fully integrated with Government District Hospital Trauma Unit (3.2 km).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
