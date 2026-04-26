import React from 'react';

export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`glass-card p-0 overflow-hidden ${className}`}>
      <div className="h-full w-full skeleton-shimmer" />
    </div>
  );
}
