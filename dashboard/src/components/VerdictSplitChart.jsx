import React from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function VerdictSplitChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const rows = data.map((item) => ({
    ...item,
    percent: total ? Math.round((item.value / total) * 100) : 0,
  }));

  return (
    <motion.section className="glass-card p-6 min-h-[252px]" whileHover={{ y: -4 }}>
      <h3 className="text-base font-semibold">Verdict Split</h3>
      <div className="h-[148px] mt-3 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows}
              dataKey="value"
              innerRadius={40}
              outerRadius={64}
              paddingAngle={3}
              isAnimationActive
              animationBegin={300}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {rows.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <p className="text-xs text-white/50">Total</p>
            <p className="text-xl font-semibold">{total.toLocaleString()}</p>
          </div>
        </div>
      </div>
      <div className="space-y-2 mt-2">
        {rows.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-white/70">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
              {item.name}
            </span>
            <span className="font-semibold">{item.percent}%</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
