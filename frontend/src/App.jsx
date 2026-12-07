import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ToastContainer from './components/ToastContainer';
import AuthModal from './components/AuthModal';
import LoadingSpinner from './components/LoadingSpinner';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const CampaignsPage = lazy(() => import('./pages/CampaignsPage'));
const CustomersPage = lazy(() => import('./pages/CustomersPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const BusinessModelPage = lazy(() => import('./pages/BusinessModelPage'));

const VALID_PAGES = new Set([
  'dashboard',
  'profile',
  'content',
  'campaigns',
  'customers',
  'offers',
  'analytics',
  'business-model',
]);

function readHashPage() {
  const hash = window.location.hash.replace('#', '');
  return VALID_PAGES.has(hash) ? hash : 'dashboard';
}

function AppShell() {
  const { loading, business } = useAuth();
  const [activePage, setActivePage] = useState(readHashPage);

  useEffect(() => {
    function onHashChange() {
      setActivePage(readHashPage());
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page) => {
    const next = VALID_PAGES.has(page) ? page : 'dashboard';
    window.location.hash = next;
    setActivePage(next);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <LoadingSpinner label="Opening MarketMate AI..." />
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case 'profile':
        return <ProfilePage />;
      case 'content':
        return <ContentPage />;
      case 'campaigns':
        return <CampaignsPage />;
      case 'customers':
        return <CustomersPage />;
      case 'offers':
        return <OffersPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'business-model':
        return <BusinessModelPage />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <>
      <Layout activePage={activePage} onSelectPage={navigate}>
        <Suspense fallback={<LoadingSpinner label="Loading view..." />}>
          {renderPage()}
        </Suspense>
      </Layout>
      <AuthModal forceOpen={!business} />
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
