import React from 'react';
import { motion } from 'framer-motion';

export default function RepoCards({ repos }) {
  return (
    <motion.section className="glass-card p-5" whileHover={{ y: -4 }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">Active Repos</h3>
        <a href="/install" className="btn-ghost text-xs px-3 py-1.5 no-underline">Add</a>
      </div>
      <div className="repo-list">
        {repos.map((repo) => (
          <article key={`${repo.owner}/${repo.name}`} className="repo-row">
            <p className="text-[11px] text-white/55">{repo.owner}</p>
            <p className="text-sm font-semibold mt-1 truncate">{repo.name}</p>
            <div className="flex items-center justify-between gap-2 mt-4 text-xs text-white/70">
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
