import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Users, FileText, Bug, Activity, LogOut,
  RefreshCw, Search, Trash2, ChevronLeft, ChevronRight,
  TrendingUp, BarChart2, User, Clock, Terminal, AlertTriangle,
  CheckCircle, Sun, Moon, Zap,
} from 'lucide-react';
import { apiFetch } from '../utils/apiFetch';
import { useApp } from '../context/AppContext';

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = 'amber' }) {
  const colors = {
    amber:  'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/50',
    yellow: 'bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50',
    orange: 'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/50',
    emerald:'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50',
  };
  return (
    <div className={`p-5 rounded-2xl border ${colors[color]} flex items-center gap-4`}>
      <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 shadow-sm">{icon}</div>
      <div>
        <div className="text-2xl font-extrabold">{value}</div>
        <div className="text-xs font-semibold opacity-80">{label}</div>
        {sub && <div className="text-[11px] opacity-60 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

// ── Score bar ─────────────────────────────────────────────────────────────────
function ScoreBar({ label, count, max }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
        <span>{label}</span><span>{count}</span>
      </div>
      <div className="w-full h-2 bg-amber-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
      </div>
    </div>
  );
}

// ── File type badge ───────────────────────────────────────────────────────────
const FILE_TYPE_COLORS = {
  docker:    'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  terraform: 'bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400',
  jenkins:   'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  ansible:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  yaml:      'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
  code:      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};
function Badge({ type }) {
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${FILE_TYPE_COLORS[type] || FILE_TYPE_COLORS.code}`}>{type}</span>;
}

// ── Pagination row ────────────────────────────────────────────────────────────
function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)}
        className="p-2 rounded-lg border border-amber-200 dark:border-slate-700 disabled:opacity-40 hover:bg-amber-50 dark:hover:bg-slate-800 transition text-amber-600 dark:text-amber-400">
        <ChevronLeft size={14} />
      </button>
      <span className="text-xs text-slate-500">Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => onPage(page + 1)}
        className="p-2 rounded-lg border border-amber-200 dark:border-slate-700 disabled:opacity-40 hover:bg-amber-50 dark:hover:bg-slate-800 transition text-amber-600 dark:text-amber-400">
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard({ admin, onAdminLogout }) {
  const { darkMode, setDarkMode } = useApp();
  const [tab, setTab] = useState('analytics');

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPages, setUsersPages] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsPages, setReviewsPages] = useState(1);
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const auth = { token: admin.token };

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try { setStats(await apiFetch('/api/admin/stats', auth)); }
    catch { /* empty state */ } finally { setStatsLoading(false); }
  }, [admin.token]);

  const fetchUsers = useCallback(async (page = 1, search = '') => {
    setUsersLoading(true);
    try {
      const d = await apiFetch(`/api/admin/users?${new URLSearchParams({ page, limit: 15, search })}`, auth);
      setUsers(d.users); setUsersTotal(d.total); setUsersPage(d.page); setUsersPages(d.pages);
    } catch { /* noop */ } finally { setUsersLoading(false); }
  }, [admin.token]);

  const fetchReviews = useCallback(async (page = 1, email = '') => {
    setReviewsLoading(true);
    try {
      const d = await apiFetch(`/api/admin/reviews?${new URLSearchParams({ page, limit: 15, email })}`, auth);
      setReviews(d.reviews); setReviewsTotal(d.total); setReviewsPage(d.page); setReviewsPages(d.pages);
    } catch { /* noop */ } finally { setReviewsLoading(false); }
  }, [admin.token]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { if (tab === 'users')   fetchUsers(1, ''); }, [tab, fetchUsers]);
  useEffect(() => { if (tab === 'reviews') fetchReviews(1, ''); }, [tab, fetchReviews]);

  const handleDeleteUser = async (email) => {
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(email)}`, { method: 'DELETE', ...auth });
      fetchUsers(usersPage, userSearch); fetchStats();
    } catch { /* noop */ } finally { setDeleteConfirm(null); }
  };

  const NAV = [
    { id: 'analytics', label: 'Analytics',    icon: <BarChart2 size={15} /> },
    { id: 'users',     label: 'Users',         icon: <Users size={15} /> },
    { id: 'reviews',   label: 'Reviews',       icon: <FileText size={15} /> },
    { id: 'profile',   label: 'Admin Profile', icon: <User size={15} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-amber-50/40 dark:bg-slate-950 text-slate-900 dark:text-white">

      {/* Header */}
      <header className="h-14 px-6 flex items-center justify-between border-b border-amber-200 dark:border-amber-900/40 bg-white dark:bg-slate-900 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500">
            <ShieldCheck size={16} className="text-white" />
          </div>
          <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
            Admin Portal
          </span>
          <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            <Zap size={9} /> LIVE
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 hidden sm:block font-mono">{admin.email}</span>
          <button onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-600 dark:text-amber-400 hover:opacity-80 transition border border-amber-200 dark:border-slate-700">
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button onClick={onAdminLogout}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:opacity-80 transition">
            <LogOut size={12} /> Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-48 flex-shrink-0 border-r border-amber-200 dark:border-amber-900/30 bg-white dark:bg-slate-900 p-3 space-y-1">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition ${
                tab === n.id
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md shadow-amber-400/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:text-amber-700 dark:hover:text-amber-400'
              }`}>
              {n.icon}{n.label}
            </button>
          ))}

          {/* Sidebar footer */}
          <div className="pt-4 mt-4 border-t border-amber-100 dark:border-amber-900/30">
            <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30">
              <div className="text-[9px] font-bold uppercase tracking-wider text-amber-500 mb-0.5">Platform</div>
              <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">AI Code Reviewer</div>
              <div className="text-[9px] text-slate-400">Admin Console v1.0</div>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {tab === 'analytics' && <AnalyticsTab stats={stats} loading={statsLoading} onRefresh={fetchStats} />}
          {tab === 'users' && (
            <UsersTab users={users} total={usersTotal} page={usersPage} pages={usersPages}
              search={userSearch} setSearch={setUserSearch} loading={usersLoading}
              onSearch={() => fetchUsers(1, userSearch)}
              onPage={p => fetchUsers(p, userSearch)}
              onDelete={email => setDeleteConfirm(email)} />
          )}
          {tab === 'reviews' && (
            <ReviewsTab reviews={reviews} total={reviewsTotal} page={reviewsPage} pages={reviewsPages}
              search={reviewSearch} setSearch={setReviewSearch} loading={reviewsLoading}
              onSearch={() => fetchReviews(1, reviewSearch)}
              onPage={p => fetchReviews(p, reviewSearch)} />
          )}
          {tab === 'profile' && <AdminProfileTab admin={admin} />}
        </main>
      </div>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-200 dark:border-amber-900/40 p-6 max-w-sm w-full shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/30">
                  <AlertTriangle size={18} className="text-rose-500" />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-white">Delete User?</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                This will permanently remove <span className="font-bold text-slate-900 dark:text-white">{deleteConfirm}</span> and all their reviews and RAG data. This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end pt-1">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:opacity-80 transition">
                  Cancel
                </button>
                <button onClick={() => handleDeleteUser(deleteConfirm)}
                  className="px-4 py-2 text-sm font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition shadow-sm">
                  Delete User
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab({ stats, loading, onRefresh }) {
  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-400">
      <div className="p-4 rounded-2xl bg-amber-100 dark:bg-amber-950/30">
        <RefreshCw size={24} className="animate-spin text-amber-500" />
      </div>
      <span className="text-sm font-semibold">Loading live analytics...</span>
    </div>
  );
  if (!stats) return (
    <div className="text-center py-32 text-slate-400 space-y-3">
      <AlertTriangle size={36} className="mx-auto opacity-40" />
      <p className="text-sm font-medium">Could not load analytics.</p>
      <button onClick={onRefresh} className="text-sm font-bold text-amber-600 hover:underline">Retry</button>
    </div>
  );

  const maxDist = Math.max(...(stats.scoreDistribution?.map(d => d.count) || [1]));
  const maxType = stats.reviewsByType ? Math.max(...Object.values(stats.reviewsByType)) : 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart2 size={20} className="text-amber-500" /> Platform Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Live data from MongoDB — refreshed on demand</p>
        </div>
        <button onClick={onRefresh}
          className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/40 bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 transition">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users size={20} />}    label="Total Users"     value={stats.totalUsers}      color="amber" />
        <StatCard icon={<FileText size={20} />} label="Total Reviews"   value={stats.totalReviews}    color="yellow" />
        <StatCard icon={<Bug size={20} />}      label="Bugs Caught"     value={stats.totalBugsCaught} color="orange" />
        <StatCard icon={<Activity size={20} />} label="Active Today"    value={stats.activeToday}
          sub={`Avg score ${stats.avgScore}/100`} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Reviews by type */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 p-5 space-y-4 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal size={14} className="text-amber-500" /> Reviews by File Type
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.reviewsByType || {}).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
              <ScoreBar key={type} label={type} count={count} max={maxType} />
            ))}
            {!Object.keys(stats.reviewsByType || {}).length && <p className="text-xs text-slate-400">No reviews yet.</p>}
          </div>
        </div>

        {/* Score distribution */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 p-5 space-y-4 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp size={14} className="text-orange-500" /> Score Distribution
          </h3>
          <div className="space-y-3">
            {(stats.scoreDistribution || []).map((d, i) => (
              <ScoreBar key={i} label={`Score ${d.range}`} count={d.count} max={maxDist} />
            ))}
            {!(stats.scoreDistribution || []).length && <p className="text-xs text-slate-400">No data yet.</p>}
          </div>
        </div>
      </div>

      {/* Signup chart */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 p-5 space-y-4 shadow-sm">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock size={14} className="text-emerald-500" /> Signups — Last 7 Days
        </h3>
        {!(stats.recentSignups || []).length
          ? <p className="text-xs text-slate-400">No signups in the last 7 days.</p>
          : (
            <div className="flex items-end gap-2 h-24">
              {stats.recentSignups.map((s, i) => {
                const max = Math.max(...stats.recentSignups.map(x => x.count));
                const pct = max > 0 ? (s.count / max) * 100 : 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">{s.count}</span>
                    <div className="w-full rounded-t-lg bg-gradient-to-t from-amber-500 to-yellow-400 transition-all"
                      style={{ height: `${Math.max(pct, 4)}%` }} />
                    <span className="text-[9px] text-slate-400 truncate w-full text-center">{s.date?.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )
        }
      </div>
    </div>
  );
}

// ── Users Tab ─────────────────────────────────────────────────────────────────
function UsersTab({ users, total, page, pages, search, setSearch, loading, onSearch, onPage, onDelete }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users size={20} className="text-amber-500" /> Users
            <span className="text-sm font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400">{total}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">All registered platform accounts</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSearch()}
              placeholder="Search by email..."
              className="pl-8 pr-4 py-2 text-xs rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400 w-52" />
          </div>
          <button onClick={onSearch}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:opacity-90 transition shadow-sm">
            Search
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 overflow-hidden shadow-sm">
        {loading
          ? <div className="py-16 flex items-center justify-center gap-2 text-slate-400 text-sm"><RefreshCw size={16} className="animate-spin text-amber-500" /> Loading users...</div>
          : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-amber-100 dark:border-amber-900/20 bg-amber-50/60 dark:bg-amber-950/10">
                {['User', 'Role', 'Company', 'Reviews', 'Joined', ''].map((h, i) => (
                  <th key={i} className={`text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500 ${i > 0 && i < 4 ? (i >= 3 ? 'text-center' : 'hidden md:table-cell') : ''} ${i === 4 ? 'hidden md:table-cell' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0
                ? <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">No users found.</td></tr>
                : users.map((u, i) => (
                  <tr key={i} className="border-b border-slate-50 dark:border-slate-800/40 hover:bg-amber-50/40 dark:hover:bg-amber-950/10 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-xs font-extrabold flex-shrink-0 shadow-sm">
                          {u.email?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white text-xs">{u.fullName || '—'}</div>
                          <div className="text-[10px] text-slate-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hidden md:table-cell">{u.role || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hidden lg:table-cell">{u.company || '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">{u.reviewCount ?? 0}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 hidden md:table-cell">{u.registeredAt || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => onDelete(u.email)}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} onPage={onPage} />
    </div>
  );
}

// ── Reviews Tab ───────────────────────────────────────────────────────────────
function ReviewsTab({ reviews, total, page, pages, search, setSearch, loading, onSearch, onPage }) {
  const scoreColor = s => s >= 80 ? 'text-emerald-600 dark:text-emerald-400' : s >= 60 ? 'text-blue-600 dark:text-blue-400' : s >= 40 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText size={20} className="text-orange-500" /> Reviews
            <span className="text-sm font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400">{total}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">All AI-generated code review reports</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSearch()}
              placeholder="Filter by email..."
              className="pl-8 pr-4 py-2 text-xs rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400 w-52" />
          </div>
          <button onClick={onSearch}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:opacity-90 transition shadow-sm">
            Filter
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 overflow-hidden shadow-sm">
        {loading
          ? <div className="py-16 flex items-center justify-center gap-2 text-slate-400 text-sm"><RefreshCw size={16} className="animate-spin text-amber-500" /> Loading reviews...</div>
          : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-amber-100 dark:border-amber-900/20 bg-amber-50/60 dark:bg-amber-950/10">
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500">File</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500 hidden md:table-cell">User</th>
                <th className="text-center px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500">Score</th>
                <th className="text-center px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500 hidden sm:table-cell">Issues</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500 hidden lg:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0
                ? <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">No reviews found.</td></tr>
                : reviews.map((r, i) => (
                  <tr key={i} className="border-b border-slate-50 dark:border-slate-800/40 hover:bg-amber-50/40 dark:hover:bg-amber-950/10 transition">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><Badge type={r.fileType} /><span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[140px]" title={r.fileName}>{r.fileName}</span></div></td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hidden md:table-cell truncate max-w-[160px]">{r.userEmail}</td>
                    <td className="px-4 py-3 text-center"><span className={`text-sm font-extrabold ${scoreColor(r.overallScore)}`}>{r.overallScore ?? '—'}</span></td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">{r.issueCount > 0 ? <span className="text-xs font-bold text-rose-500">{r.issueCount}</span> : <CheckCircle size={13} className="text-emerald-500 mx-auto" />}</td>
                    <td className="px-4 py-3 text-xs text-slate-400 hidden lg:table-cell">{r.createdAt ? new Date(r.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={page} pages={pages} onPage={onPage} />
    </div>
  );
}

// ── Admin Profile Tab ─────────────────────────────────────────────────────────
function AdminProfileTab({ admin }) {
  return (
    <div className="max-w-md space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <User size={20} className="text-amber-500" /> Admin Profile
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Current session details</p>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-900/30 p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-2xl font-extrabold shadow-lg shadow-amber-400/20">
            {admin.email?.[0]?.toUpperCase()}
          </div>
          <div>
            <div className="font-extrabold text-slate-900 dark:text-white text-base">Administrator</div>
            <div className="text-sm text-slate-400 font-mono">{admin.email}</div>
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 mt-1">
              <ShieldCheck size={10} /> Admin · Full Access
            </span>
          </div>
        </div>
        <div className="border-t border-amber-100 dark:border-amber-900/30 pt-4 space-y-3">
          {[
            ['Access Level', 'Full Platform Access'],
            ['Session Duration', '8-hour JWT'],
            ['Role Claim', 'admin'],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between items-center text-sm">
              <span className="text-slate-500 dark:text-slate-400 font-medium">{label}</span>
              <span className="font-bold text-slate-900 dark:text-white">{val}</span>
            </div>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500 mb-1">Active Session Token</div>
          <p className="text-[11px] font-mono text-slate-400 break-all line-clamp-2">{admin.token}</p>
        </div>
      </div>
    </div>
  );
}
