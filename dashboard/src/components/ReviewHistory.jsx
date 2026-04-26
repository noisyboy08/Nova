import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import VerdictBadge from './VerdictBadge.jsx';

function timeAgo(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const sec = Math.round((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.round(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.round(sec / 3600)}h ago`;
  return `${Math.round(sec / 86400)}d ago`;
}

function riskClass(level) {
  return { low: 'chip-low', medium: 'chip-medium', high: 'chip-high', critical: 'chip-critical' }[level] || 'chip-low';
}

export default function ReviewHistory({ reviews = [], max = 5 }) {
  const items = reviews.slice(0, max);
  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {items.map((r, i) => (
          <motion.a
            key={r.id}
            href={r.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            transition={{ delay: i * 0.07, type: 'spring', stiffness: 220, damping: 24 }}
            whileHover={{ y: -2 }}
            className="card block cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{r.prTitle}</div>
                <div className="text-xs text-textMuted mt-1">
                  <span className="font-mono">{r.repo}#{r.prNumber}</span> · @{r.author} · {timeAgo(r.createdAt)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <VerdictBadge verdict={r.verdict} />
                <span className={`chip ${riskClass(r.riskLevel)}`}>risk {r.riskScore}</span>
              </div>
            </div>
            {r.summary && (
              <div className="mt-3 text-xs text-textMuted line-clamp-2">{r.summary}</div>
            )}
            <div className="mt-3 flex items-center gap-2 text-[11px] text-textMuted">
              <span>+{r.additions}</span>
              <span>/</span>
              <span>-{r.deletions}</span>
              <span>·</span>
              <span>{r.changedFiles} file(s)</span>
              {r.secretsFound > 0 && <span className="chip chip-critical">🚨 secret</span>}
              {r.cves > 0 && <span className="chip chip-high">{r.cves} CVE</span>}
              {r.owaspFailures > 0 && <span className="chip chip-medium">{r.owaspFailures} OWASP</span>}
            </div>
          </motion.a>
        ))}
      </AnimatePresence>
    </div>
  );
}
