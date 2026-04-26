import React, { useMemo } from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

function bucketByDay(reviews) {
  const map = new Map();
  for (const r of reviews) {
    const day = (r.createdAt || new Date().toISOString()).slice(0, 10);
    const entry = map.get(day) || { day, approved: 0, needs: 0, fyi: 0 };
    if (r.verdict === 'APPROVED') entry.approved += 1;
    else if (r.verdict === 'NEEDS_CHANGES') entry.needs += 1;
    else entry.fyi += 1;
    map.set(day, entry);
  }
  return [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export default function PRTimeline({ reviews = [] }) {
  const data = useMemo(() => bucketByDay(reviews), [reviews]);
  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-textMuted">Review Volume</div>
          <div className="text-lg font-semibold mt-1">Reviews per day</div>
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e1e2e" strokeDasharray="4 4" />
            <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip
              contentStyle={{ background: '#111118', border: '1px solid #1e1e2e', borderRadius: 8, color: '#f1f5f9' }}
              labelStyle={{ color: '#64748b' }}
            />
            <Area type="monotone" dataKey="approved" stroke="#10b981" fill="url(#ga)" strokeWidth={2} isAnimationActive animationDuration={1400} />
            <Area type="monotone" dataKey="needs" stroke="#ef4444" fill="url(#gn)" strokeWidth={2} isAnimationActive animationDuration={1400} />
            <Area type="monotone" dataKey="fyi" stroke="#6366f1" fill="url(#gf)" strokeWidth={2} isAnimationActive animationDuration={1400} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
