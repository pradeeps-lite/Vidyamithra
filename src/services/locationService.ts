import { UserLocation, LocationPermissionState, Hospital } from '../types';

const STORAGE_KEY_LOCATION = 'vm_user_location_v1';
const STORAGE_KEY_PERMISSION = 'vm_location_permission_v1';

// Default Indian Cities & Areas Database for Instant Manual Selection & Reverse Lookup
export const POPULAR_LOCATIONS = [
  {
    name: 'Hyderabad (Central / Abids)',
    city: 'Hyderabad',
    area: 'Abids / Sultan Bazar',
    state: 'Telangana',
    pincode: '500001',
    latitude: 17.3850,
    longitude: 78.4867,
  },
  {
    name: 'Gandipet / Financial District, Hyderabad',
    city: 'Hyderabad',
    area: 'Gandipet',
    state: 'Telangana',
    pincode: '500075',
    latitude: 17.3984,
    longitude: 78.3300,
  },
  {
    name: 'Secunderabad / Civil Hospital Area',
    city: 'Secunderabad',
    area: 'Rashtrapati Road',
    state: 'Telangana',
    pincode: '500003',
    latitude: 17.4399,
    longitude: 78.4983,
  },
  {
    name: 'Kukatpally, Hyderabad',
    city: 'Hyderabad',
    area: 'Kukatpally Housing Board',
    state: 'Telangana',
    pincode: '500072',
    latitude: 17.4938,
    longitude: 78.3995,
  },
  {
    name: 'Visakhapatnam (Collectorate / King George Area)',
    city: 'Visakhapatnam',
    area: 'Maharanipeta',
    state: 'Andhra Pradesh',
    pincode: '530002',
    latitude: 17.7088,
    longitude: 83.3038,
  },
  {
    name: 'Gajuwaka, Visakhapatnam',
    city: 'Visakhapatnam',
    area: 'Gajuwaka',
    state: 'Andhra Pradesh',
    pincode: '530026',
    latitude: 17.6897,
    longitude: 83.2104,
  },
  {
    name: 'Vijayawada (Old Government Hospital / Governorpet)',
    city: 'Vijayawada',
    area: 'Governorpet',
    state: 'Andhra Pradesh',
    pincode: '520002',
    latitude: 16.5062,
    longitude: 80.6480,
  },
  {
    name: 'Guntur (Government General Hospital)',
    city: 'Guntur',
    area: 'Kothapeta',
    state: 'Andhra Pradesh',
    pincode: '522001',
    latitude: 16.3067,
    longitude: 80.4365,
  },
  {
    name: 'Warangal (MGM Hospital Area)',
    city: 'Warangal',
    area: 'Mattewada',
    state: 'Telangana',
    pincode: '506002',
    latitude: 17.9689,
    longitude: 79.5941,
  },
  {
    name: 'Tirupati (RUIA Govt Hospital Area)',
    city: 'Tirupati',
    area: 'Alipiri Road',
    state: 'Andhra Pradesh',
    pincode: '517501',
    latitude: 13.6288,
    longitude: 79.4192,
  },
  {
    name: 'New Delhi (All India Institute Area)',
    city: 'New Delhi',
    area: 'Ansari Nagar',
    state: 'Delhi',
    pincode: '110029',
    latitude: 28.5672,
    longitude: 77.2100,
  },
  {
    name: 'Bengaluru (Victoria Hospital Area)',
    city: 'Bengaluru',
    area: 'Fort / Kalasipalya',
    state: 'Karnataka',
    pincode: '560002',
    latitude: 12.9629,
    longitude: 77.5753,
  },
];

