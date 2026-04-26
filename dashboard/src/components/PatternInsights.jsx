import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function PatternInsights({ author }) {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(!!author);

  useEffect(() => {
    if (!author) return;
    setLoading(true);
    fetch(`/api/patterns/${encodeURIComponent(author)}`)
      .then((r) => r.json())
      .then((d) => setPatterns(d.patterns || []))
      .finally(() => setLoading(false));
  }, [author]);

  if (!author) return null;

  return (
    <div className="card">
      <div className="text-xs uppercase tracking-[0.18em] text-textMuted">Pattern Insights</div>
      <div className="text-lg font-semibold mt-1 mb-3">@{author}</div>
      {loading && <div className="skeleton h-16" />}
      {!loading && patterns.length === 0 && (
        <div className="text-sm text-textMuted">Not enough data yet (needs 3+ reviews).</div>
      )}
      <div className="flex flex-col gap-2">
        {patterns.map((p, i) => (
          <motion.div
            key={p}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="text-sm text-textPrimary bg-surface2/60 border border-border rounded-lg px-3 py-2"
          >
            {p}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
