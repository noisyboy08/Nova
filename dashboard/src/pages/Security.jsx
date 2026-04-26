import React from 'react';
import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import SecurityChart from '../components/SecurityChart.jsx';
import useApi from '../hooks/useApi.js';

export default function Security() {
  const { data, loading } = useApi('/api/security');

  return (
    <div>
      <PageHeader
        title="Security"
        subtitle="Everything security-related that Nova has caught."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} height={112} />)
        ) : (
          <>
            <StatCard label="Secrets Caught" value={data?.totalSecrets || 0} accent="danger" index={0} hint="Regex + AI two-pass" />
            <StatCard label="CVEs Found" value={data?.totalCves || 0} accent="warning" index={1} hint="via OSV.dev" />
            <StatCard label="Sensitive Findings" value={data?.sensitiveFindings || 0} accent="warning" index={2} hint="PII, SSN, cards" />
            <StatCard label="OWASP Fails" value={Object.values(data?.owaspCounts || {}).reduce((a, b) => a + b, 0)} accent="primary" index={3} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-5">
        {loading ? (
          <>
            <SkeletonCard height={320} />
            <SkeletonCard height={320} />
          </>
        ) : (
          <>
            <SecurityChart counts={data?.owaspCounts || {}} />
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <div className="text-xs uppercase tracking-[0.18em] text-textMuted">Secrets Timeline</div>
              <div className="text-lg font-semibold mt-1 mb-4">Recent detections</div>
              <div className="flex flex-col gap-2 max-h-72 overflow-auto pr-1">
                {(data?.secretsTimeline || []).map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between text-sm bg-surface2/60 border border-border rounded-lg px-3 py-2 animate-warnPulse"
                  >
                    <div className="flex items-center gap-2">
                      <span>🚨</span>
                      <span className="font-mono text-xs">{s.repo}#{s.pr}</span>
                    </div>
                    <div className="text-xs text-textMuted">{new Date(s.date).toLocaleDateString()}</div>
                  </motion.div>
                ))}
                {!data?.secretsTimeline?.length && (
                  <div className="text-sm text-success">✅ No secrets detected. Clean slate.</div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