// Comprehensive Seed Public Healthcare Facilities with Lat/Lng
export const PUBLIC_HEALTHCARE_FACILITIES: Hospital[] = [
  {
    id: 'hosp_gdh_01',
    name: 'Government District Hospital',
    type: 'District Hospital',
    distance: '2.1 km away',
    distanceKm: 2.1,
    address: 'Collectorate Junction, Health Complex, Hyderabad',
    city: 'Hyderabad',
    lat: 17.3912,
    lng: 78.4795,
    openHours: '24 Hours (OPD 8:30 AM - 2:00 PM)',
    status: 'Available',
    services: ['Radiology', 'Cardiology', 'Immunization', 'Ultrasound', 'Pathology Lab', 'Blood Bank', 'Emergency ICU'],
    specialties: ['Cardiology', 'General Medicine', 'Orthopedics', 'Pediatrics', 'Obstetrics & Gynecology'],
    phone: '040-23456789',
    isGovernment: true,
    emergencyAvailable: true,
    availableBeds: 48,
  },
  {
    id: 'hosp_phc_02',
    name: 'Primary Health Centre (PHC)',
    type: 'Primary Health Centre',
    distance: '1.4 km away',
    distanceKm: 1.4,
    address: 'Near Old Bus Stand, Ward 7, Gandipet',
    city: 'Hyderabad',
    lat: 17.3820,
    lng: 78.4690,
    openHours: '9:00 AM - 4:00 PM (Emergency 24/7)',
    status: 'Available',
    services: ['General Physician', 'Maternal Care', 'Vaccination', 'Basic Diagnostics', 'Free Pharmacy'],
    specialties: ['General Practice', 'Family Medicine', 'Community Health'],
    phone: '040-23451122',
    isGovernment: true,
    emergencyAvailable: false,
    availableBeds: 12,
  },
  {
    id: 'hosp_chc_04',
    name: 'Community Health Centre (CHC)',
    type: 'Community Health Centre',
    distance: '3.6 km away',
    distanceKm: 3.6,
    address: 'Kukatpally Main Rd, Opp Sub-Post Office',
    city: 'Hyderabad',
    lat: 17.4110,
    lng: 78.4520,
    openHours: '8:00 AM - 6:00 PM',
    status: 'Available',
    services: ['Dental', 'Eye Care', 'Physiotherapy', 'Maternity Ward', 'X-Ray Unit', 'DOTS Centre'],
    specialties: ['Dentistry', 'Ophthalmology', 'Physiotherapy', 'Dermatology'],
    phone: '040-23114455',
    isGovernment: true,
    emergencyAvailable: false,
    availableBeds: 30,
  },
  {
    id: 'hosp_gmc_05',
    name: 'Government Medical College & Super-Specialty Hospital',
    type: 'Medical College',
    distance: '4.8 km away',
    distanceKm: 4.8,
    address: 'Afzal Gunj, High Court Road, Hyderabad',
    city: 'Hyderabad',
    lat: 17.3713,
    lng: 78.4735,
    openHours: '24 Hours Open (Emergency Trauma Care)',
    status: 'High Wait Time',
    services: ['Trauma ICU', 'Neurosurgery', 'Cardiovascular Surgery', 'Dialysis Unit', 'CT Scan & MRI', 'Burn Unit'],
    specialties: ['Neurosurgery', 'Cardiology', 'Nephrology', 'Oncology', 'Plastic Surgery'],
    phone: '040-24600121',
    isGovernment: true,
    emergencyAvailable: true,
    availableBeds: 120,
  },
  {
    id: 'hosp_cgh_03',
    name: 'City General Hospital (District Civil)',
    type: 'District Hospital',
    distance: '4.2 km away',
    distanceKm: 4.2,
    address: 'Civil Hospital Road, Secunderabad',
    city: 'Secunderabad',
    lat: 17.4410,
    lng: 78.5020,
    openHours: '24 Hours (OPD 9:00 AM - 1:00 PM)',
    status: 'High Wait Time',
    services: ['Emergency', 'Orthopedics', 'Pediatrics', 'Trauma Care', 'Dialysis', 'ENT', 'Eye Clinic'],
    specialties: ['Orthopedics', 'Pediatrics', 'General Surgery', 'Pulmonology'],
    phone: '040-27890123',
    isGovernment: true,
    emergencyAvailable: true,
    availableBeds: 18,
  },
  {
    id: 'hosp_pharma_06',
    name: 'Pradhan Mantri Jan Aushadhi Kendra (Govt Pharmacy)',
    type: 'Government Pharmacy',
    distance: '0.8 km away',
    distanceKm: 0.8,
    address: 'Shop 4, Civil Dispensary Complex, Station Road',
    city: 'Hyderabad',
    lat: 17.3890,
    lng: 78.4810,
    openHours: '8:00 AM - 9:00 PM (All 7 Days)',
    status: 'Available',
    services: ['Generic Medicines', 'Surgical Supplies', 'Insulin & Chronic Care', 'Free Distribution with Govt Rx'],
    specialties: ['Pharmacy & Essential Drugs', 'Ayush Medicines'],
    phone: '1800-180-8080',
    isGovernment: true,
    emergencyAvailable: false,
    availableBeds: 0,
  },
  {
    id: 'hosp_diag_07',
    name: 'National Health Mission Free Diagnostic Hub',
    type: 'Diagnostic Centre',
    distance: '1.9 km away',
    distanceKm: 1.9,
    address: 'Block B, District Medical Office Complex',
    city: 'Hyderabad',
    lat: 17.3940,
    lng: 78.4720,
    openHours: '7:30 AM - 4:30 PM (Sample Collection 8:00 AM - 12:00 PM)',
    status: 'Available',
    services: ['Digital X-Ray', 'Complete Blood Profile', 'Ultrasound Color Doppler', 'ECG', 'Thyroid Panel', 'HbA1c'],
    specialties: ['Pathology', 'Radiology & Imaging', 'Biochemistry'],
    phone: '040-23459988',
    isGovernment: true,
    emergencyAvailable: false,
    availableBeds: 0,
  },
];

