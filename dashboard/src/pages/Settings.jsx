import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import PageHeader from '../components/PageHeader.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import { useToast } from '../components/Toast.jsx';

const FEATURE_LABELS = {
  fixSuggester: 'Auto-fix suggestions',
  riskScore: 'Risk score (0-100)',
  dependencyScanner: 'Dependency CVE scanner',
  sizeEnforcer: 'PR size enforcer',
  contextHistory: 'Context-aware history',
  multiLanguage: 'Multi-language rules',
  slack: 'Slack notifications',
  telegram: 'Telegram notifications',
  discord: 'Discord notifications',
  learning: 'Review history & learning',
  praise: 'Praise good code',
  secretScanner: 'Secret scanner',
  licenseChecker: 'License compliance',
  owasp: 'OWASP Top 10 checker',
  sensitiveData: 'Sensitive data detector',
  autoAssign: 'Auto-assign reviewers',
  jiraLinker: 'Jira / Linear linker',
  changelog: 'Changelog generator',
  leaderboard: 'Team leaderboard',
  architecture: 'Architecture impact',
  testGenerator: 'Test generator',
};

const PERSONALITIES = [
  { id: 'strict', label: '🗡️ Strict', desc: 'No mercy. Blocks on any uncertainty.' },
  { id: 'mentor', label: '🎓 Mentor', desc: 'Explains why + how to fix. Great for juniors.' },
  { id: 'fast', label: '⚡ Fast', desc: 'Only critical bugs. Caps at 200 words.' },
  { id: 'senior', label: '🏛️ Senior', desc: 'Architecture-focused. Default.' },
];

export default function Settings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => setSettings(d))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (key) => {
    setSettings((s) => ({ ...s, features: { ...s.features, [key]: !s.features[key] } }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      toast('Settings saved', { variant: 'success' });
    } catch (err) {
      toast('Failed to save settings', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const testWebhook = async () => {
    try {
      const res = await fetch('/api/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ping: Date.now() }),
      });
      if (res.ok) toast('Webhook endpoint is reachable', { variant: 'success' });
      else toast(`Webhook returned ${res.status}`, { variant: 'warning' });
    } catch {
      toast('Webhook endpoint unreachable', { variant: 'error' });
    }
  };

  if (loading || !settings) {
    return (
      <div>
        <PageHeader title="Settings" />
        <SkeletonCard height={400} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Toggle features, switch personality, test the webhook."
        right={
          <div className="flex gap-2">
            <button onClick={testWebhook} className="btn-ghost">Test webhook</button>
            <button onClick={save} className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="card mb-6"
      >
        <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Personality</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERSONALITIES.map((p) => (
            <button
              key={p.id}
              onClick={() => setSettings((s) => ({ ...s, personality: p.id }))}
              className={`text-left rounded-xl border p-4 transition-all ${
                settings.personality === p.id
                  ? 'border-primary bg-primary/10 shadow-glow'
                  : 'border-border bg-surface2/40 hover:border-primary/40'
              }`}
            >
              <div className="text-sm font-semibold">{p.label}</div>
              <div className="text-xs text-textMuted mt-1">{p.desc}</div>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card mb-6"
      >
        <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Features</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.keys(FEATURE_LABELS).map((key, i) => (
            <motion.label
              key={key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.02 * i }}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                settings.features[key]
                  ? 'border-success/40 bg-success/5'
                  : 'border-border bg-surface2/40 hover:border-primary/40'
              }`}
            >
              <span className="text-sm">{FEATURE_LABELS[key]}</span>
              <span
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  settings.features[key] ? 'bg-success' : 'bg-surface'
                }`}
              >
                <motion.span
                  animate={{ x: settings.features[key] ? 22 : 2 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-4 h-4 bg-textPrimary rounded-full shadow"
                />
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={!!settings.features[key]}
                  onChange={() => toggle(key)}
                />
              </span>
            </motion.label>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        <div className="card">
          <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Thresholds</div>
          <FieldRow label="Max PR lines" value={settings.thresholds?.maxPrLines} onChange={(v) => setSettings((s) => ({ ...s, thresholds: { ...s.thresholds, maxPrLines: +v } }))} />
          <FieldRow label="Max PR files" value={settings.thresholds?.maxPrFiles} onChange={(v) => setSettings((s) => ({ ...s, thresholds: { ...s.thresholds, maxPrFiles: +v } }))} />
          <FieldRow label="Max diff chars for AI" value={settings.thresholds?.maxDiffChars} onChange={(v) => setSettings((s) => ({ ...s, thresholds: { ...s.thresholds, maxDiffChars: +v } }))} />
        </div>
        <div className="card">
          <div className="text-xs uppercase tracking-[0.18em] text-textMuted mb-3">Critical paths</div>
          <div className="flex flex-wrap gap-2">
            {(settings.criticalPaths || []).map((p) => (
              <span key={p} className="chip chip-high font-mono">{p}</span>
            ))}
          </div>
          <div className="mt-3 text-xs text-textMuted">
            PRs touching any of these paths receive a +10 risk boost per file. Configure via <span className="font-mono text-primaryBright">CRITICAL_PATHS</span> in <span className="font-mono text-primaryBright">.env</span>.
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function FieldRow({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-textMuted">{label}</span>
      <input
        type="number"
        value={value ?? 0}
        onChange={(e) => onChange(e.target.value)}
        className="w-28 bg-surface2 border border-border rounded-lg px-3 py-1.5 text-sm text-right focus:outline-none focus:border-primary/60 font-mono"
      />
    </label>
  );
}
