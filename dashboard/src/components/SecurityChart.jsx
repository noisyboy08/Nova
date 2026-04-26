import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CATEGORY_NAMES = {
  A01: 'Access Control',
  A02: 'Crypto',
  A03: 'Injection',
  A04: 'Insecure Design',
  A05: 'Misconfig',
  A06: 'Vulnerable Deps',
  A07: 'Auth',
  A08: 'Integrity',
  A09: 'Logging',
  A10: 'SSRF',
};

export default function SecurityChart({ counts = {} }) {
  const data = useMemo(
    () =>
      Object.keys(CATEGORY_NAMES).map((code) => ({
        code,
        name: `${code} ${CATEGORY_NAMES[code]}`,
        count: counts[code] || 0,
      })),
    [counts],
  );

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="card">
      <div className="text-xs uppercase tracking-[0.18em] text-textMuted">OWASP</div>
      <div className="text-lg font-semibold mt-1 mb-2">Failures by category</div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -10 }}>
            <CartesianGrid stroke="#1e1e2e" strokeDasharray="4 4" />
            <XAxis dataKey="code" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
            <Tooltip
              contentStyle={{ background: '#111118', border: '1px solid #1e1e2e', borderRadius: 8, color: '#f1f5f9' }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1200}>
              {data.map((d) => (
                <Cell
                  key={d.code}
                  fill={d.count > max * 0.6 ? '#ef4444' : d.count > max * 0.3 ? '#f59e0b' : '#6366f1'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
