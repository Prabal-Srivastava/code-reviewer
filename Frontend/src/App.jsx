import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import SecurityPage from './pages/SecurityPage';
import PricingPage from './pages/PricingPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import FloatingChatbot from './components/FloatingChatbot';

const ADMIN_SESSION_KEY = 'admin_session';

function AppContent() {
  const { user } = useApp();
  const [view, setView] = useState(user ? 'dashboard' : 'landing');

  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY)) || null; }
    catch { return null; }
  });

  useEffect(() => {
    if (user && !admin) setView('dashboard');
  }, [user, admin]);

  const handleAdminLogin = (data) => {
    setAdmin(data);
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(data));
  };

  const handleAdminLogout = () => {
    setAdmin(null);
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setView('landing');
  };

  // Admin dashboard — renders completely outside the normal Layout
  if (admin?.token && admin?.role === 'admin') {
    return <AdminDashboard admin={admin} onAdminLogout={handleAdminLogout} />;
  }

  // Admin login — also outside Layout (has its own full-page background)
  if (view === 'admin') {
    return <AdminLogin setView={setView} onAdminLogin={handleAdminLogin} />;
  }

  const renderView = () => {
    switch (view) {
      case 'landing':   return <Landing setView={setView} />;
      case 'login':     return <Login setView={setView} />;
      case 'signup':    return <Signup setView={setView} />;
      case 'dashboard': return user ? <Dashboard setView={setView} /> : <Signup setView={setView} />;
      case 'about':     return <AboutPage setView={setView} />;
      case 'features':  return <FeaturesPage setView={setView} />;
      case 'security':  return <SecurityPage setView={setView} />;
      case 'pricing':   return <PricingPage setView={setView} />;
      default:          return <Landing setView={setView} />;
    }
  };

  return (
    <>
      <Layout currentView={view} setView={setView}>
        {renderView()}
      </Layout>
      <FloatingChatbot />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
