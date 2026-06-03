import React, { createContext, useContext, useState, useEffect } from 'react';
import ToastContainer from '../components/Toast';

const AppContext = createContext();

// ─── Session persistence helpers ───────────────────────────────────────────
const SESSION_KEY = 'saas_file_session';

function loadFileSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || {};
  } catch {
    return {};
  }
}

function saveFileSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // storage quota exceeded – fail silently
  }
}

export function AppProvider({ children }) {
  // Initialize user profile object cleanly from active browser storage dumps
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saas_user')) || null;
    } catch {
      return null;
    }
  });

  // Dark mode active state detection
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('saas_theme') === 'dark');

  // High-frequency stacked toast message queues notification container array
  const [toasts, setToasts] = useState([]);

  // ─── Persistent file-session state ────────────────────────────────────────
  // Stores per-user: activeTab, report per tab, RAG indexed files & chat history
  const [fileSession, setFileSession] = useState(() => loadFileSession());

  // Flush to localStorage whenever session changes
  useEffect(() => {
    saveFileSession(fileSession);
  }, [fileSession]);

  // Wipe session data on logout so next user starts clean
  const clearFileSession = () => {
    setFileSession({});
    localStorage.removeItem(SESSION_KEY);
  };

  // ─── Scoped session helpers (keyed by user email) ─────────────────────────
  const getUserSession = () => {
    if (!user?.email) return {};
    return fileSession[user.email] || {};
  };

  const updateUserSession = (patch) => {
    if (!user?.email) return;
    setFileSession(prev => ({
      ...prev,
      [user.email]: { ...(prev[user.email] || {}), ...patch }
    }));
  };

  // Sync Tailwind document tree wrapper root classes with application theme status
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('saas_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('saas_theme', 'light');
    }
  }, [darkMode]);

  // Unified notifications stack pusher interface
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Modern session establishment pipeline mapper
  const loginSession = (email, token) => {
    const userData = { email, token };
    setUser(userData);
    localStorage.setItem('saas_user', JSON.stringify(userData));
    localStorage.setItem('devops_session_token', token);
    localStorage.setItem('devops_session_user', email);
    showToast('Successfully authenticated into cloud node!', 'success');
  };

  // Cache profile data returned by the API so components don't re-fetch unnecessarily
  const updateProfile = (profileData) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, profile: { ...(prev.profile || {}), ...profileData } };
      localStorage.setItem('saas_user', JSON.stringify(updated));
      return updated;
    });
  };

  // Modern session disposal engine mapper
  const logout = () => {
    setUser(null);
    clearFileSession();
    localStorage.removeItem('saas_user');
    localStorage.removeItem('devops_session_token');
    localStorage.removeItem('devops_session_user');
    showToast('Session access tokens terminated securely.', 'info');
  };

  // Backwards-compatible legacy wrappers to guarantee components won't break if they reference old aliases
  const login = (userData) => loginSession(userData.email, userData.token);

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        loginSession,
        updateProfile,
        darkMode,
        setDarkMode,
        toasts,
        showToast,
        getUserSession,
        updateUserSession,
      }}
    >
      {children}
      <ToastContainer />
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
