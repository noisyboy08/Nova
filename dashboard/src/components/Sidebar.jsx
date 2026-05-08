import React from 'react';
import { motion } from 'framer-motion';

export default function Sidebar({ tabs, activeTab, onSelect }) {
  return (
    <aside className="dashboard-sidebar glass-card">
      <div className="flex items-center gap-3 px-2 py-3">
        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#2dd4bf] to-[#6366f1] grid place-items-center font-semibold">
          N
        </div>
        <div>
          <p className="text-sm text-white/60">review ops</p>
          <p className="text-base font-semibold">Nova</p>
        </div>
      </div>

      <nav className="mt-4 space-y-1" aria-label="Dashboard">
        {tabs.map((tab) => {
          const active = tab === activeTab;
          return (
            <button
              type="button"
              key={tab}
              onClick={() => onSelect(tab)}
              className="relative w-full text-left px-4 py-3 rounded-lg overflow-hidden"
            >
              {active ? (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 bg-[rgba(45,212,191,0.1)] border-l-[3px] border-[#2dd4bf]"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              ) : null}
              <span className={`relative text-sm ${active ? 'text-white' : 'text-white/50'}`}>{tab}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto sidebar-status">
        <p className="text-xs text-white/50">Pipeline health</p>
        <p className="text-sm font-semibold mt-1">Ready for reviews</p>
        <p className="text-xs text-white/40 mt-2">Webhooks, analyzers, and dashboard are connected.</p>
      </div>
    </aside>
  );
}
