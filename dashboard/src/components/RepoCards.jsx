import React from 'react';
import { motion } from 'framer-motion';

export default function RepoCards({ repos }) {
  return (
    <motion.section className="glass-card p-5 h-[320px]" whileHover={{ y: -4 }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">Active Repos</h3>
        <button type="button" className="btn-ghost text-xs px-3 py-1.5">+ Add Repo</button>
      </div>
      <div className="repo-stack h-[238px] relative">
        {repos.map((repo, index) => (
          <article
            key={repo.name}
            className="repo-stack-card absolute left-0 right-0 p-4 rounded-2xl border border-white/10"
            style={{
              top: `${index * 8}px`,
              zIndex: repos.length - index,
              transform: `translateY(${index * 8}px) scale(${1 - index * 0.03})`,
              background: index === 0
                ? 'linear-gradient(135deg, rgba(240,147,251,0.45), rgba(102,126,234,0.35))'
                : index === 1
                  ? 'linear-gradient(135deg, rgba(118,75,162,0.5), rgba(102,126,234,0.32))'
                  : 'linear-gradient(135deg, rgba(102,126,234,0.44), rgba(42,54,96,0.32))',
            }}
          >
            <p className="text-[11px] text-white/55">{repo.owner}</p>
            <p className="text-sm font-semibold mt-1 truncate">{repo.name}</p>
            <div className="flex items-center justify-between mt-4 text-xs text-white/70">
              <span>{repo.lastReviewed}</span>
              <span>{repo.reviews} PRs</span>
              <span className="glass-pill px-2 py-1">{repo.language}</span>
            </div>
          </article>
        ))}
      </div>
    </motion.section>
  );
}
