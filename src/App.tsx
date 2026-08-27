import React, { useState, useEffect } from 'react';
import { User, PatientProfile, LanguageCode, UserLocation } from './types';
import { dataStore, SEED_PATIENTS, SEED_USERS } from './services/dataStore';
import { locationService } from './services/locationService';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileNav } from './components/MobileNav';
import { LoginModal } from './components/LoginModal';
import { QRModal } from './components/QRModal';
import { QRScannerModal } from './components/QRScannerModal';
import { LocationPermissionModal } from './components/LocationPermissionModal';
import { ManualLocationModal } from './components/ManualLocationModal';
import { DoctorDashboardView } from './views/DoctorDashboardView';
import { PatientDashboardView } from './views/PatientDashboardView';
import { HospitalAdminDashboardView } from './views/HospitalAdminDashboardView';
import { HospitalsView } from './views/HospitalsView';
import { SpecialistsView } from './views/SpecialistsView';
import { HealthJourneyView } from './views/HealthJourneyView';
import { ReportSaathiView } from './views/ReportSaathiView';
import { SchemesView } from './views/SchemesView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    return dataStore.getCurrentUser() || SEED_USERS[0]; // Defaults to Sita Devi (PATIENT)
  });

  const [currentPatient, setCurrentPatient] = useState<PatientProfile>(() => {
    return dataStore.getPatientById('pat_sita_001') || SEED_PATIENTS[0];
  });

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [seniorMode, setSeniorMode] = useState<boolean>(false);

  // User Location State
  const [userLocation, setUserLocation] = useState<UserLocation | null>(() => {
    return locationService.getUserLocation();
  });

  // Modals
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [locationPermissionModalOpen, setLocationPermissionModalOpen] = useState(false);
  const [manualLocationModalOpen, setManualLocationModalOpen] = useState(false);

  // Selected Lab Param for Report Saathi
  const [activeLabParam, setActiveLabParam] = useState<{
    name: string;
    value: number | string;
    unit: string;
    range: string;
  } | undefined>(undefined);

  // Location Permission Check on Initial App Entry
  useEffect(() => {
    const initializeLocation = async () => {
      const storedLocation = locationService.getUserLocation();
      const perm = await locationService.checkExistingPermission();

      if (storedLocation) {
        setUserLocation(storedLocation);
        return;
      }

      if (perm === 'granted') {
        try {
          const loc = await locationService.requestBrowserLocation();
          setUserLocation(loc);
        } catch {
          // If browser fails, fallback to default or manual
        }
      } else if (perm === 'prompt') {
        // Show the Vaidya Mithra "Find healthcare near you" card on first-time entry after a brief splash delay
        const timer = setTimeout(() => {
          setLocationPermissionModalOpen(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    };

    initializeLocation();
  }, []);

  // Senior mode class effect on document body
  useEffect(() => {
    if (seniorMode) {
      document.body.classList.add('senior-mode');
    } else {
      document.body.classList.remove('senior-mode');
    }
  }, [seniorMode]);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReportSaathi = (labParam?: {
    name: string;
    value: number | string;
    unit: string;
    range: string;
  }) => {
    setActiveLabParam(labParam);
    setCurrentView('report-saathi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScanResolved = (data: { patient: PatientProfile }) => {
    setCurrentPatient(data.patient);
    if (currentUser?.role === 'DOCTOR') {
      setCurrentView('dashboard');
    } else {
      setCurrentView('journey');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    dataStore.logout();
    const defaultPatientUser = SEED_USERS[0];
    dataStore.loginAs(defaultPatientUser);
    setCurrentUser(defaultPatientUser);
    setCurrentView('dashboard');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#fff8f7] text-[#261819] font-['Be_Vietnam_Pro'] antialiased selection:bg-[#ffdadb] selection:text-[#b31a3c] ${seniorMode ? 'senior-mode' : ''}`}>
      {/* Universal Header */}
      <Header
        currentUser={currentUser}
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={handleLogout}
        language={language}
        onLanguageChange={setLanguage}
        seniorMode={seniorMode}
        onSeniorModeToggle={setSeniorMode}
        userLocation={userLocation}
        onOpenManualLocation={() => setManualLocationModalOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-grow pb-24 md:pb-12">
        {/* Role-Based Dashboard View */}
        {(currentView === 'dashboard' || currentView === 'home') && (
          <>
            {currentUser.role === 'DOCTOR' && (
              <DoctorDashboardView
                currentUser={currentUser}
                onNavigate={handleNavigate}
                language={language}
              />
            )}

            {(currentUser.role === 'HOSPITAL_ADMIN' ||
              currentUser.role === 'PHARMACIST' ||
              currentUser.role === 'PG_DOCTOR' ||
              currentUser.role === 'RECEPTIONIST') && (
              <HospitalAdminDashboardView
                currentUser={currentUser}
                onNavigate={handleNavigate}
                language={language}
              />
            )}

            {currentUser.role === 'PATIENT' && (
              <PatientDashboardView
                currentUser={currentUser}
                onNavigate={handleNavigate}
                language={language}
                userLocation={userLocation}
                onOpenManualLocation={() => setManualLocationModalOpen(true)}
                onOpenLocationPermission={() => setLocationPermissionModalOpen(true)}
              />
            )}
          </>
        )}

        {/* Public & Auxiliary Views */}
        {currentView === 'hospitals' && (
          <HospitalsView
            onNavigate={handleNavigate}
            language={language}
            userLocation={userLocation}
            onOpenManualLocation={() => setManualLocationModalOpen(true)}
            onOpenLocationPermission={() => setLocationPermissionModalOpen(true)}
          />
        )}

        {currentView === 'specialists' && (
          <SpecialistsView
            onNavigate={handleNavigate}
            language={language}
            userLocation={userLocation}
            onOpenManualLocation={() => setManualLocationModalOpen(true)}
            onOpenLocationPermission={() => setLocationPermissionModalOpen(true)}
          />
        )}

        {currentView === 'journey' && (
          <HealthJourneyView
            patient={currentPatient}
            currentUser={currentUser}
            onOpenQR={() => setQrModalOpen(true)}
            onOpenReportSaathi={handleOpenReportSaathi}
            language={language}
          />
        )}

        {currentView === 'report-saathi' && (
          <ReportSaathiView
            initialParam={activeLabParam}
            language={language}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'schemes' && (
          <SchemesView
            onNavigate={handleNavigate}
            language={language}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation */}
      <MobileNav
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {/* Modals */}
      <LocationPermissionModal
        isOpen={locationPermissionModalOpen}
        onLocationResolved={(loc) => {
          if (loc) setUserLocation(loc);
          setLocationPermissionModalOpen(false);
        }}
        onOpenManualPicker={() => {
          setLocationPermissionModalOpen(false);
          setManualLocationModalOpen(true);
        }}
        onDismiss={() => setLocationPermissionModalOpen(false)}
      />

      <ManualLocationModal
        isOpen={manualLocationModalOpen}
        onClose={() => setManualLocationModalOpen(false)}
        onLocationSelected={(loc) => {
          setUserLocation(loc);
        }}
      />

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCurrentView('dashboard');
          const matchingPatient = dataStore.getPatients().find((p) => p.name.includes(user.name.split(' ')[0]));
          if (matchingPatient) setCurrentPatient(matchingPatient);
        }}
        language={language}
      />

      <QRModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        patient={currentPatient}
        onPatientUpdated={setCurrentPatient}
      />

      <QRScannerModal
        isOpen={scannerModalOpen}
        onClose={() => setScannerModalOpen(false)}
        currentUser={currentUser}
        onScanResolved={handleScanResolved}
      />
    </div>
  );
}

