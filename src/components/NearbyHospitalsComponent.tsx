import React, { useState, useMemo } from 'react';
import { Hospital, UserLocation, LanguageCode } from '../types';
import { locationService } from '../services/locationService';

interface NearbyHospitalsComponentProps {
  userLocation: UserLocation | null;
  onOpenManualLocation: () => void;
  onOpenLocationPermission: () => void;
  onNavigate?: (view: string) => void;
  language?: LanguageCode;
}

export const NearbyHospitalsComponent: React.FC<NearbyHospitalsComponentProps> = ({
  userLocation,
  onOpenManualLocation,
  onOpenLocationPermission,
  onNavigate,
}) => {
  const [radiusFilter, setRadiusFilter] = useState<number | 'all'>(5);
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'map'>('cards');

  // Compute nearby facilities with exact distance calculated from user's current coordinates
  const facilities = useMemo(() => {
    return locationService.getFacilitiesWithDistance(userLocation, radiusFilter, typeFilter);
  }, [userLocation, radiusFilter, typeFilter]);

  const filteredFacilities = useMemo(() => {
    if (!searchQuery.trim()) return facilities;
    const q = searchQuery.toLowerCase();
    return facilities.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.services.some((s) => s.toLowerCase().includes(q)) ||
        f.specialties.some((s) => s.toLowerCase().includes(q)) ||
        f.address.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q)
    );
  }, [facilities, searchQuery]);

  const currentCoords = userLocation
    ? { lat: userLocation.latitude, lng: userLocation.longitude }
    : { lat: 17.385, lng: 78.4867 };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Location Status Bar / Header */}
      <div className="bg-white border border-[#e2bebf] rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-2xl">pin_drop</span>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8e7071]">
              Location Reference for Distance Calculation
            </div>
            {userLocation ? (
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#261819]">
                  {userLocation.area ? `${userLocation.area}, ` : ''}{userLocation.city}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    userLocation.isGPS
                      ? 'bg-[#84f9ba]/30 text-[#006a42] border border-[#006a42]/30'
                      : 'bg-[#ffe9e9] text-[#b31a3c] border border-[#b31a3c]/30'
                  }`}
                >
                  <span className="material-symbols-outlined text-xs">
                    {userLocation.isGPS ? 'gps_fixed' : 'edit_location'}
                  </span>
                  {userLocation.isGPS ? 'GPS ✓' : 'Manual ✎'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-bold text-sm text-[#ba1a1a]">Location Not Configured</span>
                <button
                  onClick={onOpenLocationPermission}
                  className="text-xs font-bold text-[#b31a3c] underline"
                >
                  Enable GPS
                </button>
              </div>
            )}
            <p className="text-xs text-[#5a4042] mt-0.5">
              Showing public health facilities near you • No continuous tracking
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenManualLocation}
            className="px-3.5 py-2 bg-[#fff8f7] border border-[#e2bebf] hover:bg-[#ffe9e9] text-[#261819] font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-sm text-[#b31a3c]">edit_location_alt</span>
            Change Location
          </button>

          <div className="bg-[#fff8f7] p-1 rounded-xl border border-[#e2bebf] flex items-center gap-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'cards'
                  ? 'bg-[#b31a3c] text-white shadow-2xs'
                  : 'text-[#5a4042] hover:text-[#261819]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">view_module</span>
              Cards
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                viewMode === 'map'
                  ? 'bg-[#b31a3c] text-white shadow-2xs'
                  : 'text-[#5a4042] hover:text-[#261819]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">map</span>
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          {/* Radius Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-[#5a4042] mr-1 flex items-center gap-1 shrink-0">
              <span className="material-symbols-outlined text-sm text-[#b31a3c]">radar</span>
              Distance Radius:
            </span>
            {[
              { label: '2 km', val: 2 },
              { label: '5 km (Default)', val: 5 },
              { label: '10 km', val: 10 },
              { label: 'All Facilities', val: 'all' as const },
            ].map((r) => (
              <button
                key={String(r.val)}
                onClick={() => setRadiusFilter(r.val)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  radiusFilter === r.val
                    ? 'bg-[#b31a3c] text-white shadow-xs'
                    : 'bg-white border border-[#e2bebf] text-[#5a4042] hover:bg-[#fff0f0]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8e7071] text-base">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, specialty, X-ray, ICU..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#e2bebf] rounded-xl text-xs text-[#261819] focus:outline-none focus:border-[#b31a3c]"
            />
          </div>
        </div>

        {/* Facility Type Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'All Public Health Facilities', type: 'All' },
            { label: 'District Hospitals', type: 'District Hospital' },
            { label: 'PHCs (Primary Health)', type: 'PHC' },
            { label: 'CHCs (Community Health)', type: 'CHC' },
            { label: 'Govt Medical Colleges', type: 'Medical College' },
            { label: 'Govt Pharmacies (Jan Aushadhi)', type: 'Pharmacy' },
            { label: 'NHM Diagnostic Hubs', type: 'Diagnostic' },
          ].map((cat) => (
            <button
              key={cat.type}
              onClick={() => setTypeFilter(cat.type)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                typeFilter === cat.type
                  ? 'bg-[#ffe9e9] text-[#b31a3c] border border-[#b31a3c] font-bold'
                  : 'bg-white border border-[#e2bebf]/80 text-[#5a4042] hover:bg-[#fff8f7]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Facilities Count & Radius Badge */}
      <div className="flex items-center justify-between text-xs text-[#5a4042] px-1">
        <div>
          Found <strong>{filteredFacilities.length}</strong> public facilities within{' '}
          <strong className="text-[#b31a3c]">
            {radiusFilter === 'all' ? 'entire district' : `${radiusFilter} km`}
          </strong>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#006a42] font-semibold">
          <span className="material-symbols-outlined text-xs">verified</span>
          100% Empanelled under National Health Mission & PM-JAY
        </div>
      </div>

      {/* MAP VIEW (Lazy Loaded) */}
      {viewMode === 'map' && (
        <div className="bg-white border border-[#e2bebf] rounded-2xl p-4 shadow-sm space-y-4 animate-in fade-in">
          <div className="flex justify-between items-center text-xs">
            <div className="font-bold text-[#261819] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#b31a3c] text-base">map</span>
              Interactive Healthcare Map View
            </div>
            <span className="text-[11px] text-[#5a4042]">
              Coordinates: {currentCoords.lat.toFixed(4)}, {currentCoords.lng.toFixed(4)}
            </span>
          </div>

          <div className="relative w-full h-[400px] rounded-xl overflow-hidden border border-[#e2bebf] bg-[#fff8f7]">
            {/* Embedded Interactive Map Frame (OpenStreetMap / Google Directions view centered on user coordinates) */}
            <iframe
              title="Nearby Public Hospitals Map"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${currentCoords.lng - 0.05}%2C${currentCoords.lat - 0.04}%2C${currentCoords.lng + 0.05}%2C${currentCoords.lat + 0.04}&layer=mapnik&marker=${currentCoords.lat}%2C${currentCoords.lng}`}
            />
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs p-3 rounded-xl border border-[#e2bebf] shadow-md text-xs space-y-1 max-w-xs">
              <div className="font-bold text-[#b31a3c] flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">my_location</span>
                Your Center: {userLocation?.city || 'Local Area'}
              </div>
              <p className="text-[10px] text-[#5a4042]">
                Click on any facility below to open live turn-by-turn navigation in Google Maps.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FACILITIES GRID CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredFacilities.map((facility) => {
          const googleDirectionsUrl = locationService.getGoogleDirectionsUrl(
            facility.lat ?? currentCoords.lat,
            facility.lng ?? currentCoords.lng,
            userLocation?.latitude,
            userLocation?.longitude
          );

          return (
            <div
              key={facility.id}
              onClick={() => setSelectedHospital(facility)}
              className="bg-white rounded-2xl border border-[#e2bebf] hover:border-[#b31a3c] shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4 cursor-pointer relative group"
            >
              {/* Distance Badge & Status Tag */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#ffe9e9] group-hover:bg-[#b31a3c] text-[#b31a3c] group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                    <span className="material-symbols-outlined text-2xl">
                      {facility.type === 'District Hospital'
                        ? 'local_hospital'
                        : facility.type === 'Medical College'
                        ? 'domain'
                        : facility.type === 'Government Pharmacy'
                        ? 'medication'
                        : facility.type === 'Diagnostic Centre'
                        ? 'biotech'
                        : 'medical_services'}
                    </span>
                  </div>

                  <div>
                    <div className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#261819] group-hover:text-[#b31a3c] transition-colors leading-tight">
                      {facility.name}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#5a4042] mt-0.5">
                      <span className="material-symbols-outlined text-xs text-[#b31a3c]">pin_drop</span>
                      <strong className="text-[#b31a3c]">{facility.distance}</strong>
                      <span>• {facility.type}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    facility.status === 'Available'
                      ? 'bg-[#84f9ba]/40 text-[#006a42] border border-[#006a42]/30'
                      : 'bg-[#ffdad6] text-[#ba1a1a]'
                  }`}
                >
                  {facility.status === 'Available' ? '● Open & Available' : '● High Wait Time'}
                </span>
              </div>

              {/* Address and Timings */}
              <div className="space-y-1.5 text-xs text-[#5a4042]">
                <div className="flex items-start gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#8e7071] shrink-0 mt-0.5">
                    home_pin
                  </span>
                  <span>{facility.address}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#006a42] font-semibold">
                  <span className="material-symbols-outlined text-xs">schedule</span>
                  <span>{facility.openHours}</span>
                </div>
              </div>

              {/* Services Tags */}
              <div>
                <div className="text-[10px] font-bold text-[#8e7071] uppercase tracking-wider mb-1.5">
                  Key Departments & Services
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {facility.services.slice(0, 4).map((srv, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-[#fff8f7] border border-[#e2bebf] text-[#261819] text-[11px] rounded-lg font-medium"
                    >
                      {srv}
                    </span>
                  ))}
                  {facility.services.length > 4 && (
                    <span className="px-2 py-1 bg-[#fff8f7] border border-[#e2bebf] text-[#8e7071] text-[10px] rounded-lg">
                      +{facility.services.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className="pt-3 border-t border-[#e2bebf]/60 flex items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setSelectedHospital(facility)}
                  className="text-xs font-bold text-[#b31a3c] hover:underline flex items-center gap-1"
                >
                  View Details & OPD <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={googleDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#fff8f7] border border-[#e2bebf] hover:bg-[#ffe9e9] text-[#b31a3c] font-bold text-xs rounded-xl transition-all flex items-center gap-1 shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-xs">directions</span>
                    Get Directions
                  </a>

                  <button
                    onClick={() => setSelectedHospital(facility)}
                    className="px-3 py-1.5 bg-[#b31a3c] text-white hover:bg-[#92002a] font-bold text-xs rounded-xl transition-all flex items-center gap-1 shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-xs">calendar_today</span>
                    OPD Info
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredFacilities.length === 0 && (
        <div className="p-8 text-center bg-white rounded-2xl border border-[#e2bebf] space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">search_off</span>
          </div>
          <h3 className="font-bold text-base text-[#261819]">No public healthcare facilities found</h3>
          <p className="text-xs text-[#5a4042] max-w-sm mx-auto">
            Try expanding your distance radius (e.g. 10 km or All) or searching with a different keyword.
          </p>
          <button
            onClick={() => {
              setRadiusFilter('all');
              setTypeFilter('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-[#b31a3c] text-white font-bold text-xs rounded-xl hover:bg-[#92002a]"
          >
            Reset Filters (Show All)
          </button>
        </div>
      )}

      {/* Hospital Detail Modal */}
      {selectedHospital && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-3xl border border-[#e2bebf] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[#fff0f0] p-6 border-b border-[#e2bebf] flex justify-between items-start">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 bg-[#b31a3c] text-white rounded-2xl flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-2xl">local_hospital</span>
                </div>
                <div>
                  <h3 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#261819]">
                    {selectedHospital.name}
                  </h3>
                  <div className="text-xs text-[#5a4042] flex items-center gap-1.5 mt-0.5">
                    <span>{selectedHospital.type}</span>
                    <span>•</span>
                    <strong className="text-[#b31a3c]">{selectedHospital.distance} from your location</strong>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedHospital(null)}
                className="text-[#5a4042] hover:text-[#261819] p-1.5 rounded-full hover:bg-[#ffe9e9] transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                  <div className="text-[#8e7071] text-[10px] uppercase font-bold">OPD Consultation Hours</div>
                  <div className="font-semibold text-sm text-[#261819] mt-0.5">{selectedHospital.openHours}</div>
                </div>
                <div className="p-3 bg-[#fff8f7] rounded-xl border border-[#e2bebf]">
                  <div className="text-[#8e7071] text-[10px] uppercase font-bold">Inpatient Bed Capacity</div>
                  <div className="font-semibold text-sm text-[#006a42] mt-0.5">
                    {selectedHospital.availableBeds > 0
                      ? `${selectedHospital.availableBeds} General / ICU Beds`
                      : 'Outpatient & Pharmacy Facility'}
                  </div>
                </div>
              </div>

              <div>
                <div className="font-bold text-sm text-[#261819] mb-1">Address & Helpline</div>
                <div className="text-[#5a4042]">📍 {selectedHospital.address}</div>
                <div className="text-[#5a4042] mt-1">📞 Public Enquiry / Help Desk: <strong>{selectedHospital.phone}</strong></div>
              </div>

              <div>
                <div className="font-bold text-sm text-[#261819] mb-2">Available Departments & Clinical Specialities</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedHospital.specialties.map((spec, i) => (
                    <span key={i} className="px-2.5 py-1 bg-[#ffe9e9] text-[#b31a3c] font-semibold rounded-lg">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-bold text-sm text-[#261819] mb-2">Diagnostic & Public Health Facilities</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedHospital.services.map((srv, i) => (
                    <span key={i} className="px-2.5 py-1 bg-[#fff8f7] border border-[#e2bebf] text-[#5a4042] rounded-lg">
                      ✓ {srv}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-[#fff8f7] rounded-xl border border-[#e2bebf] text-xs text-[#5a4042] space-y-1">
                <div className="font-bold text-[#261819] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#b31a3c]">badge</span>
                  Walk-In OPD Registration
                </div>
                <p>
                  To see on-duty doctors and specialists at this hospital, present your <strong>Vaidya Mithra QR Health Card</strong> at the Hospital Registration Counter. The hospital administrator will assign your consultation token.
                </p>
              </div>

              <div className="pt-2 border-t border-[#e2bebf] flex items-center justify-between gap-3">
                <a
                  href={locationService.getGoogleDirectionsUrl(
                    selectedHospital.lat ?? currentCoords.lat,
                    selectedHospital.lng ?? currentCoords.lng,
                    userLocation?.latitude,
                    userLocation?.longitude
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-[#fff8f7] border border-[#e2bebf] hover:bg-[#ffe9e9] text-[#b31a3c] font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base">directions</span>
                  Open Google Maps Directions
                </a>

                <button
                  onClick={() => setSelectedHospital(null)}
                  className="px-6 py-2.5 bg-[#b31a3c] text-white font-bold rounded-xl hover:bg-[#92002a] text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
