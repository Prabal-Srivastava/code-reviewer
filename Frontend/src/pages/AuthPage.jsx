import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, ArrowRight, Lock, Mail, ArrowLeft } from 'lucide-react';

export default function AuthPage({ isSignUp }) {
  const { loginSession, showToast, setDarkMode } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const targetEndpoint = isSignUp ? 'signup' : 'login';
    try {
      const response = await fetch(`http://localhost:8000/api/auth/${targetEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Identity confirmation challenge failed.');
      }

      // Establishes token variables globally across state contexts
      loginSession(data.email, data.token);
      showToast(isSignUp ? 'Workspace profile created successfully!' : 'Session established successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <div className="w-full max-w-md p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-xl space-y-6 relative">
        
        {/* Back Button */}
        <button
          className="absolute top-4 left-4 flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition bg-transparent border-none p-0 cursor-pointer"
        >
          <ArrowLeft size={16} /> Back
        </button>
        
        {/* Top Decorative Title Cluster Header Block */}
        <div className="text-center space-y-2">
          <div className="inline-block p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/40 text-purple-600 dark:text-purple-400 rounded-2xl">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            {isSignUp ? 'Create Cloud Workspace' : 'Initialize User Session'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Multi-User Isolated Automated Optimization Hub
          </p>
        </div>

        {/* Input Interactive Form Fields Collection */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Email Endpoint Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Mail size={16} />
              </span>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-purple-500 dark:focus:border-purple-400 transition-colors"
                placeholder="operator@system.io"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Secure Access Cryptokey Pass
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                <Lock size={16} />
              </span>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-purple-500 dark:focus:border-purple-400 transition-colors"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          {/* Execution Submit Control Action Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-2 py-3 bg-purple-600 hover:bg-purple-500 dark:bg-purple-600 dark:hover:bg-purple-500 text-white font-bold text-sm rounded-xl transition duration-150 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Validating Cryptographic Handshakes...' : isSignUp ? 'Provision Direct Workspace Account' : 'Authenticate Session Matrix'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* View Selection Toggle Subtext Control Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800/60">
          {isSignUp ? (
            <p>
              Already registered in database?{' '}
              <button 
                type="button"
                onClick={() => setDarkMode(prev => prev)} // Placeholder trigger if layout routes are active
                className="text-purple-600 dark:text-purple-400 font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
              >
                Access Login Node
              </button>
            </p>
          ) : (
            <p>
              New deployment team member?{' '}
              <button 
                type="button"
                className="text-purple-600 dark:text-purple-400 font-bold hover:underline bg-transparent border-none p-0 cursor-pointer"
              >
                Request Automated Signup Account
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}