// Haversine formula to compute great-circle distance in kilometers
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

export class LocationService {
  private currentLocation: UserLocation | null = null;
  private permissionState: LocationPermissionState = 'prompt';

  constructor() {
    this.loadPersistedState();
  }

  private loadPersistedState() {
    try {
      const storedPerm = localStorage.getItem(STORAGE_KEY_PERMISSION) as LocationPermissionState | null;
      if (storedPerm) {
        this.permissionState = storedPerm;
      }

      const storedLoc = localStorage.getItem(STORAGE_KEY_LOCATION);
      if (storedLoc) {
        this.currentLocation = JSON.parse(storedLoc);
      }
    } catch {
      // Ignore localStorage exceptions in private browsing
    }
  }

  public getPermissionState(): LocationPermissionState {
    return this.permissionState;
  }

  public getUserLocation(): UserLocation | null {
    return this.currentLocation;
  }

  public setPermissionState(state: LocationPermissionState) {
    this.permissionState = state;
    try {
      localStorage.setItem(STORAGE_KEY_PERMISSION, state);
    } catch {
      // Ignore
    }
  }

  public setUserLocation(location: UserLocation) {
    this.currentLocation = location;
    this.setPermissionState('granted');
    try {
      localStorage.setItem(STORAGE_KEY_LOCATION, JSON.stringify(location));
    } catch {
      // Ignore
    }
  }

