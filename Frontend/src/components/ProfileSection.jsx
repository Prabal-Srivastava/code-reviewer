import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, Shield, Key, Building, Save, RefreshCw, Layers, ChevronDown } from 'lucide-react';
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

export default function ProfileSection() {
  const { user, updateProfile, showToast } = useApp();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    fullName: '',
    company: '',
    role: '',
    email: '',
    registeredAt: '',
  });

  // Fetch fresh profile from the API on mount
  useEffect(() => {
    if (!user?.token) {
      showToast('Session expired. Please login again.', 'error');
      setLoading(false);
      return;
    }

    apiFetch('/api/auth/profile', { token: user.token })
      .then(data => {
        setProfile(data);
        // Keep AppContext cache in sync so other components see the same data
        updateProfile(data);
      })
      .catch(() => {
        // API unavailable — fall back to whatever is cached in context
        if (user.profile) setProfile({ ...user.profile, email: user.email });
        showToast('Could not refresh profile — showing cached data.', 'error');
      })
      .finally(() => setLoading(false));
  }, [user?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!user?.token) {
      showToast('Session expired. Please login again.', 'error');
      return;
    }
    if (!profile.fullName.trim()) {
      showToast('Full name cannot be empty.', 'error');
      return;
    }

    setSaving(true);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'POST',
        token: user.token,
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          company:  profile.company.trim(),
          role:     profile.role,
        }),
      });
      // Persist the update to AppContext so the rest of the app reflects it immediately
      updateProfile({ fullName: profile.fullName.trim(), company: profile.company.trim(), role: profile.role });
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
        <RefreshCw size={16} className="animate-spin text-purple-500" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">

      {/* Identity Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 text-center space-y-4 shadow-sm">
        <div className="w-20 h-20 bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mx-auto border border-purple-200 dark:border-purple-900/50">
          <User size={36} />
        </div>
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            {profile.fullName || 'Cloud Operator'}
          </h3>
          <p className="text-xs text-purple-500 dark:text-purple-400 font-semibold mt-0.5">
            {profile.role || 'DevOps Engineer'}
          </p>
          <p className="text-xs text-slate-400 font-mono mt-0.5">{profile.email}</p>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-left">
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Security Ring</span>
            <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 mt-0.5">
              <Shield size={12} /> Level 1 Root
            </span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Member Since</span>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mt-0.5">
              {profile.registeredAt || '—'}
            </span>
          </div>
        </div>

        {profile.company && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Building size={12} />
            <span>{profile.company}</span>
          </div>
        )}
      </div>

      {/* Editable Form */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Layers size={16} className="text-purple-500" /> Account Settings
        </h4>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={profile.fullName}
                onChange={e => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 dark:text-slate-100"
                placeholder="Alex Mercer"
                required
              />
            </div>

            {/* Company */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Company / Organisation
              </label>
              <div className="relative">
                <Building size={14} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={profile.company}
                  onChange={e => setProfile({ ...profile, company: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 dark:text-slate-100"
                  placeholder="SaaS Corp"
                />
              </div>
            </div>
          </div>

          {/* Role — same dropdown as Signup */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Your Role
            </label>
            <div className="relative">
              <select
                value={profile.role}
                onChange={e => setProfile({ ...profile, role: e.target.value })}
                className="w-full px-4 py-2 pr-10 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 dark:text-slate-100 appearance-none cursor-pointer"
              >
                {/* If the stored role doesn't match any option (legacy / custom), show it first */}
                {!ROLE_OPTIONS.find(o => o.value === profile.role) && profile.role && (
                  <option value={profile.role}>{profile.role}</option>
                )}
                {ROLE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* JWT info */}
          <div className="p-4 bg-purple-50/40 dark:bg-purple-950/10 border border-purple-100/50 dark:border-purple-900/30 rounded-xl flex items-start gap-3">
            <Key size={18} className="text-purple-500 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <h5 className="text-xs font-bold text-purple-950 dark:text-purple-300">Active Session Token</h5>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5 break-all line-clamp-1 opacity-80">
                {user?.token}
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
