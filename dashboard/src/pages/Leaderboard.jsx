import React, { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import Leaderboard from '../components/Leaderboard.jsx';
import PatternInsights from '../components/PatternInsights.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import useLeaderboard from '../hooks/useLeaderboard.js';

export default function LeaderboardPage() {
  const { data, loading } = useLeaderboard();
  const authors = data?.leaderboard || [];
  const [selected, setSelected] = useState(authors[0]?.author || null);

  return (
    <div>
      <PageHeader
        title="Leaderboard"
        subtitle="Ranked by approved PRs, then by lowest average risk."
      />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div>
          {loading ? (
            <SkeletonCard height={400} />
          ) : (
            <div onClick={(e) => {
              const row = e.target.closest('[data-author]');
              if (row) setSelected(row.dataset.author);
            }}>
              <LeaderboardWithClicks authors={authors} onSelect={setSelected} selected={selected} />
            </div>
          )}
        </div>
        <div>
          <PatternInsights author={selected || authors[0]?.author} />
        </div>
      </div>
    </div>
  );
}

function LeaderboardWithClicks({ authors, onSelect, selected }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="grid grid-cols-[60px_1fr_100px_100px_100px_100px_120px] text-[11px] uppercase tracking-wider text-textMuted px-5 py-3 border-b border-border">
        <div>#</div>
        <div>Author</div>
        <div>PRs</div>
        <div>Approved</div>
        <div>Avg Risk</div>
        <div>Streak</div>
        <div>Secrets Caught</div>
      </div>
      {authors.map((a, i) => (
        <div
          key={a.author}
          onClick={() => onSelect(a.author)}
          className={`grid grid-cols-[60px_1fr_100px_100px_100px_100px_120px] items-center px-5 py-3 border-b border-border/60 cursor-pointer transition-colors ${
            selected === a.author ? 'bg-primary/10' : 'hover:bg-surface2/60'
          }`}
        >
          <div className="text-lg">{['🥇', '🥈', '🥉'][i] || <span className="text-textMuted font-mono">{i + 1}</span>}</div>
          <div className="font-semibold">@{a.author}</div>
          <div>{a.totalPRs}</div>
          <div className="text-success">{a.approved}</div>
          <div>
            <span className={`chip ${a.avgRiskScore >= 51 ? 'chip-high' : a.avgRiskScore >= 26 ? 'chip-medium' : 'chip-low'}`}>{a.avgRiskScore}</span>
          </div>
          <div className="flex items-center gap-1">
            {a.cleanStreak > 0 && <span>🔥</span>}
            <span className="font-mono">{a.cleanStreak}</span>
          </div>
          <div className={a.secretsFound ? 'text-danger font-semibold' : 'text-textMuted'}>{a.secretsFound}</div>
        </div>
      ))}
      {authors.length === 0 && (
        <div className="p-6 text-center text-sm text-textMuted">No data yet. Run <code className="font-mono text-primaryBright">npm run seed</code>.</div>
      )}
    </div>
  );
}
