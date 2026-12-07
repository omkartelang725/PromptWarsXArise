import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import ToastContainer from './components/ToastContainer';
import AuthModal from './components/AuthModal';
import LoadingSpinner from './components/LoadingSpinner';

import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import ContentPage from './pages/ContentPage';
import CampaignsPage from './pages/CampaignsPage';
import CustomersPage from './pages/CustomersPage';
import OffersPage from './pages/OffersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import BusinessModelPage from './pages/BusinessModelPage';

function AppShell() {
  const { loading, business } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Starting MarketMate AI..." />
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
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
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <>
      <Layout activePage={activePage} onSelectPage={setActivePage}>
        {renderPage()}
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
