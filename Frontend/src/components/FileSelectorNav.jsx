import React from 'react';
import { motion } from 'framer-motion';
import { Container, Cpu, Hammer, ShieldAlert, Terminal, Braces } from 'lucide-react'; // Added Braces icon

export default function FileSelectorNav({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'code', label: 'Basic Code', icon: <Braces size={16} /> }, // ← NEW: Core programming language hub
    { id: 'docker', label: 'Dockerfile', icon: <Container size={16} /> },
    { id: 'terraform', label: 'Terraform (.tf)', icon: <Cpu size={16} /> },
    { id: 'jenkins', label: 'Jenkinsfile', icon: <Hammer size={16} /> },
    { id: 'ansible', label: 'Ansible Playbook', icon: <Terminal size={16} /> },
    { id: 'yaml', label: 'Reviewer YAML', icon: <ShieldAlert size={16} /> },
  ];

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-b border-purple-100 dark:border-slate-800/80 mb-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 overflow-x-auto no-scrollbar scroll-smooth pt-2">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold transition-colors duration-150 focus:outline-none whitespace-nowrap bg-transparent border-0 cursor-pointer ${
                  isSelected
                    ? 'text-purple-600 dark:text-purple-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <span className={`transition-transform duration-200 ${isSelected ? 'scale-110' : 'opacity-80'}`}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>

                {isSelected && (
                  <motion.div
                    layoutId="activeWorkspaceTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-purple-600 dark:bg-purple-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}