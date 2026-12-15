import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { roleHome, loginPath } from './lib/access';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SeoManager } from './components/SeoManager';
import { MobileTabBar } from './components/MobileTabBar';
import { SessionNotice } from './components/SessionNotice';
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { ToastProvider } from './components/ui/toast';
import { GuideProvider } from './components/SpotlightGuide';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';

// Keep the landing page in the initial bundle and load other pages on demand.
import { Landing } from './pages/Landing';
// Overlays are fixed-position widgets, so defer them until after first paint.
const GlobalAiChatbot = React.lazy(() => import('./components/GlobalAiChatbot').then((page) => ({ default: page.GlobalAiChatbot })));
const CommandPalette = React.lazy(() => import('./components/CommandPalette').then((page) => ({ default: page.CommandPalette })));
const VoiceGuidePlayer = React.lazy(() => import('./components/VoiceGuidePlayer').then((page) => ({ default: page.VoiceGuidePlayer })));
const Login = React.lazy(() => import('./pages/Login').then((page) => ({ default: page.Login })));
const Register = React.lazy(() => import('./pages/Register').then((page) => ({ default: page.Register })));
const DocsViewer = React.lazy(() => import('./pages/DocsViewer').then((page) => ({ default: page.DocsViewer })));
const DocsLive = React.lazy(() => import('./pages/DocsLive'));
const AboutUs = React.lazy(() => import('./pages/AboutUs').then((page) => ({ default: page.AboutUs })));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy').then((page) => ({ default: page.PrivacyPolicy })));
const TermsOfService = React.lazy(() => import('./pages/TermsOfService').then((page) => ({ default: page.TermsOfService })));
const NotFound = React.lazy(() => import('./pages/NotFound').then((page) => ({ default: page.NotFound })));
const AppWorkspace = React.lazy(() => import('./pages/AppWorkspace').then((page) => ({ default: page.AppWorkspace })));
const BuyerCatalog = React.lazy(() => import('./pages/BuyerCatalog').then((page) => ({ default: page.BuyerCatalog })));
const DataExplorer = React.lazy(() => import('./pages/DataExplorer').then((page) => ({ default: page.DataExplorer })));
const SecurityLab = React.lazy(() => import('./pages/SecurityLab').then((page) => ({ default: page.SecurityLab })));
const ArchitectureViewer = React.lazy(() => import('./pages/ArchitectureViewer').then((page) => ({ default: page.ArchitectureViewer })));
const PresentationMode = React.lazy(() => import('./pages/PresentationMode').then((page) => ({ default: page.PresentationMode })));
const PitchDeck3D = React.lazy(() => import('./pages/PitchDeck3D').then((page) => ({ default: page.PitchDeck3D })));
const AuditReport = React.lazy(() => import('./pages/AuditReport').then((page) => ({ default: page.AuditReport })));
const AdminPanel = React.lazy(() => import('./pages/AdminPanel').then((page) => ({ default: page.AdminPanel })));
const ProgrammaticLandingPage = React.lazy(() => import('./pages/ProgrammaticLandingPage'));
const TradeIntelligenceHub = React.lazy(() => import('./pages/TradeIntelligenceHub').then((page) => ({ default: page.TradeIntelligenceHub })));
const FloorDesk = React.lazy(() => import('./pages/FloorDesk').then((page) => ({ default: page.FloorDesk })));
const GrowthDesk = React.lazy(() => import('./pages/GrowthDesk').then((page) => ({ default: page.GrowthDesk })));

const SupplyChainNexus = React.lazy(() => import('./pages/SupplyChainNexus').then((page) => ({ default: page.SupplyChainNexus })));
const Ecosystem = React.lazy(() => import('./pages/Ecosystem').then((page) => ({ default: page.Ecosystem })));
const ServiceSurface = React.lazy(() => import('./pages/ServiceSurface').then((page) => ({ default: page.ServiceSurface })));
const Profile = React.lazy(() => import('./pages/Profile').then((page) => ({ default: page.Profile })));

