import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck, Lock, Eye, Server, Key, AlertTriangle,
  CheckCircle, FileSearch, RefreshCw, ArrowRight,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const pillars = [
  {
    icon: <Lock size={22} className="text-purple-500" />,
    title: 'Encryption at Rest & in Transit',
    desc: 'All data in transit is protected by TLS 1.3. Data at rest is encrypted using AES-256. Encryption keys are rotated quarterly and managed via a dedicated KMS.',
  },
  {
    icon: <Eye size={22} className="text-blue-500" />,
    title: 'Zero Data Retention on Code',
    desc: 'Code submitted for review is processed entirely in-memory. Payloads are discarded within 60 seconds of response delivery and never written to disk or logs.',
  },
  {
    icon: <Server size={22} className="text-emerald-500" />,
    title: 'Isolated Review Sandboxes',
    desc: 'Each review request runs in an isolated container with no network access and no shared state. Cross-tenant data leakage is architecturally impossible.',
  },
  {
    icon: <Key size={22} className="text-amber-500" />,
    title: 'Credential Security',
    desc: 'Passwords are hashed with bcrypt (cost factor 14). We never store plaintext credentials. Session tokens are short-lived JWTs signed with RS256.',
  },
  {
    icon: <AlertTriangle size={22} className="text-rose-500" />,
    title: 'Threat Detection & Rate Limiting',
    desc: 'Adaptive rate limiting, anomaly detection, and IP reputation scoring protect all API endpoints. Suspicious activity triggers automatic account lockout.',
  },
  {
    icon: <RefreshCw size={22} className="text-indigo-500" />,
    title: 'Continuous Penetration Testing',
    desc: 'We conduct quarterly third-party penetration tests and run automated DAST scans on every deployment. All findings are remediated within 72 hours.',
  },
];

const certifications = [
  { label: 'SOC 2 Type II', desc: 'Annual audit covering security, availability, and confidentiality trust service criteria.' },
  { label: 'OWASP Compliant', desc: 'All endpoints are hardened against the OWASP Top 10 vulnerability categories.' },
  { label: 'GDPR Ready', desc: 'Data processing agreements available. EU data residency option for enterprise plans.' },
  { label: 'ISO 27001 Aligned', desc: 'Information security management practices aligned with ISO 27001 controls.' },
];

const scanCapabilities = [
  'SQL Injection (SQLi)',
  'Cross-Site Scripting (XSS)',
  'Insecure Direct Object References',
  'Broken Authentication patterns',
  'Sensitive data exposure',
  'Security misconfiguration',
  'Hardcoded secrets & API keys',
  'Vulnerable dependencies (CVE)',
  'Command injection vectors',
  'Path traversal vulnerabilities',
  'Insecure deserialization',
  'Broken access control',
];

export default function SecurityPage({ setView }) {
  return (
    <div className="max-w-5xl mx-auto space-y-20 py-4">

      {/* Hero */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="text-center space-y-5"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
          <ShieldCheck size={12} /> Security Infrastructure
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Security is not a{' '}
          <span className="bg-gradient-to-r from-emerald-500 to-blue-600 bg-clip-text text-transparent">
            feature — it's the foundation
          </span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Every layer of our platform is designed with security as the default. Your code never leaves a secure boundary, and your data is never used for anything beyond delivering your review.
        </p>
      </motion.div>

      {/* Trust badges */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={1}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {certifications.map((cert, i) => (
          <div
            key={i}
            className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm text-center space-y-2"
          >
            <div className="w-8 h-8 mx-auto flex items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
              <CheckCircle size={16} className="text-emerald-500" />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white">{cert.label}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{cert.desc}</p>
          </div>
        ))}
      </motion.div>

      {/* Security Pillars */}
      <div className="space-y-6">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={2}
          className="text-2xl font-bold text-slate-900 dark:text-white text-center"
        >
          Platform security pillars
        </motion.h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {pillars.map((pillar, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={i * 0.12 + 2.5}
              className="flex gap-4 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                {pillar.icon}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{pillar.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{pillar.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Scan Capabilities */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={4}
        className="space-y-6"
      >
        <div className="flex items-center gap-3">
          <FileSearch size={20} className="text-purple-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">What we scan for</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {scanCapabilities.map((cap, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 + 0.5 }}
              className="flex items-center gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300"
            >
              <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
              {cap}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Responsible Disclosure */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={5}
        className="p-6 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl flex gap-4"
      >
        <AlertTriangle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">Responsible Disclosure</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Found a security vulnerability? We operate a responsible disclosure program. Report issues to{' '}
            <span className="font-semibold text-amber-700 dark:text-amber-400">security@aicodereview.io</span>.
            We acknowledge all reports within 24 hours and provide a fix timeline within 48 hours. We do not pursue legal action against good-faith researchers.
          </p>
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={6}
        className="text-center p-10 bg-gradient-to-br from-emerald-600 to-blue-600 rounded-3xl shadow-xl"
      >
        <h2 className="text-2xl font-extrabold text-white mb-3">Your code deserves enterprise-grade protection</h2>
        <p className="text-emerald-100 mb-6 text-sm">Start reviewing securely — free tier available, no credit card needed.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('signup')}
            className="px-6 py-3 bg-white text-emerald-700 font-bold rounded-xl shadow hover:bg-emerald-50 transition"
          >
            Create Account
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('pricing')}
            className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl border border-white/20 hover:bg-white/20 transition flex items-center gap-2 justify-center"
          >
            View Pricing <ArrowRight size={14} />
          </motion.button>
        </div>
      </motion.div>

    </div>
  );
}
