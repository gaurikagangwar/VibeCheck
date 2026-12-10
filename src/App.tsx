import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/SharedUI';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import {
  BrandOverviewPage,
  BrandSettingsPage,
  CampaignHistoryPage,
  ShortlistedCreatorsPage,
} from './pages/BrandOverviewPages';
import { CreateCampaignPage } from './pages/CreateCampaignPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { AnomalyDetectionPage } from './pages/AnomalyDetectionPage';
import { CollaborationFilterPage } from './pages/CollaborationFilterPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { ReviewerDashboardPage } from './pages/ReviewerDashboardPage';

const AppRouter: React.FC = () => {
  const { route, toasts, dismissToast } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'landing':
        return <LandingPage />;
      case 'auth':
        return <AuthPage />;
      case 'brand-overview':
        return (
          <AppShell>
            <BrandOverviewPage />
          </AppShell>
        );
      case 'brand-create':
        return (
          <AppShell>
            <CreateCampaignPage />
          </AppShell>
        );
      case 'brand-discover':
        return (
          <AppShell>
            <DiscoveryPage />
          </AppShell>
        );
      case 'brand-anomalies':
        return (
          <AppShell>
            <AnomalyDetectionPage />
          </AppShell>
        );
      case 'brand-round2':
        return (
          <AppShell>
            <CollaborationFilterPage />
          </AppShell>
        );
      case 'brand-shortlist':
        return (
          <AppShell>
            <ShortlistedCreatorsPage />
          </AppShell>
        );
      case 'brand-history':
        return (
          <AppShell>
            <CampaignHistoryPage />
          </AppShell>
        );
      case 'brand-settings':
        return (
          <AppShell>
            <BrandSettingsPage />
          </AppShell>
        );
      case 'creator-profile':
        return (
          <AppShell>
            <CreatorProfilePage />
          </AppShell>
        );
      case 'reviewer':
        return (
          <AppShell>
            <ReviewerDashboardPage />
          </AppShell>
        );
    }
  };

  return (
    <>
      {renderPage()}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
