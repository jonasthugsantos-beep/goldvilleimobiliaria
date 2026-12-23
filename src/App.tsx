import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider, useSettings } from './contexts/SettingsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingSocialButtons } from './components/FloatingSocialButtons';
import { LeadModal } from './components/LeadModal';
import { CinematicIntro } from './components/CinematicIntro';
import { HomePage } from './pages/HomePage';
import { Property, LeadInterest } from './types';

// Code-split secondary routes & heavy admin bundle for instant initial load
const PropertiesPage = lazy(() =>
  import('./pages/PropertiesPage').then((m) => ({ default: m.PropertiesPage }))
);
const PropertyDetailPage = lazy(() =>
  import('./pages/PropertyDetailPage').then((m) => ({ default: m.PropertyDetailPage }))
);
const DevelopmentsPage = lazy(() =>
  import('./pages/DevelopmentsPage').then((m) => ({ default: m.DevelopmentsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LandingPageView = lazy(() =>
  import('./pages/LandingPageView').then((m) => ({ default: m.LandingPageView }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const VirtualAssistant = lazy(() =>
  import('./components/VirtualAssistant').then((m) => ({ default: m.VirtualAssistant }))
);

const INTRO_SESSION_KEY = 'gv_intro_seen_v1';

const PageFallback: React.FC = () => (
  <div className="min-h-[60vh] bg-[#F8F9FB] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-[#C9A227]/30 border-t-[#C9A227] animate-spin" />
  </div>
);

function MainRouter() {
  const { settings } = useSettings();
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [leadModalOpen, setLeadModalOpen] = useState<boolean>(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | undefined>(undefined);
  const [selectedInterest, setSelectedInterest] = useState<LeadInterest>('visita');
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname === '/admin') return false;
    try {
      return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleIntroComplete = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage quota/privacy errors
    }
    setShowIntro(false);
  };

  const navigate = (path: string) => {
    const cleanPath = path.split('?')[0];
    window.history.pushState({}, '', path);
    setCurrentPath(cleanPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenLeadModal = (property?: Property, defaultInterest: LeadInterest = 'visita') => {
    setSelectedProperty(property);
    setSelectedInterest(defaultInterest);
    setLeadModalOpen(true);
  };

  const isLandingPage = currentPath.startsWith('/oferta/');
  const isAdminPage = currentPath === '/admin';
  const isPropertyDetailPage = currentPath.startsWith('/imovel/');

  let pageContent: React.ReactNode;

  if (currentPath === '/') {
    pageContent = <HomePage navigate={navigate} onOpenLeadModal={handleOpenLeadModal} />;
  } else if (currentPath === '/imoveis') {
    pageContent = <PropertiesPage navigate={navigate} onOpenLeadModal={handleOpenLeadModal} />;
  } else if (isPropertyDetailPage) {
    const slug = currentPath.replace('/imovel/', '');
    pageContent = (
      <PropertyDetailPage
        slug={slug}
        navigate={navigate}
        onOpenLeadModal={handleOpenLeadModal}
      />
    );
  } else if (currentPath === '/lancamentos') {
    pageContent = <DevelopmentsPage navigate={navigate} onOpenLeadModal={handleOpenLeadModal} />;
  } else if (currentPath === '/sobre') {
    pageContent = <AboutPage navigate={navigate} />;
  } else if (currentPath === '/contato') {
    pageContent = <ContactPage />;
  } else if (isLandingPage) {
    const slug = currentPath.replace('/oferta/', '');
    pageContent = <LandingPageView slug={slug} navigate={navigate} />;
  } else if (isAdminPage) {
    pageContent = <AdminPage navigate={navigate} />;
  } else {
    pageContent = <HomePage navigate={navigate} onOpenLeadModal={handleOpenLeadModal} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FB] text-[#0F172A] font-sans selection:bg-[#C9A227]/25 selection:text-[#0B1220]">
      {showIntro && !isAdminPage && (
        <CinematicIntro
          brandName={settings.commercialName || 'Gold Ville Imóveis'}
          onComplete={handleIntroComplete}
        />
      )}

      {!isLandingPage && !isAdminPage && <Navbar currentRoute={currentPath} navigate={navigate} />}

      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>{pageContent}</Suspense>
      </main>

      {!isLandingPage && !isAdminPage && <Footer navigate={navigate} />}

      {!isAdminPage && (
        <div className={isPropertyDetailPage ? 'hidden lg:block' : undefined}>
          <Suspense fallback={null}>
            <VirtualAssistant onNavigate={navigate} />
          </Suspense>
        </div>
      )}

      {!isAdminPage && (
        <FloatingSocialButtons
          hideOnMobile={isPropertyDetailPage}
          propertyCode={selectedProperty?.code}
          customMessage={
            selectedProperty
              ? `Olá, Edson! Gostaria de falar sobre o imóvel ${selectedProperty.title} (Cód: ${selectedProperty.code}) da Gold Ville Imóveis.`
              : undefined
          }
        />
      )}

      <LeadModal
        isOpen={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        propertyTitle={selectedProperty?.title}
        propertyId={selectedProperty?.id}
        propertyCode={selectedProperty?.code}
        defaultInterest={selectedInterest}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <MainRouter />
      </SettingsProvider>
    </AuthProvider>
  );
}
