import React from 'react';
import { useApp } from '../context/AppContext';
import { Sun, Moon, LogOut, Terminal } from 'lucide-react';
import Footer from './Footer'; // ← 1. Import the footer component

export default function Layout({ children, currentView, setView }) {
  const { user, logout, darkMode, setDarkMode } = useApp();

  return (
    // Updated tracking layers to use a flex column configuration for clean pinning
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      
      {/* Navigation Header */}
      <nav className="border-b border-purple-100 bg-white dark:bg-slate-900 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
            <div className="p-2 bg-purple-600 text-white rounded-lg">
              <Terminal size={20} />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
              AI Code Reviewer
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-purple-50 text-purple-700 dark:bg-slate-800 dark:text-slate-300 hover:opacity-80 transition"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {user.email}
                </span>
                <button
                  onClick={() => { logout(); setView('landing'); }}
                  className="flex items-center gap-1 text-sm bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 px-3 py-1.5 rounded-md hover:bg-rose-100 transition font-medium"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setView('login')} className="text-sm font-semibold text-blue-600 dark:text-blue-400 px-3 py-2">
                  Sign In
                </button>
                <button onClick={() => setView('signup')} className="text-sm font-semibold bg-purple-600 text-white px-4 py-2 rounded-md shadow-sm hover:bg-purple-700">
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main App Content View Wrapper */}
      {/* 💡 flex-grow ensures content fills available space, pushing footer to bottom */}
      <main className="flex-grow w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {children}
        </div>
      </main>

      {/* 🚀 2. Inject Footer Module here and pass route capabilities */}
      <Footer setView={setView} />
    </div>
  );
}