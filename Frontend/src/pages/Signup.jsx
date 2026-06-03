import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Eye, EyeOff, ArrowLeft, UserPlus, ChevronDown } from 'lucide-react';
import { apiFetch } from '../utils/apiFetch';

const ROLE_OPTIONS = [
  { value: 'Student',                    label: '🎓 Student' },
  { value: 'DevOps Engineer',            label: '⚙️ DevOps Engineer' },
  { value: 'Site Reliability Engineer',  label: '🔧 Site Reliability Engineer' },
  { value: 'Cloud Architect',            label: '☁️ Cloud Architect' },
  { value: 'Software Engineer',          label: '💻 Software Engineer' },
  { value: 'Security Engineer',          label: '🔒 Security Engineer' },
  { value: 'Platform Engineer',          label: '🏗️ Platform Engineer' },
  { value: 'Data Engineer',              label: '📊 Data Engineer' },
  { value: 'ML Engineer',                label: '🤖 ML Engineer' },
  { value: 'Tech Lead',                  label: '🚀 Tech Lead' },
  { value: 'Engineering Manager',        label: '📋 Engineering Manager' },
  { value: 'Freelancer / Consultant',    label: '🌐 Freelancer / Consultant' },
  { value: 'Other',                      label: '🔹 Other' },
];

export default function Signup({ setView }) {
  const { loginSession, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Student');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=(.*[A-Z]))(?=.*[0-9]).{8,}$/;

    if (!fullName.trim()) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!passwordRegex.test(password)) {
      showToast('Password must be 8+ characters with at least one uppercase letter and one number.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName: fullName.trim(), role }),
      });
      loginSession(data.email, data.token);
      setView('dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-md mx-auto mt-12 p-8 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-purple-100 dark:border-slate-800 relative"
    >
      <button
        onClick={() => setView('landing')}
        className="absolute top-4 left-4 flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* Icon badge */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.35, type: 'spring', stiffness: 200 }}
        className="flex justify-center mb-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
          <UserPlus size={26} className="text-white" />
        </div>
      </motion.div>

      <h2 className="text-2xl font-bold mb-1 text-center text-slate-900 dark:text-white">Create Account</h2>
      <p className="text-sm text-blue-600 text-center mb-6 dark:text-blue-400 font-medium">Join AI Code Reviewer — it's free to start</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            placeholder="Alex Mercer"
            required
          />
        </motion.div>

        {/* Role */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Your Role</label>
          <div className="relative">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-3 pr-10 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition appearance-none cursor-pointer"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </motion.div>

        {/* Email */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.35 }}
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            placeholder="you@example.com"
            required
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.37, duration: 0.35 }}
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 pr-10 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.44, duration: 0.35 }}
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPass ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 pr-10 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              placeholder="Re-enter your password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPass(!showConfirmPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
            >
              {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.51, duration: 0.35 }}
        >
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3 bg-purple-600 text-white rounded-lg font-bold shadow-md shadow-purple-600/20 hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus size={16} /> Create Account
              </>
            )}
          </motion.button>
        </motion.div>
      </form>

      <p className="mt-5 text-xs text-center text-slate-500">
        Already have an account?{' '}
        <span
          onClick={() => setView('login')}
          className="text-purple-600 dark:text-purple-400 font-bold cursor-pointer hover:underline transition"
        >
          Login
        </span>
      </p>
    </motion.div>
  );
}