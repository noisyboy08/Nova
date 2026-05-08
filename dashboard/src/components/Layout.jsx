import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar.jsx';
import TopNav from './TopNav.jsx';
import HeroStatCard from './HeroStatCard.jsx';
import SmallStatCard from './SmallStatCard.jsx';
import ReviewActivityChart from './ReviewActivityChart.jsx';
import VerdictSplitChart from './VerdictSplitChart.jsx';
import RepoCards from './RepoCards.jsx';
import SecurityAlerts from './SecurityAlerts.jsx';
import RecentReviewsTable from './RecentReviewsTable.jsx';
import SkeletonCard from './SkeletonCard.jsx';
import Toast from './Toast.jsx';
import SecurityChart from './SecurityChart.jsx';
import useApi from '../hooks/useApi.js';

const TABS = ['Overview', 'Reviews', 'Leaderboard', 'Security', 'Settings'];
const THEME_COOKIE = 'clawreview_theme';

const fallbackReviews = [
  { id: 'r1', repo: 'noisyboy08/Nova', prTitle: 'Harden webhook signature middleware', verdict: 'APPROVED', risk: 19, time: '2m ago' },
  { id: 'r2', repo: 'noisyboy08/Nova', prTitle: 'Refactor PR pipeline retry handling', verdict: 'NEEDS_CHANGES', risk: 84, time: '9m ago' },
  { id: 'r3', repo: 'noisyboy08/Nova', prTitle: 'Improve dashboard API aggregation', verdict: 'FYI_ONLY', risk: 48, time: '21m ago' },
  { id: 'r4', repo: 'noisyboy08/Nova', prTitle: 'Add stronger secret scanner patterns', verdict: 'APPROVED', risk: 27, time: '42m ago' },
  { id: 'r5', repo: 'noisyboy08/Nova', prTitle: 'Patch dependency scanner edge case', verdict: 'NEEDS_CHANGES', risk: 71, time: '1h ago' },
];

const fallbackStats = {
  total: 12456,
  approved: 7820,
  needsChanges: 4216,
  fyiOnly: 420,
  avgRisk: 37,
  approvalRate: 63,
  secretsFound: 18,
  repos: ['noisyboy08/Nova', 'dashboard-frontend', 'backend-services', 'auth-gateway'],
  riskLevels: { low: 7820, medium: 3316, high: 1120, critical: 200 },
};

const reviewActivity = {
  weekly: [
    { label: 'Mon', reviews: 38 },
    { label: 'Tue', reviews: 52 },
    { label: 'Wed', reviews: 44 },
    { label: 'Thu', reviews: 61 },
    { label: 'Fri', reviews: 48 },
    { label: 'Sat', reviews: 29 },
    { label: 'Sun', reviews: 21 },
  ],
  monthly: [
    { label: 'Apr', reviews: 420 },
    { label: 'May', reviews: 468 },
    { label: 'Jun', reviews: 512 },
    { label: 'Jul', reviews: 486 },
    { label: 'Aug', reviews: 544 },
  ],
};

function readThemeCookie() {
  if (typeof document === 'undefined') return null;
  const entry = document.cookie.split('; ').find((row) => row.startsWith(`${THEME_COOKIE}=`));
  if (!entry) return null;
  const value = entry.split('=')[1];
  return value === 'dark' || value === 'light' ? value : null;
}

