import React from "react";
import { motion } from "framer-motion";
import { Terminal, Shield, Zap, ArrowRight, Code, Sparkles } from "lucide-react";

export default function Landing({ setView }) {
  // Animation Variants for orchestrated cascades
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  const features = [
    { icon: <Zap className="text-amber-500" size={24} />, title: "Instant Review Cycles", desc: "Automated compiler semantic optimization running sub-second evaluations." },
    { icon: <Shield className="text-emerald-500" size={24} />, title: "Security Guardrails", desc: "Instantly catch leaked env parameters, SQL injection vectors, and broken scopes." },
    { icon: <Code className="text-blue-500" size={24} />, title: "Refactoring Suggester", desc: "Clean up code duplication and structure issues with clean side-by-side git diff view panels." }
  ];

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-8rem)] flex flex-col justify-center items-center">
      
      {/* 🔮 Background Motion Blur Orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-10 left-10 w-72 h-72 rounded-full bg-purple-400/20 blur-3xl dark:bg-purple-900/10"
        />
        <motion.div 
          animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-blue-400/20 blur-3xl dark:bg-blue-900/10"
        />
      </div>

      {/* 🚀 Hero Section Header Container */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="text-center max-w-4xl mx-auto space-y-6 px-4"
      >
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60"
        >
          <Sparkles size={12} /> Powered by Advanced LLM Orchestrations
        </motion.div>

        <motion.h1 
          variants={itemVariants}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          Optimize Your Pipeline With{" "}
          <span className="block mt-2 bg-gradient-to-r from-purple-600 via-indigo-500 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
            AI Code Reviewer
          </span>
        </motion.h1>

        <motion.p 
          variants={itemVariants}
          className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium"
        >
          An automated architecture layer providing side-by-side optimization reviews, vulnerability detection, and refactoring suggesters built directly for modern workflows.
        </motion.p>

        {/* Call to Actions */}
        <motion.div 
          variants={itemVariants}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setView("signup")}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/20 hover:bg-purple-700 transition"
          >
            Start Free Audit <ArrowRight size={18} />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.03, backgroundColor: "rgba(147, 51, 234, 0.08)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setView("login")}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-purple-600 border-2 border-purple-200 dark:text-purple-400 dark:border-slate-800 transition"
          >
            Console Sign In
          </motion.button>
        </motion.div>
      </motion.div>

      {/* 🛠️ Bounding Grid Features Blocks */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mt-20 px-4"
      >
        {features.map((feat, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -8 }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-md transition-shadow hover:shadow-xl"
          >
            <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 mb-4 border border-slate-100 dark:border-slate-800">
              {feat.icon}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{feat.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}