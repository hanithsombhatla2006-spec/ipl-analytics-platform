import { useState } from 'react';
import { motion } from 'motion/react';
import { Users, Search, TrendingUp, Target, Award, BarChart3, ArrowLeft, Star, Trophy, Activity } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, RadialBarChart, RadialBar,
  PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { useApi, useDebounce } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { playerApi } from '@/lib/api';
import type { PlayerProfile, PlayerSeasonStats } from '@/lib/api';
import { KPICard, ChartCard, LoadingSkeleton, EmptyState, CustomTooltip } from '@/components/shared';
import { CHART_COLORS, formatDecimal } from '@/lib/utils';

export default function PlayerAnalytics() {
  const { filterParams } = useFilters();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const debouncedQuery = useDebounce(searchQuery, 300);

  const playerList = useApi(
    () => playerApi.getAll({ q: debouncedQuery || undefined, ...filterParams }),
    [debouncedQuery, JSON.stringify(filterParams)]);

  const profile = useApi(
    () => selectedPlayer ? playerApi.getProfile(selectedPlayer, filterParams) : Promise.resolve(null as unknown as PlayerProfile),
    [selectedPlayer, JSON.stringify(filterParams)]);

  const seasons = useApi(
    () => selectedPlayer ? playerApi.getSeasons(selectedPlayer, filterParams) : Promise.resolve([] as PlayerSeasonStats[]),
    [selectedPlayer, JSON.stringify(filterParams)]);

  if (selectedPlayer && profile.data) {
    const p = profile.data;
    const consistencyData = [{ name: 'Score', value: Math.min(p.consistency_score || 0, 100), fill: '#8B5CF6' }];
    const paceSpinData = [
      { name: 'vs Pace', value: p.runs_vs_pace || 0, color: '#3B82F6' },
      { name: 'vs Spin', value: p.runs_vs_spin || 0, color: '#8B5CF6' }
    ];

    return (
      <div className="page-container">
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setSelectedPlayer(null)}
          className="btn-secondary"
          style={{ marginBottom: '24px' }}
        >
          <ArrowLeft size={16} /> Back to Players
        </motion.button>

        {/* Player Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: '32px', marginBottom: '24px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.5rem', fontWeight: 700, color: 'white',
            }}>
              {p.name.charAt(0)}
            </div>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</h1>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                {p.teams?.map(team => (
                  <span key={team} className="badge badge-purple">{team}</span>
                ))}
              </div>
            </div>
            {p.player_of_match_awards > 0 && (
              <div style={{ marginLeft: 'auto', textAlign: 'center' }}>
                <Award size={24} style={{ color: '#F59E0B' }} />
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#F59E0B' }}>{p.player_of_match_awards}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MoM Awards</div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Role-Aware KPIs */}
        <div className="grid-kpi">
          <KPICard label="Matches" value={p.matches} icon={Trophy} color="#8B5CF6" delay={0.1} />
          
          {(p.player_role === 'Batter' || p.player_role === 'All-Rounder') && (
            <>
              <KPICard label="Runs" value={p.runs} icon={TrendingUp} color="#3B82F6" delay={0.15} />
              <KPICard label="Highest Score" value={p.highest_score || 0} icon={Star} color="#F59E0B" delay={0.2} />
              <KPICard label="Average" value={Number(p.batting_average?.toFixed(1)) || 0} icon={BarChart3} color="#06B6D4" delay={0.25} format={(n) => formatDecimal(n)} />
              <KPICard label="Strike Rate" value={Number(p.strike_rate?.toFixed(1)) || 0} icon={Target} color="#10B981" delay={0.3} format={(n) => formatDecimal(n)} />
              <KPICard label="100s / 50s" value={`${p.hundreds || 0} / ${p.fifties || 0}`} icon={Award} color="#F43F5E" delay={0.35} />
              <KPICard label="Boundary %" value={p.boundary_percentage || 0} icon={TrendingUp} color="#8B5CF6" delay={0.4} format={(n) => `${n}%`} />
            </>
          )}

          {(p.player_role === 'Bowler' || p.player_role === 'All-Rounder') && (
            <>
              <KPICard label="Wickets" value={p.wickets} icon={Target} color="#EF4444" delay={0.45} />
              <KPICard label="Best Bowling" value={p.best_bowling || "0/0"} icon={Star} color="#F59E0B" delay={0.5} />
              <KPICard label="Economy" value={Number(p.economy?.toFixed(2)) || 0} icon={Activity} color="#10B981" delay={0.55} format={(n) => formatDecimal(n)} />
              <KPICard label="Bowling Avg" value={Number(p.bowling_average?.toFixed(1)) || 0} icon={BarChart3} color="#06B6D4" delay={0.6} format={(n) => formatDecimal(n)} />
              <KPICard label="Dot Ball %" value={p.dot_ball_percentage || 0} icon={Target} color="#64748B" delay={0.65} format={(n) => `${n}%`} />
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid-charts">
          <ChartCard title="Season-wise Runs" icon={TrendingUp} loading={seasons.loading}>
            {seasons.data && seasons.data.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={seasons.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="runs" name="Runs" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Strike Rate Trend" icon={Target} loading={seasons.loading}>
            {seasons.data && seasons.data.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={seasons.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="strike_rate" name="Strike Rate" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* Phase Stats & Opponent Analysis */}
        <div className="grid-charts">
          <ChartCard title="Phase Stats (Batting)" icon={Target}>
            {p.phase_stats && p.phase_stats.powerplay ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.1)', borderLeft: '4px solid #3B82F6', borderRadius: '4px' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Powerplay (1-6)</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Runs: {p.phase_stats.powerplay.runs} | SR: {p.phase_stats.powerplay.strike_rate}</div>
                </div>
                <div style={{ padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderLeft: '4px solid #F59E0B', borderRadius: '4px' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Middle Overs (7-15)</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Runs: {p.phase_stats.middle_overs.runs} | SR: {p.phase_stats.middle_overs.strike_rate}</div>
                </div>
                <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid #EF4444', borderRadius: '4px' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>Death Overs (16-20)</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Runs: {p.phase_stats.death_overs.runs} | SR: {p.phase_stats.death_overs.strike_rate}</div>
                </div>
              </div>
            ) : (
              <EmptyState icon={Target} title="No Phase Data" description="Not enough data available" />
            )}
          </ChartCard>

          <ChartCard title="Opponent Analysis (Runs)" icon={BarChart3}>
            {p.opponent_analysis && p.opponent_analysis.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={p.opponent_analysis.slice(0, 10)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis dataKey="opponent" type="category" tick={{ fill: '#94A3B8', fontSize: 11 }} width={110} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="runs" name="Runs" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={BarChart3} title="No Opponent Data" description="Not enough data available" />
            )}
          </ChartCard>
        </div>

        <div className="grid-charts">
          <ChartCard title="Boundaries per Season" icon={BarChart3} loading={seasons.loading}>
            {seasons.data && seasons.data.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={seasons.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="fours" name="Fours" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sixes" name="Sixes" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Consistency Score">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
              <ResponsiveContainer width="100%" height={200}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={consistencyData} startAngle={180} endAngle={0}>
                  <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'var(--bg-elevated)' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: '-40px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-accent)' }}>{(p.consistency_score || 0).toFixed(1)}</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>out of 100</div>
              </div>
            </div>
          </ChartCard>

          <ChartCard title="Runs vs Pace/Spin" icon={Target}>
            {p.runs > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={paceSpinData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" nameKey="name" label={(props: any) => `${props.name}: ${props.value}`}>
                    {paceSpinData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={Target} title="No Data Available" description="Player has not scored enough runs." />
            )}
          </ChartCard>
        </div>

        {/* Season Stats Table */}
        <ChartCard title="Season-by-Season Breakdown" icon={BarChart3} loading={seasons.loading}>
          {seasons.data && seasons.data.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Season</th><th>Matches</th><th>Runs</th><th>Average</th><th>SR</th><th>4s</th><th>6s</th><th>Wickets</th>
                  </tr>
                </thead>
                <tbody>
                  {seasons.data.map((s) => (
                    <tr key={s.season}>
                      <td style={{ fontWeight: 600 }}>{s.season}</td>
                      <td>{s.matches}</td>
                      <td style={{ color: 'var(--text-accent)', fontWeight: 600 }}>{s.runs}</td>
                      <td>{s.batting_average === null ? 'N/A' : formatDecimal(s.batting_average || 0)}</td>
                      <td>{formatDecimal(s.strike_rate || 0)}</td>
                      <td>{s.fours}</td>
                      <td>{s.sixes}</td>
                      <td>{s.wickets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ChartCard>
      </div>
    );
  }

  // Player list view
  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Player Analytics</h1>
        <p className="page-subtitle">Search and analyze individual player performance</p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: '24px', position: 'relative', maxWidth: '500px' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="input-field"
          placeholder="Search players by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '42px' }}
        />
      </motion.div>

      {/* Player List */}
      {playerList.loading ? (
        <LoadingSkeleton count={6} height={80} />
      ) : playerList.data && playerList.data.length > 0 ? (
        <div className="grid-cards">
          {playerList.data.slice(0, 50).map((player, i) => (
            <motion.div
              key={player.name}
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.5) }}
              style={{ padding: '20px', cursor: 'pointer' }}
              onClick={() => setSelectedPlayer(player.name)}
              whileHover={{ scale: 1.02 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  background: 'var(--gradient-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, color: 'white', fontSize: '1rem', flexShrink: 0,
                }}>
                  {player.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>{player.name}</div>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{player.matches} matches</span>
                    <span style={{ fontSize: '0.75rem', color: '#8B5CF6' }}>{player.runs} runs</span>
                    <span style={{ fontSize: '0.75rem', color: '#06B6D4' }}>{player.wickets} wkts</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Users} title="No Players Found" description="Try searching with a different name" />
      )}
    </div>
  );
}

