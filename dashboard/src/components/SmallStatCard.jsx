import React from 'react';
import { motion } from 'framer-motion';
import useCountUp from '../hooks/useCountUp.js';

export default function SmallStatCard({ title, value, delta, kind, subtitle }) {
  const animated = useCountUp(value, 2000);
  const isSuccess = kind === 'success';

  return (
    <motion.section
      className={`glass-card p-5 min-h-[112px] ${isSuccess ? 'bg-green-tint' : 'bg-red-tint'}`}
      whileHover={{ y: -4 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-white/60">{title}</p>
          <h3 className={`text-[1.9rem] font-bold leading-none mt-2 ${isSuccess ? 'text-[#00ff88]' : 'text-[#ff4757]'}`}>
            {isSuccess ? '+' : '-'}
            {animated}
          </h3>
          <p className="text-[10px] text-white/50 mt-1">{subtitle}</p>
        </div>
        <span className={`pill-badge shrink-0 ${isSuccess ? 'pill-success' : 'pill-danger'}`}>{delta}</span>
      </div>
    </motion.section>
  );
}
