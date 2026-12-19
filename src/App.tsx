import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { Chatbot } from './components/Chatbot';
import { HomePage } from './pages/HomePage';
import { RecoverPage } from './pages/RecoverPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { SimulationPage } from './pages/SimulationPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';

const AppShell: React.FC = () => {
  const { page, navigate, t } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'recover':
        return <RecoverPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'analysis':
        return <AnalysisPage />;
      case 'simulation':
        return <SimulationPage />;
      case 'pricing':
        return <PricingPage />;
      case 'about':
        return <AboutPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <footer
        className="border-t py-6 px-4 sm:px-6 lg:px-8 mt-12"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} SmartPower CairoEnergy · {t('Downtown Cairo, Egypt', 'وسط البلد، القاهرة، مصر')}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t('Home', 'الرئيسية')}
            </button>
            <button
              type="button"
              onClick={() => navigate('recover')}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t('Recover Email', 'استعادة الإيميل')}
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t('Dashboard', 'لوحة التحكم')}
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:underline cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t('About', 'عن المنصة')}
            </button>
          </div>
        </div>
      </footer>
      <Toast />
      <Chatbot />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
