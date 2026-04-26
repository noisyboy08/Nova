import React from 'react';
import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import RiskMeter from '../components/RiskMeter.jsx';
import ReviewHistory from '../components/ReviewHistory.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import VerdictDonut from '../components/VerdictDonut.jsx';
import PRTimeline from '../components/PRTimeline.jsx';
import useApi from '../hooks/useApi.js';
import useReviews from '../hooks/useReviews.js';

export default function Overview() {
  const { data: stats, loading: lStats } = useApi('/api/stats');
  const { data: reviewData, loading: lReviews } = useReviews(50);

  const reviews = reviewData?.reviews || [];
  const repoCount = stats?.repos?.length || 0;

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle="Live metrics for every PR reviewed by Nova."
        right={
          <motion.a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2 }}
            className="btn-primary"
          >
            Connect repo →
          </motion.a>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {lStats ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} height={112} />)
        ) : (
          <>
            <StatCard label="Total PRs Reviewed" value={stats?.total || 0} index={0} />
            <StatCard label="Approval Rate" value={stats?.approvalRate || 0} suffix="%" accent="success" index={1} />
            <StatCard label="Secrets Caught" value={stats?.secretsFound || 0} accent="danger" index={2} hint="Zero is the goal." />
            <StatCard label="Active Repos" value={repoCount} accent="primary" index={3} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card flex items-center justify-center lg:col-span-1"
        >
          {lStats ? (
            <SkeletonCard height={220} className="w-full" />
          ) : (
            <RiskMeter score={stats?.avgRisk || 0} />
          )}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1"
        >
          {lStats ? <SkeletonCard height={300} /> : <VerdictDonut stats={stats} />}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-1"
        >
          {lReviews ? <SkeletonCard height={300} /> : <PRTimeline reviews={reviews} />}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Recent reviews</div>
          {lReviews ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} height={90} />)}
            </div>
          ) : (
            <ReviewHistory reviews={reviews} max={6} />
          )}
        </div>

        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Risk distribution</div>
          {lStats ? (
            <SkeletonCard height={220} />
          ) : (
            <div className="card flex flex-col gap-3">
              {(['low', 'medium', 'high', 'critical']).map((level, i) => {
                const count = stats?.riskLevels?.[level] || 0;
                const total = stats?.total || 1;
                const pct = Math.round((count / Math.max(total, 1)) * 100);
                return (
                  <div key={level}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`chip chip-${level}`}>{level.toUpperCase()}</span>
                      <span className="text-textMuted">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-surface2 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.4, delay: 0.3 + i * 0.1, ease: 'easeOut' }}
                        className={`h-full ${
                          level === 'critical'
                            ? 'bg-danger'
                            : level === 'high'
                              ? 'bg-orange'
                              : level === 'medium'
                                ? 'bg-warning'
                                : 'bg-success'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
