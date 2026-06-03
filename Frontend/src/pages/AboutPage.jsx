import React from 'react';
import { motion } from 'framer-motion';
import {
  Terminal, Users, Target, Lightbulb, Heart, ArrowRight,
  Code2, Database, Cpu, Layout,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const team = [
  {
    name: 'Khushi',
    role: 'Frontend Integration',
    icon: <Layout size={18} className="text-white" />,
    gradient: 'from-pink-500 to-rose-500',
    bio: 'Designed and built the entire React frontend — dashboard, review panels, RAG chat UI, code converter, and responsive design system using Vite and Tailwind CSS v4.',
  },
  {
    name: 'Deepan',
    role: 'Backend Integration',
    icon: <Code2 size={18} className="text-white" />,
    gradient: 'from-blue-500 to-indigo-500',
    bio: 'Architected the FastAPI backend — REST API design, JWT authentication, rate limiting, file-type detection pipeline, and production deployment with PM2, Nginx, and Certbot.',
  },
  {
    name: 'Prabal',
    role: 'AI & RAG Integration',
    icon: <Cpu size={18} className="text-white" />,
    gradient: 'from-purple-500 to-violet-600',
    bio: 'Integrated Amazon Bedrock and the boto3 SDK to power Nova Lite code reviews. Built the full RAG pipeline — chunking, pseudo-vector embedding, cosine retrieval, and contextual Q&A.',
  },
  {
    name: 'Pranjal',
    role: 'Database Integration',
    icon: <Database size={18} className="text-white" />,
    gradient: 'from-emerald-500 to-teal-500',
    bio: 'Designed the MongoDB schema and async Motor driver layer — user accounts, review history, RAG chunk storage, indexing strategy, and in-memory fallback for development.',
  },
];

const values = [
  { icon: <Target size={22} className="text-purple-500" />, title: 'Developer First', desc: 'Every decision starts with one question: does this make engineers faster and more confident?' },
  { icon: <Heart size={22} className="text-rose-500" />,   title: 'Honest Feedback',  desc: 'We surface real issues, not noise. Our reviews are direct, actionable, and free of filler.' },
  { icon: <Lightbulb size={22} className="text-amber-500" />, title: 'Continuous Learning', desc: 'Our models improve with every review cycle. The platform gets smarter as the community grows.' },
  { icon: <Users size={22} className="text-blue-500" />,   title: 'Open Collaboration', desc: 'We believe great code is built together. Our tooling is designed for teams, not silos.' },
];

const stats = [
  { label: 'Engineers Served',    value: '12,000+' },
  { label: 'Reviews Processed',   value: '2.4M+'   },
  { label: 'Bugs Caught',         value: '890K+'   },
  { label: 'Uptime',              value: '99.7%'   },
];

export default function AboutPage({ setView }) {
  return (
    <div className="max-w-5xl mx-auto space-y-20 py-4">

      {/* Hero */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" className="text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60">
          <Terminal size={12} /> Our Story
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Built by engineers,{' '}
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
            for engineers
          </span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          AI Code Reviewer was built as an MCA project to solve a real problem — code review bottlenecks slow teams down. We combined FastAPI, Amazon Bedrock, and a modern React frontend into a platform that gives every developer senior-level AI feedback instantly.
        </p>
      </motion.div>

      {/* Mission + Stats */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Our Mission</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We're on a mission to eliminate the gap between writing code and shipping confident, secure, production-ready software. Code review shouldn't be a bottleneck — it should be a superpower.
          </p>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            By combining static analysis, LLM-powered semantic understanding via Amazon Bedrock, and real-time security scanning, we give every developer access to the kind of review feedback that used to require a senior engineer looking over your shoulder.
          </p>
          <button
            onClick={() => setView('features')}
            className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            See what we've built <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              variants={fadeUp} initial="hidden" animate="visible" custom={i * 0.5 + 2}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm text-center"
            >
              <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">{stat.value}</div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Values */}
      <div className="space-y-8">
        <motion.h2 variants={fadeUp} initial="hidden" animate="visible" custom={2}
          className="text-2xl font-bold text-slate-900 dark:text-white text-center">
          What we stand for
        </motion.h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {values.map((v, i) => (
            <motion.div key={i} variants={fadeUp} initial="hidden" animate="visible" custom={i * 0.15 + 2.5}
              className="flex gap-4 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                {v.icon}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{v.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{v.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="space-y-8">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">The team</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Four engineers. One platform. Built from scratch.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-5">
          {team.map((member, i) => (
            <motion.div
              key={i}
              variants={fadeUp} initial="hidden" animate="visible" custom={i * 0.15 + 3.5}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center shadow-md`}>
                  {member.icon}
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{member.name}</div>
                  <div className="text-xs text-purple-600 dark:text-purple-400 font-semibold">{member.role}</div>
                </div>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{member.bio}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5}
        className="text-center p-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl shadow-xl">
        <h2 className="text-2xl font-extrabold text-white mb-3">Ready to ship better code?</h2>
        <p className="text-purple-100 mb-6 text-sm">Join 12,000+ engineers who review smarter with AI.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => setView('signup')}
            className="px-6 py-3 bg-white text-purple-700 font-bold rounded-xl shadow hover:bg-purple-50 transition">
            Create Account
          </motion.button>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => setView('pricing')}
            className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl border border-white/20 hover:bg-white/20 transition">
            View Pricing
          </motion.button>
        </div>
      </motion.div>

    </div>
  );
}