  /**
   * Request native browser geolocation
   */
  public async requestBrowserLocation(): Promise<UserLocation> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        this.setPermissionState('unavailable');
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }

      this.setPermissionState('pending');

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const geoInfo = await this.reverseGeocode(latitude, longitude);

          const locationData: UserLocation = {
            latitude,
            longitude,
            city: geoInfo.city,
            area: geoInfo.area,
            state: geoInfo.state,
            pincode: geoInfo.pincode,
            formattedAddress: geoInfo.formattedAddress,
            isGPS: true,
            timestamp: Date.now(),
          };

          this.setUserLocation(locationData);
          resolve(locationData);
        },
        (error) => {
          console.warn('Geolocation error:', error.message);
          this.setPermissionState('denied');
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  }

  /**
   * Check if permission was already granted previously
   */
  public async checkExistingPermission(): Promise<LocationPermissionState> {
    if (this.currentLocation && this.permissionState === 'granted') {
      return 'granted';
    }

    if (navigator.permissions && navigator.permissions.query) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (result.state === 'granted') {
          this.permissionState = 'granted';
          return 'granted';
        } else if (result.state === 'denied') {
          this.permissionState = 'denied';
          return 'denied';
        }
      } catch {
        // Permissions query not supported for geolocation in some browsers
      }
    }

    return this.permissionState;
  }

  /**
   * Reverse geocode coordinates to Indian city/area name with fast fallback
   */
  public async reverseGeocode(
    lat: number,
    lng: number
  ): Promise<{ city: string; area: string; state: string; formattedAddress: string; pincode?: string }> {
    // 1. Check proximity against our standard Indian metro database
    let closestPreset = POPULAR_LOCATIONS[0];
    let minDistance = calculateHaversineDistance(
      lat,
      lng,
      closestPreset.latitude,
      closestPreset.longitude
    );

    for (const loc of POPULAR_LOCATIONS) {
      const dist = calculateHaversineDistance(lat, lng, loc.latitude, loc.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        closestPreset = loc;
      }
    }

    // If close (< 40km) to a known Indian center, return precise local metadata
    if (minDistance <= 40) {
      return {
        city: closestPreset.city,
        area: closestPreset.area,
        state: closestPreset.state,
        pincode: closestPreset.pincode,
        formattedAddress: `${closestPreset.area}, ${closestPreset.city}, ${closestPreset.state}`,
      };
    }

    // 2. Try OpenStreetMap Nominatim for international or non-preset coordinates
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en',
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        const address = data.address || {};
        const city =
          address.city ||
          address.town ||
          address.village ||
          address.state_district ||
          address.county ||
          closestPreset.city;
        const area =
          address.suburb ||
          address.neighbourhood ||
          address.residential ||
          address.road ||
          address.quarter ||
          city;
        const state = address.state || closestPreset.state;
        const pincode = address.postcode || closestPreset.pincode;

        return {
          city,
          area,
          state,
          pincode,
          formattedAddress: `${area}, ${city}, ${state}`,
        };
      }
    } catch {
      // Fallback
    }

    return {
      city: closestPreset.city,
      area: closestPreset.area,
      state: closestPreset.state,
      pincode: closestPreset.pincode,
      formattedAddress: `${closestPreset.area}, ${closestPreset.city}, ${closestPreset.state}`,
    };
  }

  /**
   * Search manual locations by text query (city, area, pincode)
   */
  public searchLocations(query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_LOCATIONS;

    return POPULAR_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.area.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q) ||
        (loc.pincode && loc.pincode.includes(q))
    );
  }

  /**
   * Apply user's manual location selection
   */
  public setManualLocation(loc: (typeof POPULAR_LOCATIONS)[0]): UserLocation {
    const locationData: UserLocation = {
      latitude: loc.latitude,
      longitude: loc.longitude,
      city: loc.city,
      area: loc.area,
      state: loc.state,
      pincode: loc.pincode,
      formattedAddress: `${loc.area}, ${loc.city}, ${loc.state}`,
      isGPS: false,
      timestamp: Date.now(),
    };

    this.setUserLocation(locationData);
    return locationData;
  }

  /**
   * Calculate distances for all healthcare facilities from user coordinates
   */
  public getFacilitiesWithDistance(
    userLocation: UserLocation | null,
    radiusKm: number | 'all' = 5,
    filterType: string = 'All'
  ): Hospital[] {
    const baseLat = userLocation?.latitude ?? 17.3850;
    const baseLng = userLocation?.longitude ?? 78.4867;

    const facilitiesWithCalculatedDistances = PUBLIC_HEALTHCARE_FACILITIES.map((facility) => {
      const fLat = facility.lat ?? (baseLat + 0.015);
      const fLng = facility.lng ?? (baseLng + 0.015);

      const distanceKm = calculateHaversineDistance(baseLat, baseLng, fLat, fLng);
      return {
        ...facility,
        distanceKm,
        distance: `${distanceKm.toFixed(1)} km away`,
      };
    });

    // Sort by nearest distance first
    facilitiesWithCalculatedDistances.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    // Filter by type & radius
    return facilitiesWithCalculatedDistances.filter((facility) => {
      const matchesType =
        filterType === 'All'
          ? true
          : filterType === 'PHC'
          ? facility.type === 'Primary Health Centre'
          : filterType === 'CHC'
          ? facility.type === 'Community Health Centre'
          : filterType === 'District Hospital'
          ? facility.type === 'District Hospital'
          : filterType === 'Medical College'
          ? facility.type === 'Medical College'
          : filterType === 'Pharmacy'
          ? facility.type === 'Government Pharmacy'
          : filterType === 'Diagnostic'
          ? facility.type === 'Diagnostic Centre'
          : true;

      const matchesRadius =
        radiusKm === 'all' || (facility.distanceKm !== undefined && facility.distanceKm <= radiusKm);

      return matchesType && matchesRadius;
    });
  }

  /**
   * Generate Google Maps directions URL
   */
  public getGoogleDirectionsUrl(
    destLat: number,
    destLng: number,
    originLat?: number,
    originLng?: number
  ): string {
    const origin =
      originLat !== undefined && originLng !== undefined
        ? `&origin=${originLat},${originLng}`
        : '';
    return `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}${origin}&travelmode=driving`;
  }
}

export const locationService = new LocationService();
