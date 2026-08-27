import React from 'react';
import { UserLocation, LanguageCode } from '../types';
import { NearbyHospitalsComponent } from '../components/NearbyHospitalsComponent';

interface HospitalsViewProps {
  onNavigate: (view: string) => void;
  language: LanguageCode;
  userLocation?: UserLocation | null;
  onOpenManualLocation?: () => void;
  onOpenLocationPermission?: () => void;
}

export const HospitalsView: React.FC<HospitalsViewProps> = ({
  onNavigate,
  language,
  userLocation = null,
  onOpenManualLocation = () => {},
  onOpenLocationPermission = () => {},
}) => {
  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 animate-in fade-in duration-150">
      {/* Title */}
      <div>
        <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#261819] mb-1">
          Government Hospitals & Healthcare Facilities
        </h1>
        <p className="font-['Be_Vietnam_Pro'] text-sm sm:text-base text-[#5a4042]">
          Locate empanelled public hospitals, primary health centers, pharmacies, and diagnostic hubs with accurate distance calculation.
        </p>
      </div>

      {/* Main Nearby Component with Map & Radius */}
      <NearbyHospitalsComponent
        userLocation={userLocation}
        onOpenManualLocation={onOpenManualLocation}
        onOpenLocationPermission={onOpenLocationPermission}
        onNavigate={onNavigate}
        language={language}
      />
    </div>
  );
};
