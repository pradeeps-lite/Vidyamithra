import React, { useState } from 'react';
import { POPULAR_LOCATIONS, locationService } from '../services/locationService';
import { UserLocation } from '../types';

interface ManualLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelected: (location: UserLocation) => void;
  onReDetectGPS?: () => void;
}

export const ManualLocationModal: React.FC<ManualLocationModalProps> = ({
  isOpen,
  onClose,
  onLocationSelected,
  onReDetectGPS,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [customPincode, setCustomPincode] = useState('');

  if (!isOpen) return null;

  const filteredLocations = locationService.searchLocations(searchQuery);

  const handleSelect = (loc: (typeof POPULAR_LOCATIONS)[0]) => {
    const newLoc = locationService.setManualLocation(loc);
    onLocationSelected(newLoc);
    onClose();
  };

  const handleGpsTrigger = async () => {
    setIsDetectingGps(true);
    try {
      const loc = await locationService.requestBrowserLocation();
      setIsDetectingGps(false);
      onLocationSelected(loc);
      onClose();
    } catch {
      setIsDetectingGps(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // Build custom manual location
    const matchedPreset = filteredLocations[0] || POPULAR_LOCATIONS[0];
    const customLoc: UserLocation = {
      latitude: matchedPreset.latitude,
      longitude: matchedPreset.longitude,
      city: searchQuery.trim(),
      area: customPincode ? `PIN ${customPincode}` : 'Central Ward',
      state: matchedPreset.state,
      pincode: customPincode || matchedPreset.pincode,
      formattedAddress: `${searchQuery.trim()}, ${matchedPreset.state}`,
      isGPS: false,
      timestamp: Date.now(),
    };

    locationService.setUserLocation(customLoc);
    onLocationSelected(customLoc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl border border-[#e2bebf] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#fff0f0] p-5 border-b border-[#e2bebf] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#b31a3c] text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">location_on</span>
            </div>
            <div>
              <h3 className="font-['Plus_Jakarta_Sans'] font-bold text-base text-[#261819]">
                Choose Your Location
              </h3>
              <p className="text-xs text-[#5a4042]">Select your city, town, or PIN code</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5a4042] hover:text-[#261819] hover:bg-[#ffe9e9] rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* GPS Auto-Detect Button */}
          <button
            onClick={handleGpsTrigger}
            disabled={isDetectingGps}
            className="w-full py-3 px-4 bg-[#fff8f7] border-2 border-dashed border-[#b31a3c]/60 hover:border-[#b31a3c] hover:bg-[#fff0f0] rounded-2xl flex items-center justify-between text-left transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#ffe9e9] text-[#b31a3c] flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-lg">my_location</span>
              </div>
              <div>
                <div className="font-bold text-xs text-[#b31a3c]">Use Current GPS Location</div>
                <div className="text-[11px] text-[#5a4042]">Detect coordinates automatically</div>
              </div>
            </div>
            {isDetectingGps ? (
              <span className="animate-spin material-symbols-outlined text-sm text-[#b31a3c]">progress_activity</span>
            ) : (
              <span className="material-symbols-outlined text-sm text-[#b31a3c]">arrow_forward</span>
            )}
          </button>

          {/* Search Box */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#5a4042]">Search City, District or Area</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8e7071] text-base">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Visakhapatnam, Gajuwaka, Hyderabad, Kukatpally, Guntur..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#fff8f7] border border-[#e2bebf] rounded-xl text-xs text-[#261819] focus:outline-none focus:border-[#b31a3c]"
              />
            </div>
          </div>

          {/* Popular Public Health Nodes / Cities List */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-[#8e7071] uppercase tracking-wider">
              {searchQuery ? 'Matching Locations' : 'Major Public Health Districts & Towns'}
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {filteredLocations.map((loc, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelect(loc)}
                  className="p-3 bg-[#fff8f7] hover:bg-[#ffe9e9] border border-[#e2bebf]/70 hover:border-[#b31a3c] rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-base text-[#b31a3c] group-hover:scale-110 transition-transform">
                      pin_drop
                    </span>
                    <div>
                      <div className="font-bold text-xs text-[#261819]">{loc.name}</div>
                      <div className="text-[10px] text-[#5a4042]">
                        {loc.area}, {loc.city} • PIN: {loc.pincode}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#b31a3c] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Select →
                  </span>
                </div>
              ))}

              {filteredLocations.length === 0 && (
                <div className="p-4 text-center bg-[#fff8f7] rounded-xl border border-[#e2bebf] text-xs text-[#5a4042] space-y-2">
                  <p>No exact match for "{searchQuery}".</p>
                  <form onSubmit={handleCustomSubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter PIN Code"
                      value={customPincode}
                      onChange={(e) => setCustomPincode(e.target.value)}
                      className="w-32 px-3 py-1.5 text-xs bg-white border border-[#e2bebf] rounded-lg"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#b31a3c] text-white font-bold text-xs rounded-lg hover:bg-[#92002a]"
                    >
                      Use "{searchQuery}"
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
