import React from 'react';

const STATE_CONFIG = {
  running: { dot: 'bg-emerald-500', text: 'text-emerald-400', label: 'running', ring: 'ring-emerald-500/30' },
  exited: { dot: 'bg-red-500', text: 'text-red-400', label: 'exited', ring: 'ring-red-500/30' },
  dead: { dot: 'bg-red-700', text: 'text-red-500', label: 'dead', ring: 'ring-red-500/30' },
  paused: { dot: 'bg-amber-500', text: 'text-amber-400', label: 'paused', ring: 'ring-amber-500/30' },
  created: { dot: 'bg-blue-500', text: 'text-blue-400', label: 'created', ring: 'ring-blue-500/30' },
  restarting: { dot: 'bg-yellow-500 animate-pulse', text: 'text-yellow-400', label: 'restarting', ring: 'ring-yellow-500/30' },
};

export default function StatusBadge({ state, size = 'sm' }) {
  const config = STATE_CONFIG[state] || { dot: 'bg-gray-500', text: 'text-gray-400', label: state || 'unknown', ring: 'ring-gray-500/30' };
  const dotSize = size === 'lg' ? 'w-3 h-3' : 'w-2 h-2';

  return (
    <span className={`inline-flex items-center gap-1.5 ${config.text}`}>
      <span className={`${dotSize} rounded-full ${config.dot} flex-shrink-0`} />
      <span className="capitalize text-xs font-medium">{config.label}</span>
    </span>
  );
}