const RouteAlias: React.FC<{ to?: string }> = ({ to }) => {
  const { user, isLoading } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (isLoading) return <div className="min-h-72" aria-busy="true" />;
  if (!user) {
    const intended = to ? `${to}${search}${hash}` : `${pathname}${search}${hash}`;
    return <Navigate to={loginPath(intended)} replace />;
  }
  const target = to || roleHome(user.role);
  return <Navigate to={`${target}${search}${hash}`} replace />;
};

const HashAnchorScroll: React.FC = () => {
  const { pathname, hash, key } = useLocation();

  React.useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    let attempts = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const scrollToAnchor = () => {
      let id: string;
      try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (attempts++ < 30) retryTimer = setTimeout(scrollToAnchor, 50);
    };

    const frame = requestAnimationFrame(scrollToAnchor);
    return () => {
      cancelAnimationFrame(frame);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [pathname, hash, key]);

  return null;
};

const PageLoader: React.FC = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6" role="status" aria-busy="true" aria-label="Loading page">
      <object
        data={reduce ? '/brand/logo.svg' : '/brand/logo-launch.svg'}
        type="image/svg+xml"
        aria-hidden="true"
        className="h-44 w-44 pointer-events-none"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
};

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
    <AuthProvider>
      <ToastProvider>
      <BrowserRouter>
        <GuideProvider>
        <HashAnchorScroll />
        <SeoManager />
        <AppShell />
        </GuideProvider>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
    </MotionConfig>
  );
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isDeck3D = pathname === '/pitch-deck';
  const hasTabBar = Boolean(user) && !isDeck3D;

  React.useEffect(() => {
    document.documentElement.classList.toggle('has-tabbar', hasTabBar);
    return () => document.documentElement.classList.remove('has-tabbar');
  }, [hasTabBar]);

  const withPageLoader = (element: React.ReactNode) => (
    <React.Suspense fallback={<PageLoader />}>
      {element}
    </React.Suspense>
  );
  const programmaticPage = (kind: 'location' | 'sector' | 'feature' | 'product') => (
    withPageLoader(<ProgrammaticLandingPage kind={kind} />)
  );

  return (
    <div style={{ backgroundColor: 'var(--color-paper)' }} className={`${hasTabBar ? 'has-tabbar' : ''} ${isDeck3D ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'} flex flex-col text-slate-800 dark:text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300 transition-colors duration-200`}>
      <div className={`${isDeck3D ? 'w-full h-full overflow-hidden' : 'w-full max-w-[1920px] mx-auto 2xl:shell-rails min-h-screen'} flex flex-col`}>
          {!isDeck3D && (
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
            >
              Skip to content
            </a>
          )}
          {!isDeck3D && <Navbar />}
          {!isDeck3D && <SessionNotice />}
          <main id="main-content" className={isDeck3D ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1'}>
            <PageErrorBoundary>
            <PageTransition>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/services/producers" element={withPageLoader(<ServiceSurface service="producers" />)} />
              <Route path="/services/license" element={withPageLoader(<ServiceSurface service="license" />)} />
              <Route path="/services/buyers" element={withPageLoader(<ServiceSurface service="buyers" />)} />
              <Route path="/about" element={withPageLoader(<AboutUs />)} />
              <Route path="/privacy" element={withPageLoader(<PrivacyPolicy />)} />
              <Route path="/terms" element={withPageLoader(<TermsOfService />)} />
              <Route path="/docs" element={withPageLoader(<DocsLive />)} />
              <Route path="/docs/guide" element={withPageLoader(<DocsViewer />)} />
              <Route path="/login" element={withPageLoader(<Login />)} />
              <Route path="/register" element={withPageLoader(<Register />)} />
              <Route path="/presentation" element={withPageLoader(<PresentationMode />)} />
              <Route path="/pitch-deck" element={withPageLoader(<PitchDeck3D />)} />
              <Route path="/pitchdeck" element={<Navigate to="/pitch-deck" replace />} />
              <Route path="/intelligence" element={withPageLoader(<ProtectedRoute requiredRole={["factory_owner","licensed_exporter","compliance_auditor"]}><TradeIntelligenceHub /></ProtectedRoute>)} />
              <Route path="/nexus" element={withPageLoader(<ProtectedRoute requiredRole={["factory_owner","licensed_exporter","compliance_auditor"]}><SupplyChainNexus /></ProtectedRoute>)} />
              <Route path="/not-found" element={withPageLoader(<NotFound />)} />
              <Route path="/locations/:slug" element={programmaticPage('location')} />
              <Route path="/sectors/:slug" element={programmaticPage('sector')} />
              <Route path="/features/:slug" element={programmaticPage('feature')} />
              <Route path="/products/:slug" element={programmaticPage('product')} />

              {/* Protected Exporter & Importer Workspaces */}
              <Route
                path="/app"
                element={withPageLoader(<ProtectedRoute requiredRole={['factory_owner']}><AppWorkspace /></ProtectedRoute>)}
              />
              <Route
                path="/ecosystem"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer', 'new_exporter', 'licensed_exporter', 'factory_owner', 'verified_buyer', 'compliance_auditor', 'admin']}><Ecosystem /></ProtectedRoute>)}
              />
              <Route
                path="/profile"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer', 'new_exporter', 'licensed_exporter', 'factory_owner', 'verified_buyer', 'compliance_auditor', 'admin']}><Profile /></ProtectedRoute>)}
              />
              <Route
                path="/dealroom"
                element={withPageLoader(<ProtectedRoute requiredRole={['factory_owner','licensed_exporter']}><AppWorkspace defaultMode="dealroom" /></ProtectedRoute>)}
              />
              <Route
                path="/buyers"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','new_exporter','licensed_exporter','factory_owner','verified_buyer','compliance_auditor']}><BuyerCatalog /></ProtectedRoute>)}
              />
              <Route
                path="/floor"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','licensed_exporter','factory_owner','admin','compliance_auditor']}><FloorDesk /></ProtectedRoute>)}
              />
              <Route
                path="/growth"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','new_exporter','licensed_exporter','factory_owner','admin','compliance_auditor']}><GrowthDesk /></ProtectedRoute>)}
              />
              <Route
                path="/data"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','new_exporter','licensed_exporter','factory_owner','compliance_auditor']}><DataExplorer /></ProtectedRoute>)}
              />
              <Route
                path="/security"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','new_exporter','licensed_exporter','factory_owner','compliance_auditor']}><SecurityLab /></ProtectedRoute>)}
              />
              <Route
                path="/architecture"
                element={withPageLoader(<ProtectedRoute requiredRole={['producer','new_exporter','licensed_exporter','factory_owner','verified_buyer','compliance_auditor']}><ArchitectureViewer /></ProtectedRoute>)}
              />

              {/* Protected Admin & Governance Routes */}
              <Route
                path="/admin"
                element={withPageLoader(<ProtectedRoute requiredRole="admin"><AdminPanel /></ProtectedRoute>)}
              />
              <Route
                path="/audit"
                element={withPageLoader(<ProtectedRoute requiredRole={['factory_owner','verified_buyer','compliance_auditor']}><AuditReport /></ProtectedRoute>)}
              />

              {/* Route Aliases & Deep-Link Fallbacks */}
              <Route path="/catalog" element={<RouteAlias to="/buyers" />} />
              <Route path="/dashboard" element={<RouteAlias />} />
              <Route path="/hs-search" element={<Navigate to="/features/hs-classification" replace />} />
              <Route path="/carbon-audit" element={<Navigate to="/features/cbam-audit" replace />} />

              {/* 404 Catch-All Page */}
              <Route path="*" element={withPageLoader(<NotFound />)} />
            </Routes>
            </PageTransition>
            </PageErrorBoundary>
          </main>
          {!isDeck3D && !user && <Footer />}
          <React.Suspense fallback={null}>
            {!isDeck3D && <GlobalAiChatbot />}
            <CommandPalette />
            {!isDeck3D && <VoiceGuidePlayer />}
          </React.Suspense>
          {!isDeck3D && <MobileTabBar />}
          {hasTabBar && <div className="h-[calc(3.5rem+env(safe-area-inset-bottom,0px))] md:hidden" aria-hidden="true" />}
      </div>
    </div>
  );
};

export default App;
