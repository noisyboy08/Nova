import React from 'react';
import { motion } from 'framer-motion';

const styles = {
  APPROVED: 'bg-[rgba(0,255,136,0.15)] text-[#00ff88] border border-[rgba(0,255,136,0.3)] verdict-approved',
  NEEDS_CHANGES: 'bg-[rgba(255,71,87,0.15)] text-[#ff4757] border border-[rgba(255,71,87,0.3)]',
  FYI_ONLY: 'bg-[rgba(168,85,247,0.15)] text-[#a855f7] border border-[rgba(168,85,247,0.3)]',
};

export default function VerdictBadge({ verdict }) {
  return (
    <motion.span
      className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${styles[verdict] ?? styles.FYI_ONLY}`}
      initial={verdict === 'NEEDS_CHANGES' ? { x: -6 } : { opacity: 0 }}
      animate={verdict === 'NEEDS_CHANGES' ? { x: 0 } : { opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {verdict}
    </motion.span>
  );
}
