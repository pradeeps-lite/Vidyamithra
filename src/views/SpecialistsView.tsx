import React, { useState } from 'react';
import { SpecialistSchedule, LanguageCode, UserLocation } from '../types';
import { SEED_SCHEDULES } from '../services/dataStore';
import { getTranslation } from '../services/localization';

interface SpecialistsViewProps {
  onNavigate: (view: string) => void;
  language: LanguageCode;
  userLocation?: UserLocation | null;
  onOpenManualLocation?: () => void;
  onOpenLocationPermission?: () => void;
}

export const SpecialistsView: React.FC<SpecialistsViewProps> = ({
  onNavigate,
  language,
  userLocation = null,
  onOpenManualLocation = () => {},
  onOpenLocationPermission = () => {},
}) => {
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(language, key);

  const departments = [
    'All',
    'Cardiology',
    'Orthopedics',
    'Neurology',
    'Obstetrics & Gynecology',
    'Ophthalmology',
    'Pediatrics',
    'General Medicine',
  ];

  const filteredSchedules = SEED_SCHEDULES.filter((sch) => {
    const matchesDept =
      selectedDepartment === 'All' ? true : sch.department.toLowerCase().includes(selectedDepartment.toLowerCase());
    const matchesSearch =
      sch.doctorDisplayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.hospitalName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 animate-in fade-in duration-150">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#261819] mb-1">
            Doctor & Specialist Availability
          </h1>
          <p className="font-['Be_Vietnam_Pro'] text-sm sm:text-base text-[#5a4042] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#b31a3c] text-base">pin_drop</span>
            <span>
              {userLocation
                ? `Showing roster near ${userLocation.city} • ${userLocation.isGPS ? 'GPS ✓' : 'Manual ✎'}`
                : 'Showing empanelled government doctors and specialist rosters'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {userLocation ? (
            <button
              onClick={onOpenManualLocation}
              className="px-3 py-2 bg-white border border-[#e2bebf] hover:bg-[#ffe9e9] rounded-xl text-xs font-bold text-[#b31a3c] flex items-center gap-1 whitespace-nowrap shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm">edit_location</span>
              {userLocation.city}
            </button>
          ) : (
            <button
              onClick={onOpenLocationPermission}
              className="px-3 py-2 bg-[#b31a3c] text-white rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm">my_location</span>
              Enable Location
            </button>
          )}

          <div className="relative flex-1 md:w-80">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8e7071] text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor, specialty, or hospital..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#e2bebf] bg-white focus:ring-2 focus:ring-[#b31a3c] focus:border-[#b31a3c] text-sm font-['Be_Vietnam_Pro'] text-[#261819] placeholder-[#8e7071] shadow-2xs transition-all"
            />
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {departments.map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDepartment(dept)}
            className={`px-4 py-1.5 rounded-full font-['Be_Vietnam_Pro'] text-xs font-bold transition-all ${
              selectedDepartment === dept
                ? 'bg-[#b31a3c] text-white shadow-xs'
                : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      {/* Walk-in notice banner */}
      <div className="p-3.5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs text-[#5a4042] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-base text-[#b31a3c]">info</span>
          <span>
            <strong>Walk-in Consultation Notice:</strong> Token allocation and registration are managed at the Hospital Admin registration desk. Present your Health ID QR on arrival.
          </span>
        </div>
        <button
          onClick={() => onNavigate('hospitals')}
          className="text-[#b31a3c] font-bold hover:underline shrink-0 text-xs flex items-center gap-1"
        >
          View Hospitals <span className="material-symbols-outlined text-xs">arrow_forward</span>
        </button>
      </div>

      {/* Specialist Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSchedules.map((sch) => (
          <div
            key={sch.id}
            className="bg-white rounded-2xl border border-[#e2bebf]/80 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4 group"
          >
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center font-bold text-lg border-2 border-white shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-2xl">stethoscope</span>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#261819] group-hover:text-[#b31a3c] transition-colors">
                    {sch.doctorDisplayName}
                  </h3>
                  <span className="material-symbols-outlined text-sm text-[#006a42]" title="Verified Public Practitioner">
                    verified
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#b31a3c] mt-0.5">
                  {sch.department}
                </div>
                <div className="text-[11px] text-[#5a4042] mt-0.5">
                  {sch.qualification}
                </div>
              </div>
            </div>

            <div className="bg-[#fff8f7] p-3 rounded-xl border border-[#e2bebf] text-xs space-y-1.5">
              <div className="flex items-center gap-1 text-[#261819] font-medium">
                <span className="material-symbols-outlined text-sm text-[#b31a3c]">apartment</span>
                <span>{sch.hospitalName}</span>
              </div>
              <div className="flex items-center justify-between text-[#5a4042] text-[11px] pt-1">
                <span>Days: <strong>{sch.date}</strong></span>
                <span className="text-[#006a42] font-semibold">
                  ● Cap: {sch.tokensLimit} patients / day
                </span>
              </div>
              <div className="text-[11px] text-[#8e7071] pt-0.5">
                ⏰ OPD Timings: {sch.time}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#e2bebf]/40">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                sch.availabilityStatus === 'Available'
                  ? 'bg-[#84f9ba]/40 text-[#005232]'
                  : 'bg-[#ffdad6] text-[#ba1a1a]'
              }`}>
                {sch.availabilityStatus === 'Available' ? '● On Duty Today' : '● Off Duty'}
              </span>
              <span className="text-[11px] text-[#5a4042] font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#b31a3c]">schedule</span>
                Walk-In OPD
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
