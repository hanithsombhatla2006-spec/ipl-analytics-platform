import { useState } from 'react';
import { motion } from 'motion/react';
import { Medal, TrendingUp, Target, Zap, ChevronDown } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { playerApi } from '@/lib/api';
import { LoadingSkeleton, EmptyState, RankBadge } from '@/components/shared';
import { formatDecimal } from '@/lib/utils';

type TabType = 'batting' | 'bowling' | 'strike_rate' | 'economy' | 'sixes' | 'fours' | 'hundreds' | 'fifties';

const tabs: { key: TabType; label: string; icon: any; primaryLabel: string; secondaryLabel: string }[] = [
  { key: 'batting', label: 'Top Batsmen', icon: TrendingUp, primaryLabel: 'Runs', secondaryLabel: 'Average' },
  { key: 'bowling', label: 'Top Bowlers', icon: Target, primaryLabel: 'Wickets', secondaryLabel: 'Economy' },
  { key: 'strike_rate', label: 'Best Strike Rates', icon: Zap, primaryLabel: 'Strike Rate', secondaryLabel: 'Runs' },
  { key: 'economy', label: 'Best Economy', icon: ChevronDown, primaryLabel: 'Economy', secondaryLabel: 'Wickets' },
  { key: 'sixes', label: 'Most Sixes', icon: Zap, primaryLabel: 'Sixes', secondaryLabel: 'Runs' },
  { key: 'fours', label: 'Most Fours', icon: Zap, primaryLabel: 'Fours', secondaryLabel: 'Runs' },
  { key: 'hundreds', label: 'Most Hundreds', icon: Medal, primaryLabel: 'Hundreds', secondaryLabel: 'Runs' },
  { key: 'fifties', label: 'Most Fifties', icon: Medal, primaryLabel: 'Fifties', secondaryLabel: 'Runs' },
];

export default function Leaderboards() {
  const [activeTab, setActiveTab] = useState<TabType>('batting');
  const { filterParams } = useFilters();

  const currentTab = tabs.find(t => t.key === activeTab)!;

  const deps = [activeTab, JSON.stringify(filterParams)];

  const leaderboard = useApi(
    () => playerApi.getLeaderboard({
      type: activeTab,
      limit: 25,
      ...filterParams,
    }),
    deps
  );

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Leaderboards</h1>
        <p className="page-subtitle">Top performers across all IPL seasons</p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          flexWrap: 'wrap',
          padding: '4px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-secondary)',
          width: 'fit-content',
        }}
      >
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 18px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: activeTab === tab.key ? 'var(--gradient-primary)' : 'transparent',
              color: activeTab === tab.key ? 'white' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </motion.div>


      {/* Table */}
      {leaderboard.loading ? (
        <LoadingSkeleton count={10} height={50} />
      ) : leaderboard.data && leaderboard.data.length > 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="chart-container">
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>Rank</th>
                  <th>Player</th>
                  <th>Matches</th>
                  <th style={{ color: 'var(--text-accent)' }}>{currentTab.primaryLabel}</th>
                  {leaderboard.data[0]?.secondary_label && <th>{leaderboard.data[0].secondary_label}</th>}
                </tr>
              </thead>
              <tbody>
                {leaderboard.data.map((entry, i) => (
                  <motion.tr
                    key={entry.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <td><RankBadge rank={entry.rank || i + 1} /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          background: 'var(--gradient-primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, color: 'white', fontSize: '0.75rem', flexShrink: 0,
                        }}>
                          {entry.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.name}</div>
                          {entry.team && <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>{entry.team}</div>}
                        </div>
                      </div>
                    </td>
                    <td>{entry.matches}</td>
                    <td style={{ fontWeight: 700, color: 'var(--text-accent)', fontSize: '1rem' }}>
                      {typeof entry.value === 'number' && entry.value % 1 !== 0
                        ? formatDecimal(entry.value)
                        : entry.value}
                    </td>
                    {entry.secondary_value !== undefined && (
                      <td>{typeof entry.secondary_value === 'number' && entry.secondary_value % 1 !== 0
                        ? formatDecimal(entry.secondary_value)
                        : entry.secondary_value}</td>
                    )}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <EmptyState icon={Medal} title="No Data Available" description="Adjust your filters or check back later" />
      )}
    </div>
  );
}
