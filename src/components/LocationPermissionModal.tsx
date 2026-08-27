import React, { useState } from 'react';
import { locationService } from '../services/locationService';
import { UserLocation } from '../types';

interface LocationPermissionModalProps {
  isOpen: boolean;
  onLocationResolved: (location: UserLocation | null) => void;
  onOpenManualPicker: () => void;
  onDismiss: () => void;
}

export const LocationPermissionModal: React.FC<LocationPermissionModalProps> = ({
  isOpen,
  onLocationResolved,
  onOpenManualPicker,
  onDismiss,
}) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAllowLocation = async () => {
    setIsDetecting(true);
    setErrorMessage(null);
    try {
      const loc = await locationService.requestBrowserLocation();
      setIsDetecting(false);
      onLocationResolved(loc);
    } catch (err: any) {
      setIsDetecting(false);
      console.warn('Geolocation permission error or timeout:', err);
      setErrorMessage(
        'Unable to retrieve GPS coordinates. You can select your area manually to find nearby healthcare facilities.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#fff8f7] w-full max-w-md rounded-3xl border border-[#e2bebf] shadow-2xl overflow-hidden p-6 sm:p-8 text-center space-y-6 animate-in zoom-in-95 duration-200">
        {/* Location Pin Icon in Traditional Vaidya Mithra Theme */}
        <div className="mx-auto w-20 h-20 rounded-2xl bg-[#ffe9e9] border border-[#e2bebf] flex items-center justify-center text-[#b31a3c] shadow-xs">
          <span className="material-symbols-outlined text-4xl fill">location_on</span>
        </div>

        {/* Heading & Purpose */}
        <div className="space-y-2">
          <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#261819] tracking-tight">
            Find healthcare near you
          </h2>
          <p className="font-['Be_Vietnam_Pro'] text-sm text-[#5a4042] leading-relaxed">
            Vaidya Mithra uses your location to show nearby government hospitals, PHCs, CHCs, and public healthcare services.
          </p>
        </div>

        {/* Service Highlights Box */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#e2bebf] text-left text-xs text-[#5a4042] space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#261819]">
            <span className="material-symbols-outlined text-sm text-[#b31a3c]">verified_user</span>
            Location enables:
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <span className="flex items-center gap-1">
              <span className="text-[#006a42] font-bold">✓</span> Nearby PHCs & CHCs
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#006a42] font-bold">✓</span> Specialist OPDs
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#006a42] font-bold">✓</span> Distances & Directions
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#006a42] font-bold">✓</span> Jan Aushadhi Kendras
            </span>
          </div>
        </div>

        {/* Error Notification if Denied/Timeout */}
        {errorMessage && (
          <div className="p-3 bg-[#ffdad6]/60 border border-[#ba1a1a]/40 rounded-xl text-left text-xs text-[#93000a] space-y-1">
            <div className="font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">info</span>
              GPS Access Not Granted
            </div>
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3 pt-2">
          <button
            onClick={handleAllowLocation}
            disabled={isDetecting}
            className="w-full py-3.5 bg-[#b31a3c] text-white font-['Plus_Jakarta_Sans'] font-bold text-sm rounded-xl hover:bg-[#92002a] active:scale-98 transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {isDetecting ? (
              <>
                <span className="animate-spin material-symbols-outlined text-lg">progress_activity</span>
                Finding your location...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-lg">my_location</span>
                Allow Location
              </>
            )}
          </button>

          <button
            onClick={onOpenManualPicker}
            className="w-full py-3 bg-white border border-[#e2bebf] text-[#5a4042] hover:text-[#261819] hover:bg-[#fff0f0] font-['Be_Vietnam_Pro'] font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base text-[#b31a3c]">edit_location_alt</span>
            Enter Location Manually
          </button>

          <button
            onClick={() => {
              locationService.setPermissionState('denied');
              onDismiss();
            }}
            className="text-xs text-[#8e7071] hover:text-[#261819] transition-colors py-1 block w-full"
          >
            Don't Allow for now
          </button>
        </div>

        {/* Privacy Note */}
        <div className="pt-2 border-t border-[#e2bebf]/60 text-[11px] text-[#8e7071] flex items-center justify-center gap-1.5">
          <span className="material-symbols-outlined text-xs text-[#006a42]">lock</span>
          <span>Used only for healthcare discovery. Never shared or continuously tracked.</span>
        </div>
      </div>
    </div>
  );
};
