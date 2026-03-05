import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { Container, FolderOpen, Image, Activity } from 'lucide-react';
import ContainerListPage from './pages/ContainerListPage.jsx';
import ContainerDetailPage from './pages/ContainerDetailPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ImagesPage from './pages/ImagesPage.jsx';

function NavItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive
            ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30'
            : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800'
        }`
      }
    >
      <Icon size={16} />
      {label}
    </NavLink>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🐳</span>
            <div>
              <h1 className="text-lg font-bold text-white leading-none">DockerManager</h1>
              <p className="text-xs text-gray-500 leading-none mt-0.5">Container Lifecycle Dashboard</p>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            <NavItem to="/" icon={Container} label="Containers" />
            <NavItem to="/projects" icon={FolderOpen} label="Projects" />
            <NavItem to="/images" icon={Image} label="Images" />
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Routes>
          <Route path="/" element={<ContainerListPage />} />
          <Route path="/containers/:id" element={<ContainerDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/images" element={<ImagesPage />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-3 text-center text-xs text-gray-600">
        DockerManager — Read-Only View
      </footer>
    </div>
  );
}
