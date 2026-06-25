import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Trophy, Users, Shield, TrendingUp, Target, Calendar, Award, Search } from 'lucide-react';
import {
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { dashboardApi } from '@/lib/api';
import { KPICard, ChartCard, KPISkeleton, LoadingSkeleton, CustomTooltip } from '@/components/shared';
import { CHART_COLORS, getTeamColor, getTeamAbbrev, formatNumber } from '@/lib/utils';

export default function Dashboard() {
  const navigate = useNavigate();
  const { filterParams, setFilter } = useFilters();
  const deps = [JSON.stringify(filterParams)];

  const summary = useApi(() => dashboardApi.getSummary(filterParams), deps);
  const seasonRuns = useApi(() => dashboardApi.getSeasonRuns(filterParams), deps);
  const teamWins = useApi(() => dashboardApi.getTeamWins(filterParams), deps);
  const tossImpact = useApi(() => dashboardApi.getTossImpact(filterParams), deps);
  const seasonWickets = useApi(() => dashboardApi.getSeasonWickets(filterParams), deps);
  const recentMatches = useApi(() => dashboardApi.getRecentMatches(), []);

  const tossData = tossImpact.data ? [
    { name: 'Bat First Wins', value: tossImpact.data.bat_first_wins, color: '#8B5CF6' },
    { name: 'Field First Wins', value: tossImpact.data.field_first_wins, color: '#3B82F6' },
  ] : [];

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Dashboard Overview</h1>
        <p className="page-subtitle">Key IPL statistics and performance metrics at a glance</p>
      </motion.div>

      {/* Dashboard Top Widgets */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Global Search */}
        <motion.div className="glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>Global Player Search</h3>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-field"
              placeholder="Search any player..."
              style={{ paddingLeft: '42px', width: '100%' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value) {
                  navigate(`/players?q=${e.currentTarget.value}`);
                }
              }}
            />
          </div>
        </motion.div>

        {/* Quick Compare & Filter */}
        <motion.div className="glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Quick Actions</h3>
            <select 
              className="input-field" 
              style={{ width: 'auto', padding: '4px 12px', fontSize: '0.875rem' }}
              value={filterParams.season || 'all'}
              onChange={(e) => setFilter('season', e.target.value)}
            >
              <option value="">All Seasons</option>
              {Array.from({ length: 17 }, (_, i) => 2008 + i).map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-primary" onClick={() => navigate('/compare-players')} style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: '8px' }}>
              <Users size={16} /> Compare Players
            </button>
            <button className="btn-secondary" onClick={() => navigate('/compare-teams')} style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: '8px' }}>
              <Shield size={16} /> Compare Teams
            </button>
          </div>
        </motion.div>
      </div>

      {/* KPI Cards */}
      {summary.loading ? (
        <KPISkeleton count={5} />
      ) : summary.data ? (
        <div className="grid-kpi">
          <KPICard label="Total Matches" value={summary.data.total_matches} icon={Trophy} color="#8B5CF6" delay={0} onClick={() => navigate('/trends')} />
          <KPICard label="Total Players" value={summary.data.total_players} icon={Users} color="#3B82F6" delay={0.1} onClick={() => navigate('/players')} />
          <KPICard label="Total Teams" value={summary.data.total_teams} icon={Shield} color="#06B6D4" delay={0.2} onClick={() => navigate('/teams')} />
          <KPICard label="Total Runs" value={summary.data.total_runs} icon={TrendingUp} color="#10B981" delay={0.3} />
          <KPICard label="Total Wickets" value={summary.data.total_wickets} icon={Target} color="#F59E0B" delay={0.4} />
        </div>
      ) : null}

      {/* Highlight Cards */}
      {summary.data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <motion.div 
            className="glass-card clickable-card" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5 }} 
            style={{ padding: '24px', cursor: 'pointer' }}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(`/players?q=${summary.data?.highest_score?.player}`)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <Award size={20} style={{ color: '#F59E0B' }} />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Highest Individual Score</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{summary.data?.highest_score?.runs || 'N/A'}</div>
            <div style={{ color: 'var(--text-accent)', fontSize: '0.875rem' }}>{summary.data?.highest_score?.player || ''}</div>
          </motion.div>
          <motion.div 
            className="glass-card clickable-card" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }} 
            style={{ padding: '24px', cursor: 'pointer' }}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(`/players?q=${summary.data?.best_bowling?.player}`)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <Target size={20} style={{ color: '#EF4444' }} />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Best Bowling Figure</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{summary.data?.best_bowling?.wickets || 'N/A'} wickets</div>
            <div style={{ color: 'var(--text-accent)', fontSize: '0.875rem' }}>{summary.data?.best_bowling?.player || ''}</div>
          </motion.div>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid-charts">
        <ChartCard title="Season-wise Runs" icon={BarChart as any} loading={seasonRuns.loading}>
          {seasonRuns.data && (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={seasonRuns.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="total_runs" 
                  name="Total Runs" 
                  fill="#8B5CF6" 
                  radius={[4, 4, 0, 0]} 
                  onClick={() => navigate('/trends')}
                  style={{ cursor: 'pointer' }}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Team Win Distribution" icon={Trophy} loading={teamWins.loading}>
          {teamWins.data && (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={teamWins.data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  dataKey="wins"
                  nameKey="team"
                  label={(props: any) => `${getTeamAbbrev(props.team)} (${props.wins})`}
                  labelLine={{ stroke: '#64748B' }}
                >
                  {teamWins.data.map((entry) => (
                    <Cell 
                      key={entry.team} 
                      fill={getTeamColor(entry.team)} 
                      onClick={() => navigate(`/teams`)}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-charts">
        <ChartCard title="Toss Impact Analysis" icon={Target} loading={tossImpact.loading}>
          {tossData.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <ResponsiveContainer width="60%" height={250}>
                <PieChart>
                  <Pie data={tossData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" nameKey="name">
                    {tossData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {tossData.map((item) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: item.color }} />
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{item.name}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</span>
                  </div>
                ))}
                {tossImpact.data && (
                  <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Toss Winner = Match Winner</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-accent)' }}>
                      {((tossImpact.data.toss_winner_match_winner / tossImpact.data.total_matches) * 100).toFixed(1)}%
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Season-wise Wickets" icon={TrendingUp} loading={seasonWickets.loading}>
          {seasonWickets.data && (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={seasonWickets.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="total_wickets" 
                  name="Wickets" 
                  stroke="#06B6D4" 
                  fill="rgba(6,182,212,0.15)" 
                  strokeWidth={2} 
                  activeDot={{ onClick: () => navigate('/trends'), style: { cursor: 'pointer' } }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Recent Matches */}
      <ChartCard title="Recent Matches" icon={Calendar} loading={recentMatches.loading}>
        {recentMatches.data && (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Team 1</th>
                  <th>Team 2</th>
                  <th>Winner</th>
                  <th>Margin</th>
                  <th>Venue</th>
                  <th>Player of Match</th>
                </tr>
              </thead>
              <tbody>
                {recentMatches.data.map((match) => (
                  <tr 
                    key={match.id} 
                    onClick={() => navigate(`/trends`)}
                    style={{ cursor: 'pointer' }}
                    className="clickable-row"
                  >
                    <td>{match.date}</td>
                    <td><span className="badge" style={{ background: `${getTeamColor(match.team1)}20`, color: getTeamColor(match.team1) }}>{getTeamAbbrev(match.team1)}</span></td>
                    <td><span className="badge" style={{ background: `${getTeamColor(match.team2)}20`, color: getTeamColor(match.team2) }}>{getTeamAbbrev(match.team2)}</span></td>
                    <td style={{ fontWeight: 600, color: getTeamColor(match.winner) }}>{getTeamAbbrev(match.winner)}</td>
                    <td>{match.win_by_runs > 0 ? `${match.win_by_runs} runs` : `${match.win_by_wickets} wickets`}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{match.venue}</td>
                    <td>{match.player_of_match}</td>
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
