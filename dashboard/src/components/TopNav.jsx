import React from 'react';
import { motion } from 'framer-motion';

export default function TopNav({ tabs, activeTab, onTabChange, bellRing, theme, onToggleTheme }) {
  return (
    <motion.header
      className="top-nav glass-card"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="min-w-0">
        <p className="text-[11px] uppercase text-white/45">GitHub PR intelligence</p>
        <h1 className="text-lg font-semibold leading-tight truncate">Nova Command Center</h1>
      </div>

      <div className="nav-tabs glass-pill">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`nav-tab ${
              activeTab === tab
                ? 'bg-[rgba(45,212,191,0.18)] border border-[rgba(45,212,191,0.35)] text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="top-actions">
        <a href="/" className="top-action glass-pill no-underline">
          Site
        </a>
        <button
          type="button"
          onClick={onToggleTheme}
          className="top-action glass-pill"
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <motion.button
          type="button"
          className="relative icon-action glass-pill"
          aria-label="Notifications"
          animate={bellRing ? { rotate: [-15, 15, -10, 10, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5 }}
        >
          !
          <motion.span
            className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#ff4757]"
            initial={{ scale: 0 }}
            animate={{ scale: bellRing ? 1 : 0.7 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        </motion.button>
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#6366f1] grid place-items-center text-[10px] font-semibold">
          NV
        </div>
      </div>
    </motion.header>
  );
}
