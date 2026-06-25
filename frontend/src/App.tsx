import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { FilterProvider } from '@/context/FilterContext';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import PlayerAnalytics from '@/pages/PlayerAnalytics';
import TeamAnalytics from '@/pages/TeamAnalytics';
import VenueAnalytics from '@/pages/VenueAnalytics';
import TournamentTrends from '@/pages/TournamentTrends';
import Leaderboards from '@/pages/Leaderboards';
import ComparePlayers from '@/pages/ComparePlayers';
import CompareTeams from '@/pages/CompareTeams';
import MatchPrediction from '@/pages/MatchPrediction';
import AdminUpload from '@/pages/AdminUpload';
import About from '@/pages/About';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div
        className="main-content"
        style={{
          marginLeft: sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        <Header onMenuClick={() => setMobileOpen(true)} />
        <ErrorBoundary>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/players" element={<PlayerAnalytics />} />
            <Route path="/teams" element={<TeamAnalytics />} />
            <Route path="/venues" element={<VenueAnalytics />} />
            <Route path="/trends" element={<TournamentTrends />} />
            <Route path="/leaderboards" element={<Leaderboards />} />
            <Route path="/compare-players" element={<ComparePlayers />} />
            <Route path="/compare-teams" element={<CompareTeams />} />
            <Route path="/prediction" element={<MatchPrediction />} />
            <Route path="/admin/upload" element={<AdminUpload />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ErrorBoundary>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <FilterProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/*" element={<AppLayout />} />
        </Routes>
      </FilterProvider>
    </BrowserRouter>
  );
}
