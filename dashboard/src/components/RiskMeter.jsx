import React, { useEffect, useState } from 'react';
import useCountUp from '../hooks/useCountUp.js';

function colorFor(score) {
  if (score >= 76) return '#ef4444';
  if (score >= 51) return '#f97316';
  if (score >= 26) return '#f59e0b';
  return '#10b981';
}

export default function RiskMeter({ score = 0, size = 200, thickness = 14, label = 'Avg Risk' }) {
  const animated = useCountUp(score);
  const [drawn, setDrawn] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDrawn(score), 50);
    return () => clearTimeout(t);
  }, [score]);

  const radius = (size - thickness) / 2;
  const circ = 2 * Math.PI * radius;
  const dash = (drawn / 100) * circ;
  const color = colorFor(animated);

  const level = animated >= 76 ? 'CRITICAL' : animated >= 51 ? 'HIGH' : animated >= 26 ? 'MEDIUM' : 'LOW';

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e1e2e"
            strokeWidth={thickness}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={thickness}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
            style={{ transition: 'stroke-dasharray 1.6s cubic-bezier(0.16,1,0.3,1), stroke 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-[44px] font-extrabold" style={{ color }}>{animated}</div>
          <div className="text-xs tracking-widest text-textMuted">{level}</div>
        </div>
      </div>
      <div className="mt-3 text-sm text-textMuted uppercase tracking-wider">{label}</div>
    </div>
  );
}
