import React from 'react';
import { motion } from 'framer-motion';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ authors = [] }) {
  if (!authors.length) {
    return <div className="text-textMuted text-sm">No data yet. Run `npm run seed` or open a PR.</div>;
  }

  return (
    <div className="card overflow-hidden p-0">
      <div className="grid grid-cols-[60px_1fr_100px_100px_100px_100px_120px] text-[11px] uppercase tracking-wider text-textMuted px-5 py-3 border-b border-border">
        <div>#</div>
        <div>Author</div>
        <div>PRs</div>
        <div>Approved</div>
        <div>Avg Risk</div>
        <div>Streak</div>
        <div>Secrets Caught</div>
      </div>
      {authors.map((a, i) => (
        <motion.div
          key={a.author}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.35, ease: 'easeOut' }}
          className="grid grid-cols-[60px_1fr_100px_100px_100px_100px_120px] items-center px-5 py-3 border-b border-border/60 hover:bg-surface2/60 transition-colors"
        >
          <div className="text-lg">{MEDAL[i] || <span className="text-textMuted font-mono">{i + 1}</span>}</div>
          <div className="font-semibold">@{a.author}</div>
          <div>{a.totalPRs}</div>
          <div className="text-success">{a.approved}</div>
          <div>
            <span
              className={`chip ${
                a.avgRiskScore >= 51
                  ? 'chip-high'
                  : a.avgRiskScore >= 26
                    ? 'chip-medium'
                    : 'chip-low'
              }`}
            >
              {a.avgRiskScore}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {a.cleanStreak > 0 && <span>🔥</span>}
            <span className="font-mono">{a.cleanStreak}</span>
          </div>
          <div className={a.secretsFound ? 'text-danger font-semibold' : 'text-textMuted'}>
            {a.secretsFound}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
