import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

export default function VerdictDonut({ stats }) {
  const data = [
    { name: 'Approved', value: stats?.approved || 0, color: '#10b981' },
    { name: 'Needs Changes', value: stats?.needsChanges || 0, color: '#ef4444' },
    { name: 'FYI', value: stats?.fyiOnly || 0, color: '#6366f1' },
  ];
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-[0.18em] text-textMuted">Verdict Mix</div>
      <div className="text-lg font-semibold mt-1 mb-2">Approval breakdown</div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              stroke="#0a0a0f"
              isAnimationActive
              animationDuration={1400}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              formatter={(v) => <span className="text-textMuted text-xs">{v}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
