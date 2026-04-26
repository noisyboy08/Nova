import React from 'react';
import { motion } from 'framer-motion';
import useCountUp from '../hooks/useCountUp.js';

export default function HeroStatCard({ value }) {
  const animated = useCountUp(value, 2000);
  return (
    <motion.section className="hero-gradient-card p-6 h-[220px] flex flex-col justify-between relative overflow-hidden" whileHover={{ y: -4 }}>
      <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-md" />
      <div>
        <p className="text-[rgba(255,255,255,0.7)] text-sm font-normal relative z-[1]">Total PRs Reviewed</p>
        <h2 className="text-[2.5rem] font-bold leading-none mt-3 relative z-[1]">{animated.toLocaleString()}</h2>
        <p className="text-sm text-white/70 mt-3 relative z-[1]">+2,546 reviews from last month</p>
      </div>
      <div className="flex items-center gap-2 relative z-[1]">
        <button type="button" className="btn-solid">Trigger Manual Review</button>
        <button type="button" className="btn-ghost">Add Repository</button>
      </div>
    </motion.section>
  );
}
