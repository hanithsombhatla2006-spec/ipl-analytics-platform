import { useState } from 'react';
import { motion } from 'motion/react';
import { GitCompare, Search, Users, TrendingUp, Target, Award, BarChart3 } from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useApi, useDebounce } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { playerApi } from '@/lib/api';
import type { PlayerProfile, PlayerComparison } from '@/lib/api';
import { ChartCard, EmptyState, CustomTooltip, StatRow } from '@/components/shared';
import { formatDecimal, formatNumber } from '@/lib/utils';

export default function ComparePlayers() {
  const { filterParams } = useFilters();
  const [search1, setSearch1] = useState('');
  const [search2, setSearch2] = useState('');
  const [player1, setPlayer1] = useState('');
  const [player2, setPlayer2] = useState('');
  const [showList1, setShowList1] = useState(false);
  const [showList2, setShowList2] = useState(false);

  const dSearch1 = useDebounce(search1, 300);
  const dSearch2 = useDebounce(search2, 300);

  const list1 = useApi(() => dSearch1 ? playerApi.getAll({ q: dSearch1, ...filterParams }) : Promise.resolve([]), [dSearch1, JSON.stringify(filterParams)]);
  const list2 = useApi(() => dSearch2 ? playerApi.getAll({ q: dSearch2, ...filterParams }) : Promise.resolve([]), [dSearch2, JSON.stringify(filterParams)]);

  const comparison = useApi(
    () => player1 && player2 ? playerApi.compare(player1, player2, filterParams) : Promise.resolve(null as unknown as PlayerComparison),
    [player1, player2, JSON.stringify(filterParams)]);

  const selectPlayer = (num: 1 | 2, name: string) => {
    if (num === 1) { setPlayer1(name); setSearch1(name); setShowList1(false); }
    else { setPlayer2(name); setSearch2(name); setShowList2(false); }
  };

  const p1 = comparison.data?.player1;
  const p2 = comparison.data?.player2;

  const radarData = p1 && p2 ? [
    { metric: 'Runs', p1: Math.min(p1.runs / 50, 100), p2: Math.min(p2.runs / 50, 100) },
    { metric: 'Average', p1: Math.min(p1.batting_average * 2, 100), p2: Math.min(p2.batting_average * 2, 100) },
    { metric: 'SR', p1: Math.min(p1.strike_rate * 0.7, 100), p2: Math.min(p2.strike_rate * 0.7, 100) },
    { metric: 'Fours', p1: Math.min(p1.fours / 3, 100), p2: Math.min(p2.fours / 3, 100) },
    { metric: 'Sixes', p1: Math.min(p1.sixes / 2, 100), p2: Math.min(p2.sixes / 2, 100) },
    { metric: 'Consistency', p1: p1.consistency_score || 0, p2: p2.consistency_score || 0 },
  ] : [];

  const barCompareData = p1 && p2 ? [
    { metric: 'Matches', [p1.name]: p1.matches, [p2.name]: p2.matches },
    { metric: 'Runs', [p1.name]: p1.runs, [p2.name]: p2.runs },
    { metric: 'Fours', [p1.name]: p1.fours, [p2.name]: p2.fours },
    { metric: 'Sixes', [p1.name]: p1.sixes, [p2.name]: p2.sixes },
    { metric: 'Wickets', [p1.name]: p1.wickets || 0, [p2.name]: p2.wickets || 0 },
  ] : [];

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Compare Players</h1>
        <p className="page-subtitle">Head-to-head comparison of two IPL players</p>
      </motion.div>

      {/* Player Selection */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', marginBottom: '32px', alignItems: 'start' }}>
        {/* Player 1 */}
        <div style={{ position: 'relative' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>PLAYER 1</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: '36px' }}
              placeholder="Search player..."
              value={search1}
              onChange={(e) => { setSearch1(e.target.value); setShowList1(true); }}
              onFocus={() => setShowList1(true)}
            />
          </div>
          {showList1 && list1.data && list1.data.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, background: 'var(--bg-card)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-md)', maxHeight: '200px', overflow: 'auto', marginTop: '4px' }}>
              {list1.data.slice(0, 10).map(p => (
                <div key={p.name} onClick={() => selectPlayer(1, p.name)} style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-secondary)', fontSize: '0.875rem', color: 'var(--text-primary)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >{p.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({p.runs} runs)</span></div>
              ))}
            </div>
          )}
        </div>

        {/* VS Badge */}
        <div className="compare-vs" style={{ alignSelf: 'end', marginBottom: '4px' }}>VS</div>

        {/* Player 2 */}
        <div style={{ position: 'relative' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>PLAYER 2</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: '36px' }}
              placeholder="Search player..."
              value={search2}
              onChange={(e) => { setSearch2(e.target.value); setShowList2(true); }}
              onFocus={() => setShowList2(true)}
            />
          </div>
          {showList2 && list2.data && list2.data.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, background: 'var(--bg-card)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-md)', maxHeight: '200px', overflow: 'auto', marginTop: '4px' }}>
              {list2.data.slice(0, 10).map(p => (
                <div key={p.name} onClick={() => selectPlayer(2, p.name)} style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-secondary)', fontSize: '0.875rem', color: 'var(--text-primary)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >{p.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({p.runs} runs)</span></div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Comparison Results */}
      {!player1 || !player2 ? (
        <EmptyState icon={GitCompare} title="Select Two Players" description="Choose two players above to see their head-to-head comparison" />
      ) : comparison.loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ height: 200, width: '100%' }} />
          <div className="skeleton" style={{ height: 300, width: '100%' }} />
        </div>
      ) : p1 && p2 ? (
        <>
          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
            {[p1, p2].map((p, idx) => (
              <motion.div key={p.name} initial={{ opacity: 0, x: idx === 0 ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: idx === 0 ? '#8B5CF6' : '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1.25rem' }}>{p.name.charAt(0)}</div>
                  <div>
                    <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.teams?.join(', ')}</div>
                  </div>
                </div>
                <StatRow label="Matches" value={p.matches} />
                <StatRow label="Runs" value={formatNumber(p.runs)} highlight />
                <StatRow label="Average" value={formatDecimal(p.batting_average || 0)} />
                <StatRow label="Strike Rate" value={formatDecimal(p.strike_rate || 0)} />
                <StatRow label="Fours" value={p.fours} />
                <StatRow label="Sixes" value={p.sixes} />
                <StatRow label="Wickets" value={p.wickets || 0} />
                <StatRow label="Consistency" value={formatDecimal(p.consistency_score || 0)} highlight />
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid-charts">
            <ChartCard title="Radar Comparison" icon={GitCompare}>
              <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.15)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name={p1.name} dataKey="p1" stroke="#8B5CF6" fill="rgba(139,92,246,0.2)" strokeWidth={2} />
                  <Radar name={p2.name} dataKey="p2" stroke="#3B82F6" fill="rgba(59,130,246,0.2)" strokeWidth={2} />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Metric Comparison" icon={BarChart3}>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barCompareData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey={p1.name} fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey={p2.name} fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
