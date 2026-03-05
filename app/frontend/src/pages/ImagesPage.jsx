import React, { useState } from 'react';
import { RefreshCw, Image, Search } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../api.js';

function formatDate(ts) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ImagesPage() {
  const [search, setSearch] = useState('');
  const { data: images, loading, error, refresh } = useApi(() => api.images(), [], { interval: 30000 });

  const filtered = images?.filter(img =>
    !search || img.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  ) || [];

  const totalSize = filtered.reduce((s, img) => s + img.size, 0);
  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Image size={20} className="text-blue-400" />
            Docker Images
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {!loading && images ? `${images.length} images · ${formatBytes(images.reduce((s, i) => s + i.size, 0))} total` : 'Loading…'}
          </p>
        </div>
        <button onClick={refresh} className="text-gray-500 hover:text-gray-300 transition-colors">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search images…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-gray-600"
        />
      </div>

      {loading && (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-900/40 border border-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-6 text-center">
          <p className="text-red-400">⚠ {error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-12 px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-800 bg-gray-900/40">
            <div className="col-span-5">Image</div>
            <div className="col-span-3">ID</div>
            <div className="col-span-2">Size</div>
            <div className="col-span-2">Created</div>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-600">
              <div className="text-3xl mb-2">📦</div>
              <p>No images found</p>
            </div>
          )}

          {filtered.map((img, i) => (
            <div
              key={img.id}
              className={`grid grid-cols-12 px-4 py-3 text-sm items-start border-b border-gray-800/50 last:border-0 hover:bg-gray-800/20 transition-colors ${
                i % 2 === 0 ? '' : 'bg-gray-900/20'
              }`}
            >
              <div className="col-span-5 min-w-0">
                {img.tags.map(tag => (
                  <div key={tag} className="font-mono text-xs text-gray-200 truncate">
                    {tag}
                  </div>
                ))}
              </div>
              <div className="col-span-3">
                <span className="font-mono text-xs text-gray-500">{img.shortId}</span>
              </div>
              <div className="col-span-2">
                <span className="text-blue-400 font-mono text-xs">{img.sizeHuman}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500 text-xs">{formatDate(img.created)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
