import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import VerdictBadge from './VerdictBadge.jsx';
import RiskScore from './RiskScore.jsx';

export default function RecentReviewsTable({ reviews }) {
  return (
    <motion.section className="glass-card p-6 min-h-[270px] overflow-hidden" whileHover={{ y: -4 }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">Recent Reviews</h3>
        <button type="button" className="text-sm text-white/70 hover:text-white">See all</button>
      </div>
      <div className="space-y-1.5">
        <AnimatePresence>
          {reviews.map((review) => (
            <motion.div
              key={review.id}
              initial={{ height: 0, opacity: 0, y: -8 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-lg px-3 py-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-8 w-8 rounded-lg bg-[rgba(255,255,255,0.08)] grid place-items-center text-xs shrink-0">GH</span>
                <div className="min-w-0">
                  <p className="text-sm truncate">{review.prTitle}</p>
                  <p className="text-xs text-white/50 truncate">{review.repo}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <VerdictBadge verdict={review.verdict} />
                <RiskScore value={review.risk} />
                <span className="text-white/50 text-xs">{review.time}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
