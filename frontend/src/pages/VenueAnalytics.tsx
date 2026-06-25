import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, ArrowLeft, BarChart3, Target, TrendingUp, Trophy } from 'lucide-react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { venueApi } from '@/lib/api';
import type { VenueStats } from '@/lib/api';
import { KPICard, ChartCard, LoadingSkeleton, EmptyState, CustomTooltip } from '@/components/shared';
import { CHART_COLORS, getTeamColor, getTeamAbbrev } from '@/lib/utils';

export default function VenueAnalytics() {
  const { filterParams } = useFilters();
  const [selectedVenue, setSelectedVenue] = useState<string | null>(null);

  const venueList = useApi(() => venueApi.getAll(filterParams), [JSON.stringify(filterParams)]);
  const venueStats = useApi(
    () => selectedVenue ? venueApi.getStats(selectedVenue, filterParams) : Promise.resolve(null as unknown as VenueStats),
    [selectedVenue, JSON.stringify(filterParams)]);

  if (selectedVenue && venueStats.data) {
    const v = venueStats.data;
    const winTypeData = [
      { name: 'Bat First Wins', value: v.bat_first_wins, color: '#8B5CF6' },
      { name: 'Field First Wins', value: v.field_first_wins, color: '#3B82F6' },
    ];

    return (
      <div className="page-container">
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setSelectedVenue(null)} className="btn-secondary" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={16} /> Back to Venues
        </motion.button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{v.name}</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>📍 {v.city}</p>
        </motion.div>

        <div className="grid-kpi">
          <KPICard label="Matches Played" value={v.matches ?? 'N/A'} icon={MapPin} color="#8B5CF6" delay={0.1} />
          <KPICard label="Avg 1st Innings" value={v.avg_first_innings_score != null ? Math.round(v.avg_first_innings_score) : 'N/A'} icon={TrendingUp} color="#3B82F6" delay={0.15} />
          <KPICard label="Avg 2nd Innings" value={v.avg_second_innings_score != null ? Math.round(v.avg_second_innings_score) : 'N/A'} icon={BarChart3} color="#06B6D4" delay={0.2} />
          <KPICard label="Highest Score" value={v.highest_score ?? 'N/A'} icon={Trophy} color="#10B981" delay={0.25} />
          <KPICard label="Avg Run Rate" value={v.avg_run_rate ?? 'N/A'} icon={TrendingUp} color="#F59E0B" delay={0.3} format={n => n.toFixed(1)} />
          <KPICard label="Boundary Freq" value={v.boundary_frequency ?? 'N/A'} icon={Target} color="#F43F5E" delay={0.35} format={n => n.toFixed(1) + '%'} />
          <KPICard label="Toss Win Match Win" value={v.toss_win_match_win_pct ?? 'N/A'} icon={MapPin} color="#8B5CF6" delay={0.4} format={n => n.toFixed(1) + '%'} />
        </div>

        <div className="grid-charts">
          <ChartCard title="Batting First vs Chasing Wins" icon={Target}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer width="55%" height={260}>
                <PieChart>
                  <Pie data={winTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={95} dataKey="value" nameKey="name">
                    {winTypeData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {winTypeData.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: d.color }} />
                    <div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{d.name}</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{d.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          <ChartCard title="Team Success at Venue" icon={BarChart3}>
            {v.top_teams && v.top_teams.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={v.top_teams.slice(0, 10)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis dataKey="team" type="category" tick={{ fill: '#94A3B8', fontSize: 11 }} width={120} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="wins" name="Wins" radius={[0, 4, 4, 0]}>
                    {v.top_teams.slice(0, 10).map((entry: any, i: number) => (
                      <Cell key={i} fill={getTeamColor(entry.team) || CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        {/* New Venue Charts */}
        <div className="grid-charts">
          <ChartCard title="Venue Timeline (Avg 1st Innings)" icon={TrendingUp}>
            {v.venue_timeline && v.venue_timeline.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={v.venue_timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="avg_score" name="Avg Score" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={TrendingUp} title="No Timeline Data" description="Not enough seasons played here." />
            )}
          </ChartCard>

          <ChartCard title="Top Batsmen at Venue" icon={BarChart3}>
            {v.top_batsmen && v.top_batsmen.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={v.top_batsmen} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis dataKey="player" type="category" tick={{ fill: '#94A3B8', fontSize: 11 }} width={120} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="runs" name="Runs" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Top Bowlers at Venue" icon={Target}>
            {v.top_bowlers && v.top_bowlers.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={v.top_bowlers} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis dataKey="player" type="category" tick={{ fill: '#94A3B8', fontSize: 11 }} width={120} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="wickets" name="Wickets" fill="#EF4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <div className="grid-charts">
          <ChartCard title="Win Margin Distribution" icon={Target}>
            {v.win_margin_dist && v.win_margin_dist.length > 0 && (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={v.win_margin_dist} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" nameKey="name" label={(props: any) => `${props.name}: ${props.value}`}>
                    {v.win_margin_dist.map((_: any, i: number) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Phase Runs (Avg)" icon={TrendingUp}>
            {v.phase_runs && v.phase_runs.length > 0 && (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={v.phase_runs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="phase" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg_runs" name="Avg Runs" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <div className="grid-charts" style={{ gridTemplateColumns: '1fr' }}>
          <ChartCard title="Recent Form" icon={MapPin}>
            {v.recent_form && v.recent_form.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Date</th><th>Match</th><th>Winner</th><th>Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.recent_form.map((m: any, i: number) => (
                      <tr key={i}>
                        <td style={{ color: 'var(--text-muted)' }}>{m.date}</td>
                        <td style={{ fontWeight: 600 }}>{getTeamAbbrev(m.team1)} vs {getTeamAbbrev(m.team2)}</td>
                        <td style={{ color: getTeamColor(m.winner), fontWeight: 600 }}>{getTeamAbbrev(m.winner)}</td>
                        <td>{m.margin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={MapPin} title="No Recent Matches" description="No recent matches played here." />
            )}
          </ChartCard>
        </div>

        {v.toss_decision_stats && v.toss_decision_stats.length > 0 && (
          <ChartCard title="Toss Decision Distribution" icon={Target}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={v.toss_decision_stats} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="count" nameKey="decision" label={(props: any) => `${props.decision}: ${props.count}`}>
                  {v.toss_decision_stats.map((_, i) => <Cell key={i} fill={CHART_COLORS[i]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Venue Analytics</h1>
        <p className="page-subtitle">Explore performance statistics across IPL venues</p>
      </motion.div>

      {venueList.loading ? <LoadingSkeleton count={6} height={80} /> : venueList.data ? (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', minWidth: '900px' }}>
            <thead>
              <tr>
                <th>Venue</th>
                <th>Matches</th>
                <th>Avg 1st</th>
                <th>Avg 2nd</th>
                <th>High</th>
                <th>Low Def</th>
                <th>RR</th>
                <th>Bat 1st Win</th>
                <th>Chase Win</th>
                <th>Boundaries</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {venueList.data.map((venue, i) => (
                <motion.tr
                  key={venue.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.5) }}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedVenue(venue.name)}
                >
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {venue.name}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{venue.city}</div>
                  </td>
                  <td><span className="badge badge-purple">{venue.matches}</span></td>
                  <td>{venue.avg_first_innings_score != null ? Math.round(venue.avg_first_innings_score) : 'N/A'}</td>
                  <td>{venue.avg_second_innings_score != null ? Math.round(venue.avg_second_innings_score) : 'N/A'}</td>
                  <td>{venue.highest_score ?? 'N/A'}</td>
                  <td>{venue.lowest_defended ?? 'N/A'}</td>
                  <td>{venue.avg_run_rate ?? 'N/A'}</td>
                  <td>{venue.bat_first_win_pct != null ? `${venue.bat_first_win_pct}%` : 'N/A'}</td>
                  <td>{venue.chase_win_pct != null ? `${venue.chase_win_pct}%` : 'N/A'}</td>
                  <td>{venue.boundary_frequency != null ? `${venue.boundary_frequency}%` : 'N/A'}</td>
                  <td><span style={{ color: 'var(--text-accent)', fontSize: '0.8125rem' }}>View →</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={MapPin} title="No Venues Found" description="Venue data is not available" />
      )}
    </div>
  );
}
