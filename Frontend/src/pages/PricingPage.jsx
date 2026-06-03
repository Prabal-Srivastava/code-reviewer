import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, X, Zap, Shield, Building2, ArrowRight, HelpCircle } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const plans = [
  {
    name: 'Free',
    icon: <Zap size={20} className="text-amber-500" />,
    price: { monthly: 0, annual: 0 },
    desc: 'Perfect for solo developers and open-source projects.',
    color: 'border-slate-200 dark:border-slate-700',
    badge: null,
    features: [
      { text: '50 reviews per month', included: true },
      { text: 'Up to 500 lines per file', included: true },
      { text: 'Security vulnerability scan', included: true },
      { text: 'Basic refactoring suggestions', included: true },
      { text: 'Python, JS, TS support', included: true },
      { text: 'Git diff view', included: false },
      { text: 'Multi-file context analysis', included: false },
      { text: 'Priority processing', included: false },
      { text: 'Team collaboration', included: false },
      { text: 'SSO & SAML', included: false },
    ],
    cta: 'Get Started Free',
    ctaStyle: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700',
  },
  {
    name: 'Pro',
    icon: <Shield size={20} className="text-purple-500" />,
    price: { monthly: 29, annual: 23 },
    desc: 'For professional developers who review code daily.',
    color: 'border-purple-400 dark:border-purple-600',
    badge: 'Most Popular',
    features: [
      { text: 'Unlimited reviews', included: true },
      { text: 'Up to 5,000 lines per file', included: true },
      { text: 'Advanced security scanning', included: true },
      { text: 'Full refactoring suite', included: true },
      { text: '12+ languages supported', included: true },
      { text: 'Git diff view', included: true },
      { text: 'Multi-file context analysis', included: true },
      { text: 'Priority processing', included: true },
      { text: 'Team collaboration', included: false },
      { text: 'SSO & SAML', included: false },
    ],
    cta: 'Start Pro Trial',
    ctaStyle: 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-600/25',
  },
  {
    name: 'Enterprise',
    icon: <Building2 size={20} className="text-blue-500" />,
    price: { monthly: null, annual: null },
    desc: 'Custom plans for teams of 10+ with advanced compliance needs.',
    color: 'border-blue-300 dark:border-blue-700',
    badge: 'Custom Pricing',
    features: [
      { text: 'Unlimited reviews', included: true },
      { text: 'Unlimited file size', included: true },
      { text: 'Enterprise security scanning', included: true },
      { text: 'Full refactoring suite', included: true },
      { text: 'All languages supported', included: true },
      { text: 'Git diff view', included: true },
      { text: 'Multi-file context analysis', included: true },
      { text: 'Priority processing', included: true },
      { text: 'Team collaboration', included: true },
      { text: 'SSO & SAML', included: true },
    ],
    cta: 'Contact Sales',
    ctaStyle: 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/25',
  },
];

const faqs = [
  { q: 'Is the free tier really free forever?', a: 'Yes. The free tier has no time limit. You get 50 reviews per month at no cost, no credit card required.' },
  { q: 'What counts as one review?', a: 'Each file submission counts as one review, regardless of the number of issues found. Resubmitting the same file after edits counts as a new review.' },
  { q: 'Can I switch plans at any time?', a: 'Yes. You can upgrade, downgrade, or cancel at any time. Downgrades take effect at the end of your current billing cycle.' },
  { q: 'Do you offer a free trial for Pro?', a: 'Yes — the Pro plan includes a 14-day free trial with full access. No credit card required to start.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit cards (Visa, Mastercard, Amex) and ACH bank transfers for annual enterprise plans.' },
  { q: 'Is my code safe on the paid plans?', a: 'Absolutely. Code is never stored or used for training on any plan. See our Security Infrastructure page for full details.' },
];

