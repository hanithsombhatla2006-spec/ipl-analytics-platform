import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Trophy, Shield, TrendingUp, Calendar } from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { teamApi, filtersApi } from '@/lib/api';
import type { TeamComparison } from '@/lib/api';
import { ChartCard, EmptyState, CustomTooltip, StatRow } from '@/components/shared';
import { getTeamColor, getTeamAbbrev, formatPercent } from '@/lib/utils';

export default function CompareTeams() {
  const { filterParams } = useFilters();
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [teams, setTeams] = useState<string[]>([]);

  useEffect(() => {
    filtersApi.getTeams().then(setTeams).catch(() => {});
  }, []);

  const comparison = useApi(
    () => team1 && team2 ? teamApi.compare(team1, team2, filterParams) : Promise.resolve(null as unknown as TeamComparison),
    [team1, team2, JSON.stringify(filterParams)]);

  const t1 = comparison.data?.team1;
  const t2 = comparison.data?.team2;
  const h2h = comparison.data?.head_to_head;
  const color1 = getTeamColor(team1);
  const color2 = getTeamColor(team2);

  const radarData = t1 && t2 ? [
    { metric: 'Win %', [getTeamAbbrev(team1)]: t1.win_percentage, [getTeamAbbrev(team2)]: t2.win_percentage },
    { metric: 'Home Win %', [getTeamAbbrev(team1)]: t1.home_wins / Math.max(t1.home_wins + t1.home_losses, 1) * 100, [getTeamAbbrev(team2)]: t2.home_wins / Math.max(t2.home_wins + t2.home_losses, 1) * 100 },
    { metric: 'Away Win %', [getTeamAbbrev(team1)]: t1.away_wins / Math.max(t1.away_wins + t1.away_losses, 1) * 100, [getTeamAbbrev(team2)]: t2.away_wins / Math.max(t2.away_wins + t2.away_losses, 1) * 100 },
    { metric: 'Bat First %', [getTeamAbbrev(team1)]: t1.bat_first_wins / Math.max(t1.wins, 1) * 100, [getTeamAbbrev(team2)]: t2.bat_first_wins / Math.max(t2.wins, 1) * 100 },
    { metric: 'Toss Win %', [getTeamAbbrev(team1)]: t1.toss_wins / Math.max(t1.matches, 1) * 100, [getTeamAbbrev(team2)]: t2.toss_wins / Math.max(t2.matches, 1) * 100 },
  ] : [];

  const barData = t1 && t2 ? [
    { metric: 'Matches', [getTeamAbbrev(team1)]: t1.matches, [getTeamAbbrev(team2)]: t2.matches },
    { metric: 'Wins', [getTeamAbbrev(team1)]: t1.wins, [getTeamAbbrev(team2)]: t2.wins },
    { metric: 'Losses', [getTeamAbbrev(team1)]: t1.losses, [getTeamAbbrev(team2)]: t2.losses },
    { metric: 'Titles', [getTeamAbbrev(team1)]: t1.titles, [getTeamAbbrev(team2)]: t2.titles },
  ] : [];

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Compare Teams</h1>
        <p className="page-subtitle">Head-to-head comparison between two IPL teams</p>
      </motion.div>

      {/* Team Selectors */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', marginBottom: '32px', alignItems: 'end' }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>TEAM 1</label>
          <select className="select-field" value={team1} onChange={e => setTeam1(e.target.value)} style={{ borderColor: color1 || undefined }}>
            <option value="">Select Team</option>
            {teams.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="compare-vs" style={{ marginBottom: '4px' }}>VS</div>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>TEAM 2</label>
          <select className="select-field" value={team2} onChange={e => setTeam2(e.target.value)} style={{ borderColor: color2 || undefined }}>
            <option value="">Select Team</option>
            {teams.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {!team1 || !team2 ? (
        <EmptyState icon={BarChart3} title="Select Two Teams" description="Choose two IPL teams to see their head-to-head comparison" />
      ) : comparison.loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ height: 150, width: '100%' }} />
          <div className="skeleton" style={{ height: 300, width: '100%' }} />
        </div>
      ) : t1 && t2 ? (
        <>
          {/* Head to Head Banner */}
          {h2h && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
              <div style={{ textAlign: 'center', marginBottom: '20px', fontSize: '0.8125rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Head-to-Head Record</div>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '40px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: color1 }}>{h2h.team1_wins}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{getTeamAbbrev(team1)} Wins</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{h2h.total_matches} matches</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: color2 }}>{h2h.team2_wins}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{getTeamAbbrev(team2)} Wins</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Comparison Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
            {[{ data: t1, color: color1, name: team1 }, { data: t2, color: color2, name: team2 }].map(({ data: t, color, name }) => (
              <motion.div key={name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card" style={{ padding: '24px', borderTop: `3px solid ${color}` }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color, marginBottom: '16px' }}>{name}</h3>
                <StatRow label="Matches" value={t.matches} />
                <StatRow label="Wins" value={t.wins} highlight />
                <StatRow label="Win %" value={formatPercent(t.win_percentage)} highlight />
                <StatRow label="Titles" value={t.titles} />
                <StatRow label="Home Wins" value={t.home_wins} />
                <StatRow label="Away Wins" value={t.away_wins} />
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid-charts">
            <ChartCard title="Radar Comparison" icon={Shield}>
              <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.15)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name={getTeamAbbrev(team1)} dataKey={getTeamAbbrev(team1)} stroke={color1} fill={`${color1}33`} strokeWidth={2} />
                  <Radar name={getTeamAbbrev(team2)} dataKey={getTeamAbbrev(team2)} stroke={color2} fill={`${color2}33`} strokeWidth={2} />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Key Metrics Comparison" icon={BarChart3}>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey={getTeamAbbrev(team1)} fill={color1} radius={[4, 4, 0, 0]} />
                  <Bar dataKey={getTeamAbbrev(team2)} fill={color2} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* H2H Match History */}
          {h2h && h2h.matches && h2h.matches.length > 0 && (
            <ChartCard title="Recent Head-to-Head Matches" icon={Calendar}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ width: '100%' }}>
                  <thead>
                    <tr><th>Date</th><th>Venue</th><th>Winner</th><th>Margin</th></tr>
                  </thead>
                  <tbody>
                    {h2h.matches.slice(0, 10).map(m => (
                      <tr key={m.id}>
                        <td>{m.date}</td>
                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.venue}</td>
                        <td style={{ color: getTeamColor(m.winner), fontWeight: 600 }}>{m.winner === 'Tie' || m.winner === 'No Result' ? 'None' : getTeamAbbrev(m.winner)}</td>
                        <td>{(m as any).result_margin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          )}
        </>
      ) : null}
    </div>
  );
}
