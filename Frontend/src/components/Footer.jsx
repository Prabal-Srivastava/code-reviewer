import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ShieldCheck, X, Lock, FileText } from 'lucide-react';

// Modal component for Privacy Protocol and Terms of Service
function LegalModal({ type, onClose }) {
  const isPrivacy = type === 'privacy';

  const content = isPrivacy ? {
    title: 'Privacy Protocol',
    icon: <Lock size={20} className="text-purple-500" />,
    sections: [
      {
        heading: 'Data We Collect',
        body: 'We collect your email address and hashed credentials at account creation. During active sessions, we process the code files you submit for review. No source code is stored permanently — all review payloads are discarded within 60 seconds of response delivery.',
      },
      {
        heading: 'How We Use Your Data',
        body: 'Your email is used solely for authentication and transactional notifications. Code submitted for review is processed in-memory by our LLM pipeline and is never used for model training, shared with third parties, or retained in logs.',
      },
      {
        heading: 'Data Security',
        body: 'All data in transit is encrypted via TLS 1.3. Passwords are hashed using bcrypt with a minimum cost factor of 12. We maintain SOC 2 Type II compliance and conduct quarterly penetration testing on all API endpoints.',
      },
      {
        heading: 'Cookies & Sessions',
        body: 'We use a single session token stored in memory (not localStorage) to maintain your authenticated state. No third-party tracking cookies, analytics pixels, or advertising identifiers are used on this platform.',
      },
      {
        heading: 'Your Rights',
        body: 'You may request deletion of your account and all associated data at any time by contacting support. Data deletion is completed within 72 hours. You may also request a copy of any personal data we hold about you.',
      },
      {
        heading: 'Contact',
        body: 'For privacy-related inquiries, contact privacy@aicodereview.io. We respond to all requests within 5 business days.',
      },
    ],
  } : {
    title: 'Terms of Service',
    icon: <FileText size={20} className="text-blue-500" />,
    sections: [
      {
        heading: 'Acceptance of Terms',
        body: 'By creating an account or using AI Code Reviewer, you agree to these Terms of Service. If you do not agree, do not use the platform. These terms apply to all users, including free-tier and enterprise accounts.',
      },
      {
        heading: 'Permitted Use',
        body: 'You may use this platform to review, analyze, and improve code you own or have rights to. You must not submit code that contains malware, exploits, or content that violates applicable law. Automated scraping or bulk API abuse is prohibited.',
      },
      {
        heading: 'Account Responsibility',
        body: 'You are responsible for maintaining the confidentiality of your credentials. Any activity under your account is your responsibility. Notify us immediately at security@aicodereview.io if you suspect unauthorized access.',
      },
      {
        heading: 'Intellectual Property',
        body: 'AI Code Reviewer and its underlying models, UI, and infrastructure are the intellectual property of AI Code Reviewer Systems LLC. Code you submit remains yours — we claim no ownership or license over your source code.',
      },
      {
        heading: 'Service Availability',
        body: 'We target 99.5% monthly uptime but do not guarantee uninterrupted service. Scheduled maintenance windows are announced 24 hours in advance. We are not liable for losses resulting from service interruptions.',
      },
      {
        heading: 'Limitation of Liability',
        body: 'AI Code Reviewer provides automated suggestions only. All review output should be validated by a qualified engineer before deployment. We are not liable for bugs, security vulnerabilities, or damages arising from acting on AI-generated recommendations.',
      },
      {
        heading: 'Changes to Terms',
        body: 'We may update these terms at any time. Continued use of the platform after changes constitutes acceptance. Material changes will be communicated via email to registered users.',
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {content.icon}
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{content.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm text-slate-600 dark:text-slate-400">
          {content.sections.map((section, idx) => (
            <div key={idx}>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-1">{section.heading}</h3>
              <p className="leading-relaxed">{section.body}</p>
            </div>
          ))}
          <p className="text-xs text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
            Last updated: January 2025 · AI Code Reviewer Systems LLC
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Footer({ setView }) {
  const currentYear = new Date().getFullYear();
  const [modal, setModal] = useState(null); // 'privacy' | 'terms' | null

  const footerLinks = {
    Product: [
      { label: 'Features', action: 'features' },
      { label: 'Security Infrastructure', action: 'security' },
      { label: 'Enterprise Pricing', action: 'pricing' },
    ],
    Company: [
      { label: 'About', action: 'about' },
      { label: 'Privacy Protocol', action: null, modal: 'privacy' },
      { label: 'Terms of Service', action: null, modal: 'terms' },
    ],
    Access: [
      { label: 'Login', action: 'login' },
      { label: 'Create Account', action: 'signup' },
      { label: 'Developer Portal', action: 'login' },
      { label: 'Admin Portal', action: 'admin' },
    ],
  };

  return (
    <>
      <AnimatePresence>
        {modal && <LegalModal type={modal} onClose={() => setModal(null)} />}
      </AnimatePresence>

      <footer className="mt-20 border-t border-purple-100 bg-white text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 border-b border-slate-100 dark:border-slate-800/60 pb-12">

            {/* Brand Pillar Column */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
                <div className="p-2 bg-purple-600 text-white rounded-lg">
                  <Terminal size={18} />
                </div>
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
                  AI Code Reviewer
                </span>
              </div>
              <p className="text-sm max-w-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                Automated code evaluations, architectural pattern suggestions, and side-by-side git diff analysis — built for modern engineering teams.
              </p>

              {/* Social Icons Row */}
              <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500 pt-2">
                <motion.a
                  whileHover={{ scale: 1.1, color: '#9333ea' }}
                  href="#github"
                  className="transition-colors"
                  aria-label="GitHub"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1, color: '#3b82f6' }}
                  href="#twitter"
                  className="transition-colors"
                  aria-label="Twitter"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865l8.875 11.633Z" />
                  </svg>
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1, color: '#2563eb' }}
                  href="#linkedin"
                  className="transition-colors"
                  aria-label="LinkedIn"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </motion.a>
              </div>
            </div>

            {/* Dynamic Link Groups */}
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category} className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  {category}
                </h4>
                <ul className="space-y-2">
                  {links.map((link, idx) => (
                    <li key={idx}>
                      <button
                        onClick={() => link.modal ? setModal(link.modal) : setView(link.action)}
                        className="text-sm font-medium text-blue-600 hover:text-purple-600 dark:text-blue-400 dark:hover:text-purple-400 transition-colors text-left bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          </div>

          {/* Bottom Compliance Frame */}
          <div className="flex flex-col sm:flex-row justify-between items-center pt-8 text-xs font-medium text-slate-400 dark:text-slate-500 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-purple-50 dark:bg-slate-950 px-3 py-1.5 rounded-md text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-slate-800">
                <ShieldCheck size={14} className="text-emerald-500" /> SOC2 Type II Certified
              </div>
              <button
                onClick={() => setModal('privacy')}
                className="flex items-center gap-1 hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer"
              >
                <Lock size={12} /> Privacy Protocol
              </button>
              <span>·</span>
              <button
                onClick={() => setModal('terms')}
                className="flex items-center gap-1 hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer"
              >
                <FileText size={12} /> Terms of Service
              </button>
            </div>
            <div>
              &copy; {currentYear} AI Code Reviewer Systems LLC. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
