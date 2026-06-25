import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Users, Trophy, MapPin, TrendingUp,
  Medal, GitCompare, Zap, Info, ChevronLeft,
  ChevronRight, Activity, Upload, BarChart3
} from 'lucide-react';

const navItems = [
  { section: 'Overview', items: [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ]},
  { section: 'Analytics', items: [
    { path: '/players', label: 'Player Analytics', icon: Users },
    { path: '/teams', label: 'Team Analytics', icon: Trophy },
    { path: '/venues', label: 'Venue Analytics', icon: MapPin },
    { path: '/trends', label: 'Tournament Trends', icon: TrendingUp },
  ]},
  { section: 'Rankings', items: [
    { path: '/leaderboards', label: 'Leaderboards', icon: Medal },
  ]},
  { section: 'Compare', items: [
    { path: '/compare-players', label: 'Compare Players', icon: GitCompare },
    { path: '/compare-teams', label: 'Compare Teams', icon: BarChart3 },
  ]},
  { section: 'Predict', items: [
    { path: '/prediction', label: 'Match Prediction', icon: Zap },
  ]},
  { section: 'Admin', items: [
    { path: '/admin/upload', label: 'Data Management', icon: Upload },
  ]},
  { section: 'Info', items: [
    { path: '/about', label: 'About Project', icon: Info },
  ]},
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[99] lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}
        style={{ width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <Activity size={28} style={{ color: '#8B5CF6', flexShrink: 0 }} />
          {!collapsed && (
            <h1 style={{ fontSize: '1.1rem' }}>IPL Analytics</h1>
          )}
        </div>

        {/* Navigation */}
        <nav className="nav-section">
          {navItems.map((section) => (
            <div key={section.section}>
              {!collapsed && (
                <div className="nav-section-title">{section.section}</div>
              )}
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                  onClick={onMobileClose}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="nav-icon" size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Toggle button */}
        <button
          onClick={onToggle}
          className="hidden lg:flex items-center justify-center p-3 border-t"
          style={{
            borderColor: 'var(--border-secondary)',
            color: 'var(--text-secondary)',
            background: 'transparent',
            cursor: 'pointer',
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>
    </>
  );
}
