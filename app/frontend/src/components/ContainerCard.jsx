import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Cpu, MemoryStick, ExternalLink } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import MiniBar from './MiniBar.jsx';
import { api } from '../api.js';

function formatUptime(created) {
  const now = Date.now();
  const diff = Math.floor((now - created * 1000) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ${Math.floor((diff % 3600) / 60)}m`;
  return `${Math.floor(diff / 86400)}d ${Math.floor((diff % 86400) / 3600)}h`;
}

function formatBytes(bytes) {
  if (!bytes) return '0B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + sizes[i];
}

export default function ContainerCard({ container, view = 'grid' }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const isRunning = container.state === 'running';

  useEffect(() => {
    if (!isRunning) return;
    let cancelled = false;
    const fetchStats = async () => {
      try {
        const s = await api.containerStats(container.id);
        if (!cancelled) setStats(s);
      } catch { /* ignore */ }
    };
    fetchStats();
    const t = setInterval(fetchStats, 10000);
    return () => { cancelled = true; clearInterval(t); };
  }, [container.id, isRunning]);

  const ports = container.ports
    ?.filter(p => p.PublicPort)
    .map(p => `${p.PublicPort}:${p.PrivatePort}`)
    .slice(0, 3) || [];

  if (view === 'list') {
    return (
      <div
        onClick={() => navigate(`/containers/${container.id}`)}
        className="flex items-center gap-4 bg-gray-900/60 border border-gray-800 rounded-lg px-4 py-3 hover:border-gray-600 cursor-pointer transition-all group"
      >
        <StatusBadge state={container.state} />
        <div className="flex-1 min-w-0">
          <span className="font-mono text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors truncate block">
            {container.name}
          </span>
          <span className="text-xs text-gray-500 truncate block">{container.image}</span>
        </div>
        <div className="hidden sm:flex items-center gap-1 text-xs text-gray-500">
          <Clock size={12} />
          <span>{formatUptime(container.created)}</span>
        </div>
        {ports.length > 0 && (
          <div className="hidden md:flex items-center gap-1">
            {ports.map(p => (
              <span key={p} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded font-mono">{p}</span>
            ))}
          </div>
        )}
        {isRunning && stats && (
          <div className="hidden lg:flex items-center gap-3 text-xs text-gray-500 min-w-[140px]">
            <div className="flex items-center gap-1">
              <Cpu size={11} />
              <span className="text-emerald-400">{stats.cpuPercent.toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-1">
              <MemoryStick size={11} />
              <span className="text-blue-400">{formatBytes(stats.memUsage)}</span>
            </div>
          </div>
        )}
        <ExternalLink size={14} className="text-gray-700 group-hover:text-gray-400 transition-colors flex-shrink-0" />
      </div>
    );
  }

  // Grid view
  return (
    <div
      onClick={() => navigate(`/containers/${container.id}`)}
      className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 hover:border-gray-600 cursor-pointer transition-all group flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-mono text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors truncate">
            {container.name}
          </h3>
          <p className="text-xs text-gray-500 truncate mt-0.5">{container.image}</p>
        </div>
        <StatusBadge state={container.state} />
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Clock size={11} />
          {formatUptime(container.created)}
        </span>
        {ports.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {ports.map(p => (
              <span key={p} className="bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded font-mono">{p}</span>
            ))}
          </div>
        )}
      </div>

      {isRunning && (
        <div className="space-y-2 pt-1 border-t border-gray-800">
          {stats ? (
            <>
              <MiniBar value={stats.cpuPercent} max={100} color="emerald" label={`CPU`} />
              <MiniBar value={stats.memUsage} max={stats.memLimit} color="blue" label="MEM" />
            </>
          ) : (
            <div className="text-xs text-gray-600 animate-pulse">Loading stats…</div>
          )}
        </div>
      )}
    </div>
  );
}
