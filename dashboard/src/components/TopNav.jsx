import React from 'react';
import { motion } from 'framer-motion';

export default function TopNav({ tabs, activeTab, onTabChange, bellRing, theme, onToggleTheme }) {
  return (
    <motion.header
      className="h-14 glass-card px-4 flex items-center justify-between"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="w-24" />
      <div className="glass-pill p-1 flex items-center gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`px-4 py-1.5 rounded-full text-[11px] transition-all ${
              activeTab === tab
                ? 'bg-[rgba(102,126,234,0.3)] border border-[rgba(102,126,234,0.5)] text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2.5">
        <a href="/" className="h-8 px-3 rounded-full glass-pill grid place-items-center text-white/80 text-xs no-underline">
          Landing Page
        </a>
        <button
          type="button"
          onClick={onToggleTheme}
          className="h-8 px-2 rounded-full glass-pill grid place-items-center text-white/80 text-[10px]"
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <motion.button
          type="button"
          className="relative h-8 w-8 rounded-full glass-pill grid place-items-center text-white/80 text-xs"
          animate={
            bellRing
              ? { rotate: [-15, 15, -10, 10, 0] }
              : { rotate: 0 }
          }
          transition={{ duration: 0.5 }}
        >
          ◔
          <motion.span
            className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#ff4757]"
            initial={{ scale: 0 }}
            animate={{ scale: bellRing ? 1 : 0.7 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
        </motion.button>
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#a855f7] to-[#3b82f6] grid place-items-center text-[10px] font-semibold">
          UR
        </div>
      </div>
    </motion.header>
  );
}
