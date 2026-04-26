import React from 'react';
import { motion } from 'framer-motion';

export default function Sidebar({ tabs, activeTab, onSelect }) {
  return (
    <aside className="fixed left-6 top-6 h-[calc(100vh-48px)] w-[240px] glass-card p-4 flex flex-col">
      <div className="flex items-center gap-3 px-2 py-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#a855f7] to-[#3b82f6] grid place-items-center font-semibold">
          C
        </div>
        <div>
          <p className="text-sm text-white/60">ethereal</p>
          <p className="text-base font-semibold">Nova</p>
        </div>
      </div>

      <nav className="mt-4 space-y-1">
        {tabs.map((tab) => {
          const active = tab === activeTab;
          return (
            <button
              type="button"
              key={tab}
              onClick={() => onSelect(tab)}
              className="relative w-full text-left px-4 py-3 rounded-xl overflow-hidden"
            >
              {active ? (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 bg-[rgba(168,85,247,0.1)] border-l-[3px] border-[#a855f7]"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              ) : null}
              <span className={`relative text-sm ${active ? 'text-white' : 'text-white/50'}`}>{tab}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto glass-card p-4">
        <p className="text-xs text-white/50">OpenClaw skill</p>
        <p className="text-sm font-semibold mt-1">AI PR Reviewer</p>
        <p className="text-xs text-white/40 mt-2">Autonomous GitHub review pipeline active</p>
      </div>
    </aside>
  );
}
