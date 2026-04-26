import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      className="fixed top-6 right-6 z-[70] w-[300px] glass-card p-4"
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <p className="text-sm font-semibold">{toast.title}</p>
      <p className="text-xs text-white/60 mt-1">{toast.message}</p>
      <motion.div
        className="mt-3 h-1 rounded-full bg-[rgba(255,255,255,0.22)] origin-left"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 4, ease: 'linear' }}
      />
    </motion.div>
  );
}
