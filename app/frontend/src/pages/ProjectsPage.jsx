import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, RefreshCw, FolderOpen } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

const HEALTH_CONFIG = {
  healthy: { label: 'All Up', class: 'text-emerald-400 bg-emerald-900/20 border-emerald-800/40' },
  partial: { label: 'Partial', class: 'text-amber-400 bg-amber-900/20 border-amber-800/40' },
  down: { label: 'All Down', class: 'text-red-400 bg-red-900/20 border-red-800/40' },
  unknown: { label: 'Unknown', class: 'text-gray-400 bg-gray-900/20 border-gray-800/40' },
};

function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(project.health !== 'down');
  const navigate = useNavigate();
  const health = HEALTH_CONFIG[project.health] || HEALTH_CONFIG.unknown;

  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-800/30 transition-colors"
      >
        {expanded ? <ChevronDown size={16} className="text-gray-500 flex-shrink-0" /> : <ChevronRight size={16} className="text-gray-500 flex-shrink-0" />}
        <div className="flex-1 text-left min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-base font-bold font-mono ${project.isStandalone ? 'text-gray-400' : 'text-white'}`}>
              {project.isStandalone ? '— Standalone Containers' : project.name}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded border font-medium ${health.class}`}>
              {health.label}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {project.containers.length} container{project.containers.length !== 1 ? 's' : ''} · {project.runningCount} running
          </p>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-800">
          {project.containers.map(c => (
            <div
              key={c.id}
              onClick={() => navigate(`/containers/${c.id}`)}
              className="flex items-center gap-3 px-5 py-3 hover:bg-gray-800/20 cursor-pointer border-b border-gray-800/50 last:border-0 transition-colors"
            >
              <StatusBadge state={c.state} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-mono text-gray-200 truncate">{c.name}</p>
                <p className="text-xs text-gray-600 truncate">{c.image}</p>
              </div>
              {c.service && (
                <span className="text-xs text-violet-400 bg-violet-900/20 px-2 py-0.5 rounded hidden sm:inline">
                  {c.service}
                </span>
              )}
              {c.ports?.filter(p => p.PublicPort).slice(0, 2).map(p => (
                <span key={`${p.PublicPort}`} className="text-xs font-mono text-gray-500 hidden md:inline">
                  :{p.PublicPort}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProjectsPage() {
  const { data: projects, loading, error, refresh } = useApi(
    () => api.compose(),
    [],
    { interval: 20000 }
  );

  const named = projects?.filter(p => !p.isStandalone) || [];
  const standalone = projects?.find(p => p.isStandalone);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderOpen size={20} className="text-violet-400" />
            Compose Projects
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {!loading && projects ? `${named.length} project${named.length !== 1 ? 's' : ''}` : 'Loading…'}
          </p>
        </div>
        <button onClick={refresh} className="text-gray-500 hover:text-gray-300 transition-colors">
          <RefreshCw size={16} />
        </button>
      </div>

      {loading && (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-900/40 border border-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-6 text-center">
          <p className="text-red-400">⚠ {error}</p>
          <button onClick={refresh} className="mt-2 text-sm text-red-300 underline">Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          {named.length === 0 && !standalone && (
            <div className="text-center py-16 text-gray-600">
              <div className="text-4xl mb-3">📦</div>
              <p>No Compose projects found</p>
            </div>
          )}
          {named.map(p => (
            <ProjectCard key={p.name} project={p} />
          ))}
          {standalone && standalone.containers.length > 0 && (
            <ProjectCard project={standalone} />
          )}
        </div>
      )}
    </div>
  );
}
