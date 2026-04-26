import React from 'react';
import { motion } from 'framer-motion';

export default function PageHeader({ title, subtitle, right }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-end justify-between mb-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold hgrad tracking-tight">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-textMuted">{subtitle}</div>}
      </div>
      {right}
    </motion.div>
  );
}
