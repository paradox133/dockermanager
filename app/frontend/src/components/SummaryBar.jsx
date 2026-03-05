import React from 'react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../api.js';
import { RefreshCw } from 'lucide-react';

export default function SummaryBar() {
  const { data, loading, error, refresh } = useApi(() => api.summary(), [], { interval: 15000 });

  if (loading) {
    return (
      <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 mb-6 animate-pulse h-16" />
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-3 mb-6 text-red-400 text-sm flex items-center justify-between">
        <span>⚠ Failed to load summary: {error}</span>
        <button onClick={refresh} className="text-xs underline">Retry</button>
      </div>
    );
  }

  const items = [
    {
      label: 'Running',
      value: data?.containers?.running ?? '–',
      color: 'text-emerald-400',
      dot: 'bg-emerald-500',
    },
    {
      label: 'Stopped',
      value: data?.containers?.stopped ?? '–',
      color: 'text-red-400',
      dot: 'bg-red-500',
    },
    {
      label: 'Paused',
      value: data?.containers?.paused ?? '–',
      color: 'text-amber-400',
      dot: 'bg-amber-500',
    },
    {
      label: 'Images',
      value: data?.images?.total ?? '–',
      color: 'text-blue-400',
      dot: 'bg-blue-500',
    },
    {
      label: 'Disk Used',
      value: data?.diskUsage?.totalHuman || data?.images?.totalSizeHuman || '–',
      color: 'text-violet-400',
      dot: 'bg-violet-500',
    },
  ];

  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-xl px-5 py-3 mb-6 flex items-center gap-6 flex-wrap">
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 && <span className="text-gray-700 hidden sm:inline">|</span>}
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${item.dot}`} />
            <span className={`text-xl font-bold ${item.color}`}>{item.value}</span>
            <span className="text-xs text-gray-500">{item.label}</span>
          </div>
        </React.Fragment>
      ))}
      <button
        onClick={refresh}
        className="ml-auto text-gray-500 hover:text-gray-300 transition-colors"
        title="Refresh"
      >
        <RefreshCw size={14} />
      </button>
    </div>
  );
}
