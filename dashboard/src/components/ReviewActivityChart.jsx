import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

function ActivityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs">
      <p className="text-white/70">{payload[0].payload.label}</p>
      <p className="text-white font-semibold mt-1">{payload[0].value} reviews</p>
    </div>
  );
}

export default function ReviewActivityChart({ data }) {
  const [range, setRange] = useState('weekly');
  return (
    <motion.section className="glass-card p-6 h-[252px]" whileHover={{ y: -4 }}>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Review Activity</h3>
        <div className="glass-pill p-1 flex gap-1">
          {['weekly', 'monthly'].map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => setRange(item)}
              className={`px-3 py-1 rounded-full text-xs uppercase ${range === item ? 'bg-white/15 text-white' : 'text-white/50'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[182px] mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data[range]}>
            <XAxis dataKey="label" stroke="rgba(255,255,255,0.5)" axisLine={false} tickLine={false} />
            <YAxis stroke="rgba(255,255,255,0.3)" axisLine={false} tickLine={false} />
            <Tooltip content={<ActivityTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
            <Bar
              dataKey="reviews"
              radius={[12, 12, 8, 8]}
              fill="url(#barGradient)"
              isAnimationActive
              animationBegin={300}
              animationDuration={1200}
              animationEasing="ease-out"
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
