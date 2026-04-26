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

const TABS = ['Overview', 'Reviews', 'Leaderboard', 'Security', 'Settings'];
const THEME_COOKIE = 'clawreview_theme';

function readThemeCookie() {
  if (typeof document === 'undefined') return null;
  const entry = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${THEME_COOKIE}=`));
  if (!entry) return null;
  const value = entry.split('=')[1];
  return value === 'dark' || value === 'light' ? value : null;
}

function writeThemeCookie(theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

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

const repos = [
  { name: 'openclaw-pr-reviewer', owner: 'openclaw', reviews: 1242, lastReviewed: '3m ago', language: 'JS' },
  { name: 'dashboard-frontend', owner: 'openclaw', reviews: 854, lastReviewed: '1h ago', language: 'TS' },
  { name: 'backend-services', owner: 'openclaw', reviews: 2103, lastReviewed: '4h ago', language: 'Rust' },
  { name: 'auth-gateway', owner: 'openclaw', reviews: 412, lastReviewed: '12h ago', language: 'Go' },
];

const owaspCounts = { A01: 12, A02: 4, A03: 21, A04: 3, A05: 8, A06: 42, A07: 15 };

const alerts = [
  { id: 'a1', type: 'Secret Found', severity: 'critical', time: '2m ago' },
  { id: 'a2', type: 'CVE Detected', severity: 'high', time: '17m ago' },
  { id: 'a3', type: 'OWASP Failed', severity: 'medium', time: '44m ago' },
  { id: 'a4', type: 'Sensitive Leak', severity: 'low', time: '1h ago' },
];

const reviews = [
  { id: 'r1', repo: 'openclaw-pr-reviewer', prTitle: 'Harden webhook signature middleware', verdict: 'APPROVED', risk: 19, time: '2m ago' },
  { id: 'r2', repo: 'openclaw-pr-reviewer', prTitle: 'Refactor PR pipeline retry handling', verdict: 'NEEDS_CHANGES', risk: 84, time: '9m ago' },
  { id: 'r3', repo: 'openclaw-pr-reviewer', prTitle: 'Improve dashboard API aggregation', verdict: 'FYI_ONLY', risk: 48, time: '21m ago' },
  { id: 'r4', repo: 'openclaw-pr-reviewer', prTitle: 'Add stronger secret scanner patterns', verdict: 'APPROVED', risk: 27, time: '42m ago' },
  { id: 'r5', repo: 'openclaw-pr-reviewer', prTitle: 'Patch dependency scanner edge case', verdict: 'NEEDS_CHANGES', risk: 71, time: '1h ago' },
];

const cardMotion = {
  hidden: { opacity: 0, y: 30 },
  show: (index) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

export default function Layout() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [bellRing, setBellRing] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const persisted = readThemeCookie();
    if (persisted) setTheme(persisted);
    else writeThemeCookie('dark');
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const persisted = readThemeCookie();
      if (persisted && persisted !== theme) setTheme(persisted);
    }, 1200);
    return () => clearInterval(timer);
  }, [theme]);

  useEffect(() => {
    const notifyTimer = setTimeout(() => {
      const id = crypto.randomUUID();
      setBellRing(true);
      setToasts((prev) => [
        ...prev,
        { id, title: 'New PR reviewed', message: 'billing-service · #442 needs changes' },
      ]);
      setTimeout(() => setBellRing(false), 700);
    }, 2200);
    return () => clearTimeout(notifyTimer);
  }, []);

  const verdictSplit = useMemo(
    () => [
      { name: 'Approved', value: 63, color: '#00ff88' },
      { name: 'Changes Requested', value: 34, color: '#ff7b72' },
      { name: 'FYI Only', value: 13, color: '#a855f7' },
    ],
    [],
  );

  const removeToast = (id) => setToasts((prev) => prev.filter((toast) => toast.id !== id));
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    writeThemeCookie(next);
  };

  return (
    <div className={`min-h-screen bg-ethereal p-6 font-sans ${theme === 'light' ? 'theme-light text-slate-900' : 'theme-dark text-white'}`}>
      <motion.div
        initial={{ x: -240 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <Sidebar tabs={TABS} activeTab={activeTab} onSelect={setActiveTab} />
      </motion.div>

      <div className="pl-[256px] pr-[336px] max-w-[1500px] mx-auto">
        <TopNav tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} bellRing={bellRing} theme={theme} onToggleTheme={toggleTheme} />

        <main className="pt-4 grid grid-cols-5 gap-4">
          {loading ? (
            <>
              <SkeletonCard className="col-span-3 h-[220px]" />
              <SkeletonCard className="col-span-2 h-[102px]" />
              <SkeletonCard className="col-span-2 h-[102px]" />
              <SkeletonCard className="col-span-3 h-[252px]" />
              <SkeletonCard className="col-span-2 h-[252px]" />
              <SkeletonCard className="col-span-5 h-[270px]" />
            </>
          ) : (
            <>
              <motion.div custom={0} variants={cardMotion} initial="hidden" animate="show" className="col-span-3">
                <HeroStatCard value={12456} />
              </motion.div>
              <motion.div custom={1} variants={cardMotion} initial="hidden" animate="show" className="col-span-2">
                <SmallStatCard
                  title="Approved Today"
                  value={24}
                  delta="+12% vs last week"
                  kind="success"
                  subtitle="This week's approvals"
                />
              </motion.div>
              <motion.div custom={2} variants={cardMotion} initial="hidden" animate="show" className="col-span-2">
                <SmallStatCard
                  title="Needs Changes"
                  value={8}
                  delta="-3% vs last week"
                  kind="danger"
                  subtitle="This week's changes requested"
                />
              </motion.div>
              <motion.div custom={3} variants={cardMotion} initial="hidden" animate="show" className="col-span-3">
                <ReviewActivityChart data={reviewActivity} />
              </motion.div>
              <motion.div custom={4} variants={cardMotion} initial="hidden" animate="show" className="col-span-2">
                <VerdictSplitChart data={verdictSplit} />
              </motion.div>
              <motion.div custom={5} variants={cardMotion} initial="hidden" animate="show" className="col-span-3">
                <SecurityChart counts={owaspCounts} />
              </motion.div>
              <motion.div custom={6} variants={cardMotion} initial="hidden" animate="show" className="col-span-5">
                <RecentReviewsTable reviews={reviews} />
              </motion.div>
            </>
          )}
        </main>
      </div>

      <motion.aside
        className="fixed top-6 right-6 w-[320px] h-[calc(100vh-48px)] space-y-4"
        initial={{ x: 240, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <RepoCards repos={repos} />
        <SecurityAlerts alerts={alerts} />
      </motion.aside>

      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
