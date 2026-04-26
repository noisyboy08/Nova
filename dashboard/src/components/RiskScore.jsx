import React from 'react';

function riskColor(value) {
  if (value <= 25) return '#00ff88';
  if (value <= 50) return '#ffa502';
  if (value <= 75) return '#ff6b35';
  return '#ff4757';
}

export default function RiskScore({ value }) {
  return (
    <span
      className="text-sm font-semibold transition-colors duration-500"
      style={{ color: riskColor(value) }}
    >
      {value}
    </span>
  );
}
