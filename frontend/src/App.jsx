import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ToastContainer from './components/ToastContainer';
import AuthModal from './components/AuthModal';
import LoadingSkeleton from './components/LoadingSkeleton';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const CampaignsPage = lazy(() => import('./pages/CampaignsPage'));
const CustomersPage = lazy(() => import('./pages/CustomersPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const BusinessModelPage = lazy(() => import('./pages/BusinessModelPage'));

const VALID_PATHS = new Set([
  '/',
  '/about',
  '/dashboard',
  '/profile',
  '/content',
  '/campaigns',
  '/customers',
  '/offers',
  '/analytics',
]);

function normalizeRoute(rawPath) {
  if (!rawPath) return '/';
  const cleaned = rawPath.startsWith('#') ? `/${rawPath.slice(1)}` : rawPath;
  if (cleaned === '/business-model') return '/about';
  return VALID_PATHS.has(cleaned) ? cleaned : '/';
}

function readCurrentRoute() {
  if (window.location.hash) {
    return normalizeRoute(window.location.hash);
  }
  return normalizeRoute(window.location.pathname);
}

function AppShell() {
  const { loading, business } = useAuth();
  const [activePath, setActivePath] = useState(readCurrentRoute);

  useEffect(() => {
    const onPopOrHash = () => setActivePath(readCurrentRoute());
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, []);

  const navigate = useCallback((target) => {
    const next = normalizeRoute(target.startsWith('/') ? target : `/${target}`);
    if (window.location.pathname !== next || window.location.hash) {
      window.history.pushState({}, '', next);
    }
    setActivePath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-6">
        <div className="w-full max-w-3xl">
          <LoadingSkeleton label="Opening MarketMate AI..." rows={3} />
        </div>
      </div>
    );
  }

  if (activePath === '/') {
    return (
      <>
        <Suspense fallback={<LoadingSkeleton label="Loading MarketMate AI..." rows={3} />}>
          <LandingPage onNavigate={navigate} />
        </Suspense>
        <AuthModal />
        <ToastContainer />
      </>
    );
  }

  if (activePath === '/about' && !business) {
    return (
      <>
        <Suspense fallback={<LoadingSkeleton label="Loading Business Model..." rows={3} />}>
          <BusinessModelPage standalone onNavigate={navigate} />
        </Suspense>
        <AuthModal />
        <ToastContainer />
      </>
    );
  }

  const renderWorkspacePage = () => {
    switch (activePath) {
      case '/dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case '/profile':
        return <ProfilePage />;
      case '/content':
        return <ContentPage />;
      case '/campaigns':
        return <CampaignsPage />;
      case '/customers':
        return <CustomersPage />;
      case '/offers':
        return <OffersPage />;
      case '/analytics':
        return <AnalyticsPage />;
      case '/about':
        return <BusinessModelPage onNavigate={navigate} />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <>
      <Layout activePath={activePath} onSelectPage={navigate}>
        <Suspense fallback={<LoadingSkeleton label="Loading view..." rows={3} />}>
          {renderWorkspacePage()}
        </Suspense>
      </Layout>
      <AuthModal />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ToastProvider>
  );
}