export default function PricingPage({ setView }) {
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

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
          <Zap size={12} /> Simple Pricing
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Plans that scale with{' '}
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
            your team
          </span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Start free. Upgrade when you need more. No hidden fees, no surprise charges.
        </p>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <span className={`text-sm font-semibold ${!annual ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>Monthly</span>
          <button
            onClick={() => setAnnual(!annual)}
            className={`relative w-12 h-6 rounded-full transition-colors ${annual ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <motion.div
              animate={{ x: annual ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
            />
          </button>
          <span className={`text-sm font-semibold ${annual ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
            Annual
            <span className="ml-1.5 px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs rounded-full font-bold">
              Save 20%
            </span>
          </span>
        </div>
      </motion.div>

      {/* Pricing Cards */}
      <div className="grid sm:grid-cols-3 gap-6">
        {plans.map((plan, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={i * 0.15 + 0.5}
            className={`relative flex flex-col p-6 bg-white dark:bg-slate-900 rounded-2xl border-2 shadow-sm ${plan.color} ${plan.name === 'Pro' ? 'shadow-purple-100 dark:shadow-none' : ''}`}
          >
            {plan.badge && (
              <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold ${
                plan.name === 'Pro'
                  ? 'bg-purple-600 text-white'
                  : 'bg-blue-600 text-white'
              }`}>
                {plan.badge}
              </div>
            )}

            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                {plan.icon}
              </div>
              <span className="font-extrabold text-lg text-slate-900 dark:text-white">{plan.name}</span>
            </div>

            <div className="mb-2">
              {plan.price.monthly === null ? (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white">Custom</div>
              ) : plan.price.monthly === 0 ? (
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white">Free</div>
              ) : (
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    ${annual ? plan.price.annual : plan.price.monthly}
                  </span>
                  <span className="text-sm text-slate-400 mb-1">/mo</span>
                </div>
              )}
              {annual && plan.price.monthly !== null && plan.price.monthly > 0 && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Billed annually (${plan.price.annual * 12}/yr)
                </p>
              )}
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">{plan.desc}</p>

            <ul className="space-y-2.5 mb-6 flex-grow">
              {plan.features.map((feat, j) => (
                <li key={j} className="flex items-center gap-2 text-sm">
                  {feat.included
                    ? <CheckCircle size={14} className="text-emerald-500 flex-shrink-0" />
                    : <X size={14} className="text-slate-300 dark:text-slate-600 flex-shrink-0" />
                  }
                  <span className={feat.included ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600'}>
                    {feat.text}
                  </span>
                </li>
              ))}
            </ul>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => plan.name === 'Enterprise' ? null : setView('signup')}
              className={`w-full py-3 rounded-xl font-bold transition text-sm ${plan.ctaStyle}`}
            >
              {plan.cta}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Feature comparison note */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        custom={3}
        className="text-center"
      >
        <button
          onClick={() => setView('features')}
          className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 dark:text-purple-400 hover:underline"
        >
          See full feature comparison <ArrowRight size={14} />
        </button>
      </motion.div>

      {/* FAQ */}
      <div className="space-y-5">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={3.5}
          className="flex items-center gap-2"
        >
          <HelpCircle size={20} className="text-purple-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h2>
        </motion.div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={i * 0.1 + 4}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="font-semibold text-sm text-slate-900 dark:text-white">{faq.q}</span>
                <motion.div
                  animate={{ rotate: openFaq === i ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-slate-400 flex-shrink-0 ml-4"
                >
                  <X size={16} />
                </motion.div>
              </button>
              <motion.div
                initial={false}
                animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <p className="px-5 pb-4 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{faq.a}</p>
              </motion.div>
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
        <h2 className="text-2xl font-extrabold text-white mb-3">Still have questions?</h2>
        <p className="text-purple-100 mb-6 text-sm">Our team responds within one business day.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('signup')}
            className="px-6 py-3 bg-white text-purple-700 font-bold rounded-xl shadow hover:bg-purple-50 transition"
          >
            Start for Free
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('about')}
            className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl border border-white/20 hover:bg-white/20 transition"
          >
            Learn About Us
          </motion.button>
        </div>
      </motion.div>

    </div>
  );
}
