import React from 'react';
import { motion } from 'framer-motion';
import useCountUp from '../hooks/useCountUp.js';

export default function StatCard({ label, value, suffix = '', accent = 'primary', index = 0, hint }) {
  const animated = useCountUp(typeof value === 'number' ? value : 0);
  const color =
    accent === 'success'
      ? 'text-success'
      : accent === 'warning'
        ? 'text-warning'
        : accent === 'danger'
          ? 'text-danger'
          : 'text-primaryBright';

  const glow =
    accent === 'danger'
      ? 'shadow-[0_0_22px_rgba(239,68,68,0.25)]'
      : accent === 'success'
        ? 'shadow-[0_0_22px_rgba(16,185,129,0.2)]'
        : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: 'easeOut' }}
      className={`card ${glow}`}
    >
      <div className="text-xs uppercase tracking-[0.18em] text-textMuted">{label}</div>
      <div className={`mt-2 text-4xl font-extrabold ${color}`}>
        {typeof value === 'number' ? animated : value}{suffix}
      </div>
      {hint && <div className="mt-1 text-xs text-textMuted">{hint}</div>}
    </motion.div>
  );
}
