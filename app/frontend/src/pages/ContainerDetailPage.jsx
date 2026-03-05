import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Pause, Play, Info, ScrollText, Activity } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import MiniBar from '../components/MiniBar.jsx';

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function InfoRow({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-wrap gap-2 py-2 border-b border-gray-800/60 last:border-0">
      <span className="text-gray-500 text-sm w-36 flex-shrink-0">{label}</span>
      <span className="text-gray-200 text-sm font-mono break-all flex-1">{value}</span>
    </div>
  );
}

function InfoTab({ container }) {
  return (
    <div className="space-y-1">
      <InfoRow label="Container ID" value={container.shortId} />
      <InfoRow label="Image" value={container.image} />
      <InfoRow label="Status" value={<StatusBadge state={container.state?.Status || container.status} />} />
      <InfoRow label="Created" value={new Date(container.created).toLocaleString()} />
      <InfoRow label="Command" value={container.command} />
      <InfoRow label="Restart Policy" value={container.restartPolicy?.Name || 'no'} />

      {container.ports && Object.keys(container.ports).length > 0 && (
        <div className="py-2 border-b border-gray-800/60">
          <p className="text-gray-500 text-sm mb-2">Ports</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(container.ports).map(([priv, pubs]) => (
              <span key={priv} className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs font-mono">
                {pubs?.map(p => `${p.HostPort}:`).join('')}{priv}
              </span>
            ))}
          </div>
        </div>
      )}

      {container.networks?.length > 0 && (
        <div className="py-2 border-b border-gray-800/60">
          <p className="text-gray-500 text-sm mb-2">Networks</p>
          <div className="flex flex-wrap gap-2">
            {container.networks.map(n => (
              <span key={n} className="bg-blue-900/30 text-blue-300 border border-blue-800/30 px-2 py-1 rounded text-xs">
                {n}
              </span>
            ))}
          </div>
        </div>
      )}

      {container.mounts?.length > 0 && (
        <div className="py-2 border-b border-gray-800/60">
          <p className="text-gray-500 text-sm mb-2">Mounts ({container.mounts.length})</p>
          <div className="space-y-2">
            {container.mounts.map((m, i) => (
              <div key={i} className="bg-gray-800/60 rounded p-2 text-xs font-mono">
                <span className="text-amber-400">{m.Source}</span>
                <span className="text-gray-500 mx-1">→</span>
                <span className="text-gray-300">{m.Destination}</span>
                {m.Mode && <span className="text-gray-600 ml-2">[{m.Mode}]</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {container.env?.length > 0 && (
        <div className="py-2">
          <p className="text-gray-500 text-sm mb-2">Environment ({container.env.length})</p>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {container.env.map((e, i) => (
              <div key={i} className="text-xs font-mono text-gray-400 bg-gray-800/40 px-2 py-1 rounded">
                {e}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LogsTab({ containerId }) {
  const [tail, setTail] = useState(100);
  const [autoScroll, setAutoScroll] = useState(true);
  const logEndRef = useRef(null);

  const { data, loading, error, refresh } = useApi(
    () => api.containerLogs(containerId, tail),
    [containerId, tail],
    { interval: autoScroll ? 5000 : null }
  );

  useEffect(() => {
    if (autoScroll && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [data, autoScroll]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={tail}
          onChange={e => setTail(Number(e.target.value))}
          className="bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-sm text-gray-300 focus:outline-none"
        >
          <option value={50}>Last 50 lines</option>
          <option value={100}>Last 100 lines</option>
          <option value={200}>Last 200 lines</option>
          <option value={500}>Last 500 lines</option>
        </select>
        <button
          onClick={() => setAutoScroll(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
            autoScroll ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30' : 'bg-gray-800 text-gray-400 border border-gray-700'
          }`}
        >
          {autoScroll ? <><Pause size={12} /> Live</> : <><Play size={12} /> Paused</>}
        </button>
        <button onClick={refresh} className="text-gray-500 hover:text-gray-300 transition-colors">
          <RefreshCw size={14} />
        </button>
        {data && <span className="text-xs text-gray-600">{data.logs?.length} lines</span>}
      </div>

      <div className="bg-black rounded-lg border border-gray-800 h-96 overflow-y-auto font-mono text-xs leading-relaxed">
        {loading && <div className="p-4 text-gray-600 animate-pulse">Loading logs…</div>}
        {error && <div className="p-4 text-red-400">Error: {error}</div>}
        {!loading && !error && data?.logs?.length === 0 && (
          <div className="p-4 text-gray-600">No logs available</div>
        )}
        {data?.logs?.map((entry, i) => (
          <div
            key={i}
            className={`px-3 py-0.5 hover:bg-gray-900/30 ${
              entry.stream === 'stderr' ? 'text-red-400' : 'text-green-400'
            }`}
          >
            {entry.line}
          </div>
        ))}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}

function StatsTab({ containerId, isRunning }) {
  const { data, loading, error, refresh } = useApi(
    () => api.containerStats(containerId),
    [containerId],
    { interval: isRunning ? 5000 : null }
  );

  if (!isRunning) {
    return <div className="text-gray-500 text-center py-10">Container is not running</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-400">Live Stats</h3>
        <button onClick={refresh} className="text-gray-500 hover:text-gray-300 transition-colors">
          <RefreshCw size={14} />
        </button>
      </div>

      {loading && <div className="animate-pulse text-gray-600 text-sm">Fetching stats…</div>}
      {error && <div className="text-red-400 text-sm">Error: {error}</div>}

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* CPU */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">CPU Usage</p>
            <p className="text-3xl font-bold text-emerald-400 mb-3">{data.cpuPercent?.toFixed(2)}%</p>
            <MiniBar value={data.cpuPercent} max={100} color="emerald" />
          </div>

          {/* Memory */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Memory</p>
            <p className="text-3xl font-bold text-blue-400 mb-1">{formatBytes(data.memUsage)}</p>
            <p className="text-xs text-gray-600 mb-3">of {formatBytes(data.memLimit)}</p>
            <MiniBar value={data.memUsage} max={data.memLimit} color="blue" />
          </div>

          {/* Network I/O */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Network I/O</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">↓ Received</span>
                <span className="text-emerald-400 font-mono">{formatBytes(data.netRx)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">↑ Sent</span>
                <span className="text-amber-400 font-mono">{formatBytes(data.netTx)}</span>
              </div>
            </div>
          </div>

          {/* Block I/O */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider">Block I/O</p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Read</span>
                <span className="text-violet-400 font-mono">{formatBytes(data.blkRead)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Write</span>
                <span className="text-pink-400 font-mono">{formatBytes(data.blkWrite)}</span>
              </div>
              {data.pids > 0 && (
                <div className="flex justify-between text-sm pt-1 border-t border-gray-800">
                  <span className="text-gray-400">PIDs</span>
                  <span className="text-gray-300 font-mono">{data.pids}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ContainerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('info');

  const { data: container, loading, error } = useApi(() => api.container(id), [id], { interval: 10000 });

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-800 rounded w-48" />
        <div className="h-64 bg-gray-900 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-400">Error: {error}</p>
        <button onClick={() => navigate('/')} className="mt-4 text-sm text-gray-400 underline">
          ← Back to containers
        </button>
      </div>
    );
  }

  if (!container) return null;

  const isRunning = container.state?.Status === 'running' || container.status === 'running';

  const TABS = [
    { id: 'info', label: 'Info', icon: Info },
    { id: 'logs', label: 'Logs', icon: ScrollText },
    { id: 'stats', label: 'Stats', icon: Activity },
  ];

  return (
    <div>
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-200 text-sm mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to containers
      </button>

      {/* Header */}
      <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-5 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white font-mono">{container.name}</h2>
            <p className="text-sm text-gray-500 mt-1">{container.image}</p>
            {container.composeProject && (
              <span className="text-xs bg-violet-900/30 text-violet-300 border border-violet-800/30 px-2 py-0.5 rounded mt-1 inline-block">
                📦 {container.composeProject}
              </span>
            )}
          </div>
          <StatusBadge state={container.state?.Status || container.status} size="lg" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 mb-6">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>
        {tab === 'info' && <InfoTab container={container} />}
        {tab === 'logs' && <LogsTab containerId={id} />}
        {tab === 'stats' && <StatsTab containerId={id} isRunning={isRunning} />}
      </div>
    </div>
  );
}
