import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/PageHeader.jsx';
import VerdictBadge from '../components/VerdictBadge.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import useReviews from '../hooks/useReviews.js';

function riskClass(level) {
  return { low: 'chip-low', medium: 'chip-medium', high: 'chip-high', critical: 'chip-critical' }[level] || 'chip-low';
}

export default function Reviews() {
  const { data, loading } = useReviews(500);
  const reviews = data?.reviews || [];

  const [verdict, setVerdict] = useState('all');
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(null);

  const repos = useMemo(() => [...new Set(reviews.map((r) => r.repo))], [reviews]);
  const [repo, setRepo] = useState('all');

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (verdict !== 'all' && r.verdict !== verdict) return false;
      if (level !== 'all' && r.riskLevel !== level) return false;
      if (repo !== 'all' && r.repo !== repo) return false;
      if (query && !(r.prTitle?.toLowerCase().includes(query.toLowerCase()) || r.author.includes(query))) return false;
      return true;
    });
  }, [reviews, verdict, level, repo, query]);

  const exportCsv = () => {
    const rows = [
      ['id', 'repo', 'pr', 'author', 'verdict', 'risk', 'level', 'additions', 'deletions', 'files', 'createdAt'],
      ...filtered.map((r) => [
        r.id, r.repo, r.prNumber, r.author, r.verdict, r.riskScore, r.riskLevel,
        r.additions, r.deletions, r.changedFiles, r.createdAt,
      ]),
    ]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nova-reviews-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Reviews"
        subtitle={`${filtered.length} reviews${filtered.length !== reviews.length ? ` of ${reviews.length}` : ''}`}
        right={
          <button onClick={exportCsv} className="btn-ghost">
            ⤓ Export CSV
          </button>
        }
      />

      <div className="card mb-6 flex flex-wrap gap-3 items-center">
        <input
          className="bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-textPrimary focus:outline-none focus:border-primary/60 min-w-[220px]"
          placeholder="Search title or author…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select label="Verdict" value={verdict} onChange={setVerdict} options={['all', 'APPROVED', 'NEEDS_CHANGES', 'FYI_ONLY']} />
        <Select label="Risk" value={level} onChange={setLevel} options={['all', 'low', 'medium', 'high', 'critical']} />
        <Select label="Repo" value={repo} onChange={setRepo} options={['all', ...repos]} />
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} height={72} />)}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {filtered.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 20) * 0.02 }}
                className="card cursor-pointer"
                onClick={() => setExpanded(expanded === r.id ? null : r.id)}
              >
                <div className="grid grid-cols-[1fr_140px_140px_100px] gap-4 items-center">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{r.prTitle}</div>
                    <div className="text-xs text-textMuted mt-0.5">
                      <span className="font-mono">{r.repo}#{r.prNumber}</span> · @{r.author} · {new Date(r.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <VerdictBadge verdict={r.verdict} />
                  <span className={`chip ${riskClass(r.riskLevel)}`}>risk {r.riskScore}</span>
                  <div className="text-xs text-textMuted">+{r.additions}/-{r.deletions} · {r.changedFiles}f</div>
                </div>

                <AnimatePresence>
                  {expanded === r.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 pt-4 border-t border-border overflow-hidden"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <Section title="Summary" body={r.summary} />
                        <Section title="Bugs" body={r.bugs} />
                        <Section title="Security" body={r.security} />
                        <Section title="Signals">
                          <div className="flex flex-wrap gap-2 text-xs">
                            {r.secretsFound > 0 && <span className="chip chip-critical">🚨 {r.secretsFound} secret</span>}
                            {r.cves > 0 && <span className="chip chip-high">{r.cves} CVE</span>}
                            {r.owaspFailures > 0 && <span className="chip chip-medium">{r.owaspFailures} OWASP</span>}
                            {r.newDependencies > 0 && <span className="chip chip-fyi">{r.newDependencies} new deps</span>}
                            {r.languages?.length > 0 && r.languages.map((l) => (
                              <span key={l} className="chip chip-fyi">{l}</span>
                            ))}
                          </div>
                        </Section>
                      </div>
                      <div className="mt-3">
                        <a href={r.htmlUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs">
                          Open PR on GitHub →
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="card text-sm text-textMuted text-center">No reviews match those filters.</div>
          )}
        </div>
      )}
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 text-xs text-textMuted">
      <span className="uppercase tracking-wider">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-textPrimary focus:outline-none focus:border-primary/60"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Section({ title, body, children }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-textMuted mb-1">{title}</div>
      <div className="whitespace-pre-wrap text-textPrimary text-sm">
        {children || body || '—'}
      </div>
    </div>
  );
}
