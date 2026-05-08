import React from 'react';
import { motion } from 'framer-motion';

const severityColor = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#10b981',
};

export default function SecurityAlerts({ alerts }) {
  return (
    <motion.section className="glass-card p-5 overflow-auto" whileHover={{ y: -4 }}>
      <h3 className="text-base font-semibold mb-4">Recent Security Alerts</h3>
      <div className="space-y-2">
        {alerts.map((alert) => (
          <div key={alert.id} className="glass-pill p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: severityColor[alert.severity] }} />
              <div className="min-w-0">
                <p className="text-sm truncate">{alert.type}</p>
                <p className="text-xs text-white/50">{alert.time}</p>
              </div>
            </div>
            <span className="text-xs uppercase text-white/70 shrink-0">{alert.severity}</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
