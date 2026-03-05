import React, { useState, useMemo } from 'react';
import { LayoutGrid, List, Search, RefreshCw } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../api.js';
import SummaryBar from '../components/SummaryBar.jsx';
import ContainerCard from '../components/ContainerCard.jsx';

const FILTERS = ['all', 'running', 'stopped', 'paused'];
const SORTS = ['name', 'status', 'created'];

export default function ContainerListPage() {
  const [view, setView] = useState('grid');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('status');

  const { data: containers, loading, error, refresh } = useApi(
    () => api.containers(true),
    [],
    { interval: 15000 }
  );

  const filtered = useMemo(() => {
    if (!containers) return [];
    let list = [...containers];

    // Filter by state
    if (filter === 'running') list = list.filter(c => c.state === 'running');
    else if (filter === 'stopped') list = list.filter(c => c.state !== 'running' && c.state !== 'paused');
    else if (filter === 'paused') list = list.filter(c => c.state === 'paused');

    // Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.image.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'status') {
      const stateOrder = { running: 0, paused: 1, created: 2, exited: 3, dead: 4 };
      list.sort((a, b) => (stateOrder[a.state] ?? 5) - (stateOrder[b.state] ?? 5));
    } else if (sort === 'created') {
      list.sort((a, b) => b.created - a.created);
    }

    return list;
  }, [containers, filter, search, sort]);

  return (
    <div>
      <SummaryBar />

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name or image…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-gray-600"
          />
        </div>

        {/* State filter */}
        <div className="flex items-center bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-gray-600"
        >
          {SORTS.map(s => (
            <option key={s} value={s}>Sort: {s}</option>
          ))}
        </select>

        {/* View toggle */}
        <div className="flex items-center bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => setView('grid')}
            className={`p-2 transition-colors ${view === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2 transition-colors ${view === 'list' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <List size={16} />
          </button>
        </div>

        <button
          onClick={refresh}
          className="p-2 text-gray-500 hover:text-gray-300 transition-colors"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Content */}
      {loading && (
        <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2'}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-900/40 border border-gray-800 rounded-xl h-32 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-6 text-center">
          <p className="text-red-400">⚠ {error}</p>
          <button onClick={refresh} className="mt-2 text-sm text-red-300 underline">Retry</button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16 text-gray-600">
          <div className="text-4xl mb-3">🐳</div>
          <p className="text-lg">No containers found</p>
          <p className="text-sm mt-1">
            {search ? `No matches for "${search}"` : 'No containers match the current filter'}
          </p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div>
          <p className="text-xs text-gray-600 mb-3">{filtered.length} container{filtered.length !== 1 ? 's' : ''}</p>
          {view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(c => (
                <ContainerCard key={c.id} container={c} view="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(c => (
                <ContainerCard key={c.id} container={c} view="list" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