function writeThemeCookie(theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

function toReviewRow(review, index) {
  return {
    id: review.id || `${review.repo || 'repo'}-${review.prNumber || index}`,
    repo: review.repo || 'unknown/repo',
    prTitle: review.prTitle || review.title || `Pull request #${review.prNumber || index + 1}`,
    verdict: review.verdict || 'FYI_ONLY',
    risk: review.riskScore ?? review.risk ?? 0,
    time: review.createdAt ? new Date(review.createdAt).toLocaleDateString() : review.time || 'recently',
  };
}

function buildRepos(reviews, stats) {
  const names = stats.repos?.length ? stats.repos : [...new Set(reviews.map((review) => review.repo))];
  return names.slice(0, 4).map((fullName) => {
    const [owner = 'owner', name = fullName] = String(fullName).split('/');
    const repoReviews = reviews.filter((review) => review.repo === fullName);
    return {
      owner,
      name,
      reviews: repoReviews.length || Math.max(Math.round((stats.total || 0) / Math.max(names.length, 1)), 1),
      lastReviewed: repoReviews[0]?.time || 'live',
      language: 'JS',
    };
  });
}

const cardMotion = {
  hidden: { opacity: 0, y: 22 },
  show: (index) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.06, duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

export default function Layout() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [toasts, setToasts] = useState([]);
  const [bellRing, setBellRing] = useState(false);
  const [theme, setTheme] = useState('dark');
  const { data: statsData, loading: statsLoading, error: statsError } = useApi('/api/stats');
  const { data: reviewData, loading: reviewsLoading, error: reviewsError } = useApi('/api/reviews?limit=8');
  const { data: securityData, loading: securityLoading } = useApi('/api/security');
  const { data: leaderboardData } = useApi('/api/leaderboard');
  const { data: appData } = useApi('/api/app');

  useEffect(() => {
    const persisted = readThemeCookie();
    if (persisted) setTheme(persisted);
    else writeThemeCookie('dark');
  }, []);

  useEffect(() => {
    const notifyTimer = setTimeout(() => {
      const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
      setBellRing(true);
      setToasts((prev) => [...prev, { id, title: 'Dashboard ready', message: 'Nova is tracking pull request health.' }]);
      setTimeout(() => setBellRing(false), 700);
    }, 1200);
    return () => clearTimeout(notifyTimer);
  }, []);

  const stats = statsData || fallbackStats;
  const reviews = (reviewData?.reviews?.length ? reviewData.reviews : fallbackReviews).map(toReviewRow);
  const repos = buildRepos(reviews, stats);
  const loading = statsLoading || reviewsLoading;
  const owaspCounts = securityData?.owaspCounts || { A01: 12, A02: 4, A03: 21, A04: 3, A05: 8, A06: 42, A07: 15 };
  const alerts = [
    { id: 'a1', type: `${securityData?.totalSecrets ?? stats.secretsFound} secrets tracked`, severity: stats.secretsFound > 0 ? 'high' : 'low', time: 'live' },
    { id: 'a2', type: `${securityData?.totalCves ?? 0} dependency CVEs`, severity: (securityData?.totalCves ?? 0) > 0 ? 'medium' : 'low', time: 'live' },
    { id: 'a3', type: `${securityData?.sensitiveFindings ?? 0} sensitive findings`, severity: (securityData?.sensitiveFindings ?? 0) > 0 ? 'high' : 'low', time: 'live' },
  ];

  const verdictSplit = useMemo(
    () => [
      { name: 'Approved', value: stats.approved || 0, color: '#10b981' },
      { name: 'Changes Requested', value: stats.needsChanges || 0, color: '#ef4444' },
      { name: 'FYI Only', value: stats.fyiOnly || 0, color: '#6366f1' },
    ],
    [stats.approved, stats.needsChanges, stats.fyiOnly],
  );

  const removeToast = (id) => setToasts((prev) => prev.filter((toast) => toast.id !== id));
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    writeThemeCookie(next);
  };

  return (
    <div className={`dashboard-shell bg-ethereal font-sans ${theme === 'light' ? 'theme-light text-slate-900' : 'theme-dark text-white'}`}>
      <motion.div initial={{ x: -240 }} animate={{ x: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
        <Sidebar tabs={TABS} activeTab={activeTab} onSelect={setActiveTab} />
      </motion.div>

      <div className="dashboard-main">
        <TopNav tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} bellRing={bellRing} theme={theme} onToggleTheme={toggleTheme} />

        {(statsError || reviewsError) && (
          <div className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
            Live API is unavailable, so Nova is showing demo-ready fallback data.
          </div>
        )}

        <main className="dashboard-content">
          <section className="content-grid">
            {loading ? (
              <>
                <SkeletonCard className="xl:col-span-3 h-[220px]" />
                <SkeletonCard className="xl:col-span-2 h-[112px]" />
                <SkeletonCard className="xl:col-span-2 h-[112px]" />
                <SkeletonCard className="xl:col-span-3 h-[252px]" />
                <SkeletonCard className="xl:col-span-2 h-[252px]" />
                <SkeletonCard className="xl:col-span-5 h-[270px]" />
              </>
            ) : (
              <>
                <motion.div custom={0} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-3">
                  <HeroStatCard value={stats.total || 0} />
                </motion.div>
                <motion.div custom={1} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-2 stats-stack">
                  <SmallStatCard title="Approved Today" value={Math.max(Math.round((stats.approved || 0) * 0.03), 0)} delta={`${stats.approvalRate || 0}% rate`} kind="success" subtitle="Healthy changes merged" />
                  <SmallStatCard title="Needs Changes" value={stats.needsChanges || 0} delta={`${stats.avgRisk || 0} avg risk`} kind="danger" subtitle="Reviews requiring attention" />
                </motion.div>

                {activeTab === 'Overview' && (
                  <>
                    <motion.div custom={2} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-3">
                      <ReviewActivityChart data={reviewActivity} />
                    </motion.div>
                    <motion.div custom={3} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-2">
                      <VerdictSplitChart data={verdictSplit} />
                    </motion.div>
                    <motion.div custom={4} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-3">
                      <SecurityChart counts={owaspCounts} />
                    </motion.div>
                    <motion.div custom={5} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-5">
                      <RecentReviewsTable reviews={reviews} />
                    </motion.div>
                  </>
                )}

                {activeTab === 'Reviews' && (
                  <motion.div custom={2} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-5">
                    <RecentReviewsTable reviews={reviews} />
                  </motion.div>
                )}

                {activeTab === 'Leaderboard' && (
                  <motion.section custom={2} variants={cardMotion} initial="hidden" animate="show" className="glass-card p-6 xl:col-span-5">
                    <h2 className="text-base font-semibold mb-4">Reviewer Leaderboard</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                      {(leaderboardData?.leaderboard?.length ? leaderboardData.leaderboard : repos).slice(0, 6).map((item, index) => (
                        <div key={item.author || item.name} className="metric-row">
                          <span>{index + 1}. {item.author || item.name}</span>
                          <strong>{item.score || item.reviews || 0}</strong>
                        </div>
                      ))}
                    </div>
                  </motion.section>
                )}

                {activeTab === 'Security' && (
                  <>
                    <motion.div custom={2} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-3">
                      <SecurityChart counts={owaspCounts} />
                    </motion.div>
                    <motion.div custom={3} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-2">
                      <SecurityAlerts alerts={alerts} loading={securityLoading} />
                    </motion.div>
                    <motion.div custom={4} variants={cardMotion} initial="hidden" animate="show" className="xl:col-span-5">
                      <RecentReviewsTable reviews={reviews.filter((review) => review.risk >= 40)} />
                    </motion.div>
                  </>
                )}

                {activeTab === 'Settings' && (
                  <motion.section custom={2} variants={cardMotion} initial="hidden" animate="show" className="glass-card p-6 xl:col-span-5 settings-grid">
                    <div>
                      <p className="text-xs text-white/50">GitHub App</p>
                      <h2 className="text-xl font-semibold mt-1">{appData?.enabled ? 'Connected' : 'Needs configuration'}</h2>
                      <p className="text-sm text-white/50 mt-2">Install URL, public URL, personality mode, and AI state are pulled from the backend.</p>
                    </div>
                    <div className="metric-row"><span>Personality</span><strong>{appData?.personality || 'mentor'}</strong></div>
                    <div className="metric-row"><span>AI analysis</span><strong>{appData?.aiEnabled ? 'On' : 'Off'}</strong></div>
                    <div className="metric-row"><span>Public URL</span><strong>{appData?.publicUrl || 'local'}</strong></div>
                  </motion.section>
                )}
              </>
            )}
          </section>

          <aside className="right-rail">
            <RepoCards repos={repos} />
            <SecurityAlerts alerts={alerts} />
          </aside>
        </main>
      </div>

      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
