import { Menu, Search, Filter, X } from 'lucide-react';
import { useFilters } from '@/context/FilterContext';
import { useState } from 'react';

interface HeaderProps {
  onMenuClick: () => void;
  title?: string;
}

export default function Header({ onMenuClick, title }: HeaderProps) {
  const { filters, options, setFilter, resetFilters } = useFilters();
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = filters.season !== 'all' || filters.team !== 'all' || filters.venue !== 'all' || filters.player !== '';

  return (
    <header
      style={{
        height: 'var(--header-height)',
        borderBottom: '1px solid var(--border-secondary)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden"
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          padding: '4px',
        }}
      >
        <Menu size={24} />
      </button>

      {/* Title */}
      {title && (
        <h2 style={{
          fontSize: '1.125rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginRight: 'auto',
        }}>
          {title}
        </h2>
      )}

      {!title && <div style={{ flex: 1 }} />}

      {/* Filter toggle */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`btn-secondary ${hasActiveFilters ? 'badge-purple' : ''}`}
        style={{
          padding: '8px 16px',
          fontSize: '0.8125rem',
          position: 'relative',
        }}
      >
        <Filter size={16} />
        Filters
        {hasActiveFilters && (
          <span style={{
            position: 'absolute',
            top: -4,
            right: -4,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#8B5CF6',
          }} />
        )}
      </button>

      {/* Filter panel */}
      {showFilters && (
        <div
          style={{
            position: 'absolute',
            top: 'var(--header-height)',
            right: 24,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            zIndex: 50,
            minWidth: '320px',
            boxShadow: 'var(--shadow-xl)',
          }}
          className="animate-fade-in-down"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Global Filters</span>
            <button
              onClick={() => { resetFilters(); setShowFilters(false); }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-accent)',
                cursor: 'pointer',
                fontSize: '0.8125rem',
              }}
            >
              Reset All
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Season</label>
              <select
                className="select-field"
                value={filters.season}
                onChange={(e) => setFilter('season', e.target.value)}
              >
                <option value="all">All Seasons</option>
                {options.seasons.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Team</label>
              <select
                className="select-field"
                value={filters.team}
                onChange={(e) => setFilter('team', e.target.value)}
              >
                <option value="all">All Teams</option>
                {options.teams.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Venue</label>
              <select
                className="select-field"
                value={filters.venue}
                onChange={(e) => setFilter('venue', e.target.value)}
              >
                <option value="all">All Venues</option>
                {options.venues.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Player</label>
              <select
                className="select-field"
                value={filters.player}
                onChange={(e) => setFilter('player', e.target.value)}
              >
                <option value="">All Players</option>
                {options.players.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
