import React from 'react';
import { motion } from 'framer-motion';

const severityColor = {
  critical: '#ff4757',
  high: '#ff6b35',
  medium: '#ffa502',
  low: '#00ff88',
};

export default function SecurityAlerts({ alerts }) {
  return (
    <motion.section className="glass-card p-5 h-[calc(100%-336px)] overflow-auto" whileHover={{ y: -4 }}>
      <h3 className="text-base font-semibold mb-4">Recent Security Alerts</h3>
      <div className="space-y-2">
        {alerts.map((alert) => (
          <div key={alert.id} className="glass-pill p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: severityColor[alert.severity] }} />
              <div>
                <p className="text-sm">{alert.type}</p>
                <p className="text-xs text-white/50">{alert.time}</p>
              </div>
            </div>
            <span className="text-xs uppercase text-white/70">{alert.severity}</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
