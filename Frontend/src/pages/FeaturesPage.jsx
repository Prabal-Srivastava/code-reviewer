import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap, Shield, Code, GitCompare, Brain, Terminal,
  CheckCircle, ArrowRight, Layers, RefreshCw, FileSearch,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const features = [
  {
    icon: <Brain size={24} className="text-purple-500" />,
    title: 'LLM-Powered Semantic Review',
    desc: 'Goes beyond syntax. Our model understands intent, logic flow, and architectural patterns — catching issues that linters miss.',
    points: ['Context-aware suggestions', 'Understands business logic', 'Explains the why, not just the what'],
  },
  {
    icon: <Shield size={24} className="text-emerald-500" />,
    title: 'Security Vulnerability Scanner',
    desc: 'Detects OWASP Top 10 vulnerabilities, leaked secrets, SQL injection vectors, and broken access control in real time.',
    points: ['OWASP Top 10 coverage', 'Secrets & credential detection', 'Dependency CVE alerts'],
  },
  {
    icon: <GitCompare size={24} className="text-blue-500" />,
    title: 'Side-by-Side Git Diff View',
    desc: 'Review changes in a clean diff panel with inline annotations. See exactly what changed and why it matters.',
    points: ['Inline comment threading', 'Before/after comparison', 'Supports all major languages'],
  },
  {
    icon: <Zap size={24} className="text-amber-500" />,
    title: 'Instant Review Cycles',
    desc: 'Sub-second analysis on files up to 2,000 lines. No waiting, no queues — feedback arrives as fast as you can read it.',
    points: ['< 1s average response time', 'Parallel file processing', 'Streaming output support'],
  },
  {
    icon: <RefreshCw size={24} className="text-rose-500" />,
    title: 'Refactoring Suggestions',
    desc: 'Identifies code duplication, overly complex functions, and anti-patterns. Suggests clean rewrites with explanations.',
    points: ['Cyclomatic complexity scoring', 'DRY principle enforcement', 'Clean code recommendations'],
  },
  {
    icon: <FileSearch size={24} className="text-indigo-500" />,
    title: 'Multi-File Context Analysis',
    desc: 'Upload entire modules or paste multiple files. The engine understands cross-file dependencies and shared state.',
    points: ['Cross-file dependency tracking', 'Import/export analysis', 'Module-level suggestions'],
  },
];

const languages = [
  'Python', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'Java',
  'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin',
];

export default function FeaturesPage({ setView }) {
  const [activeFeature, setActiveFeature] = useState(0);

  return (
    <div className="max-w-5xl mx-auto space-y-20 py-4">

      {/* Hero */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="text-center space-y-5"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60">
          <Layers size={12} /> Platform Features
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Everything you need to{' '}
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
            ship with confidence
          </span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          A complete code review platform — from security scanning to refactoring suggestions — powered by state-of-the-art language models.
        </p>
      </motion.div>

      {/* Feature Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feat, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={i * 0.1 + 0.5}
            whileHover={{ y: -6 }}
            onClick={() => setActiveFeature(i)}
            className={`p-6 rounded-2xl border cursor-pointer transition-all shadow-sm ${
              activeFeature === i
                ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-300 dark:border-purple-700 shadow-purple-100 dark:shadow-none'
                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:shadow-md'
            }`}
          >
            <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 mb-4">
              {feat.icon}
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">{feat.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4">{feat.desc}</p>
            <ul className="space-y-1.5">
              {feat.points.map((pt, j) => (
                <li key={j} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <CheckCircle size={12} className="text-emerald-500 flex-shrink-0" /> {pt}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* Language Support */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={3}
        className="text-center space-y-6"
      >
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Supports 12+ languages</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {languages.map((lang, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 + 0.3 }}
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-300 shadow-sm"
            >
              {lang}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* How it works */}
      <div className="space-y-8">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={4}
          className="text-2xl font-bold text-slate-900 dark:text-white text-center"
        >
          How it works
        </motion.h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { step: '01', icon: <Code size={20} className="text-purple-500" />, title: 'Paste or upload your code', desc: 'Drop in a file, paste a snippet, or connect your repository. We handle any size.' },
            { step: '02', icon: <Brain size={20} className="text-blue-500" />, title: 'AI analyzes in real time', desc: 'Our LLM pipeline runs security, quality, and style checks simultaneously in under a second.' },
            { step: '03', icon: <CheckCircle size={20} className="text-emerald-500" />, title: 'Get actionable feedback', desc: 'Receive clear, prioritized suggestions with explanations. Fix issues with one click.' },
          ].map((step, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={i * 0.2 + 4.5}
              className="relative p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              <div className="text-4xl font-extrabold text-slate-100 dark:text-slate-800 absolute top-4 right-5 select-none">
                {step.step}
              </div>
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 mb-4">
                {step.icon}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={6}
        className="text-center p-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl shadow-xl"
      >
        <h2 className="text-2xl font-extrabold text-white mb-3">Start reviewing smarter today</h2>
        <p className="text-purple-100 mb-6 text-sm">Free tier available. No credit card required.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('signup')}
            className="px-6 py-3 bg-white text-purple-700 font-bold rounded-xl shadow hover:bg-purple-50 transition"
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
