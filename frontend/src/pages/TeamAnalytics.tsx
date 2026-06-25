import { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, ArrowLeft, Shield, TrendingUp, Home, Target, Coins } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { teamApi } from '@/lib/api';
import type { TeamStats } from '@/lib/api';
import { KPICard, ChartCard, LoadingSkeleton, EmptyState, CustomTooltip } from '@/components/shared';
import { getTeamColor, getTeamAbbrev, formatPercent, formatDecimal, CHART_COLORS } from '@/lib/utils';

export default function TeamAnalytics() {
  const { filterParams } = useFilters();
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  const teamList = useApi(() => teamApi.getAll(filterParams), [JSON.stringify(filterParams)]);
  const teamStats = useApi(
    () => selectedTeam ? teamApi.getStats(selectedTeam, filterParams) : Promise.resolve(null as unknown as TeamStats),
    [selectedTeam, JSON.stringify(filterParams)]);

  if (selectedTeam && teamStats.data) {
    const t = teamStats.data;
    const teamColor = getTeamColor(selectedTeam);

    const homeAwayData = [
      { name: 'Home Wins', wins: t.home_wins, losses: t.home_losses },
      { name: 'Away Wins', wins: t.away_wins, losses: t.away_losses },
    ];

    const batFieldData = [
      { name: 'Bat First Wins', value: t.bat_first_wins, color: '#8B5CF6' },
      { name: 'Field First Wins', value: t.field_first_wins, color: '#3B82F6' },
    ];

    const matchupsData = t.opponent_matchups?.map(m => ({
      subject: getTeamAbbrev(m.opponent),
      A: m.wins,
      fullMark: Math.max(m.matches, 1)
    })) || [];

    return (
      <div className="page-container">
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setSelectedTeam(null)} className="btn-secondary" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={16} /> Back to Teams
        </motion.button>

        {/* Team Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '32px', marginBottom: '24px', borderLeft: `4px solid ${teamColor}` }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: teamColor }}>{t.name}</h1>
          <div style={{ display: 'flex', gap: '20px', marginTop: '8px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-secondary)' }}>🏆 {t.titles || 0} Titles</span>
            <span style={{ color: 'var(--text-secondary)' }}>📊 {t.win_percentage != null ? formatPercent(t.win_percentage) : 'N/A'} Win Rate</span>
          </div>
        </motion.div>

        {/* KPIs */}
        <div className="grid-kpi">
          <KPICard label="Matches" value={t.matches ?? 'N/A'} icon={Shield} color={teamColor} delay={0.1} />
          <KPICard label="Wins" value={t.wins ?? 'N/A'} icon={Trophy} color="#10B981" delay={0.15} />
          <KPICard label="Win %" value={t.win_percentage != null ? Number(t.win_percentage.toFixed(1)) : 'N/A'} icon={Coins} color="#F59E0B" delay={0.2} format={n => n.toFixed(1) + '%'} />
          <KPICard label="Highest Score" value={t.highest_score || 'N/A'} icon={TrendingUp} color="#3B82F6" delay={0.25} />
          <KPICard label="Lowest Defended" value={t.lowest_successful_defence || 'N/A'} icon={Shield} color="#8B5CF6" delay={0.3} />
          <KPICard label="Highest Chase" value={t.highest_chase || 'N/A'} icon={Trophy} color="#10B981" delay={0.35} />
          <KPICard label="Avg PP Score" value={t.avg_powerplay_score || 'N/A'} icon={TrendingUp} color="#F59E0B" delay={0.4} />
          <KPICard label="Avg Death Overs" value={t.avg_death_score ? Number(t.avg_death_score.toFixed(1)) : 'N/A'} icon={Target} color="#EF4444" delay={0.45} format={(n) => formatDecimal(n)} />
        </div>

        {/* Charts */}
        <div className="grid-charts">
          <ChartCard title="Season Performance" icon={TrendingUp}>
            {t.season_performance && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={t.season_performance?.map((s: any) => ({ ...s, losses: s.matches - s.wins }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="wins" name="Wins" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="losses" name="Losses" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard title="Home vs Away" icon={Home}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={homeAwayData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="wins" name="Wins" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="losses" name="Losses" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Opponent Matchups (Wins)" icon={Shield}>
            {matchupsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={matchupsData}>
                  <PolarGrid stroke="rgba(148,163,184,0.2)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: 'transparent' }} axisLine={false} />
                  <Radar name="Wins" dataKey="A" stroke={teamColor} fill={teamColor} fillOpacity={0.5} />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={Shield} title="No Matchups Data" description="Not enough data against other teams." />
            )}
          </ChartCard>
        </div>

        <div className="grid-charts">
          <ChartCard title="Toss Impact" icon={Coins}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer width="60%" height={250}>
                <PieChart>
                  <Pie data={batFieldData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" nameKey="name">
                    {batFieldData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div>
                {batFieldData.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: d.color }} />
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{d.name}: <strong style={{ color: 'var(--text-primary)' }}>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Quick Stats */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)' }}>Quick Stats</h3>
            {[
              ['Highest Score', t.highest_score],
              ['Lowest Score', t.lowest_score],
              ['Toss Wins', t.toss_wins],
              ['No Results', t.no_results],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-secondary)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{label}</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{val ?? 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Team list view
  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Team Analytics</h1>
        <p className="page-subtitle">Analyze IPL team performance, win records, and trends</p>
      </motion.div>

      {teamList.loading ? (
        <LoadingSkeleton count={5} height={100} />
      ) : teamList.data ? (
        <div className="grid-cards">
          {teamList.data.map((team, i) => {
            const color = getTeamColor(team.name);
            return (
              <motion.div
                key={team.name}
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ padding: '24px', cursor: 'pointer', borderLeft: `3px solid ${color}` }}
                onClick={() => setSelectedTeam(team.name)}
                whileHover={{ scale: 1.02 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color }}>{team.name}</h3>
                    <span className="badge" style={{ marginTop: '8px', background: `${color}15`, color }}>{getTeamAbbrev(team.name)}</span>
                  </div>
                  {team.titles > 0 && (
                    <span style={{ fontSize: '1.25rem' }}>🏆 ×{team.titles}</span>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '16px' }}>
                  <div>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>{team.matches}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Matches</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: '#10B981' }}>{team.wins}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Wins</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-accent)' }}>{formatPercent(team.win_percentage)}</div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Win %</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Trophy} title="No Teams Found" description="Data may still be loading" />
      )}
    </div>
  );
}
