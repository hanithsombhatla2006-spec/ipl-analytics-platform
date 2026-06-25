import { motion } from 'motion/react';
import { TrendingUp, Trophy, Award, Users, BarChart3 } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useFilters } from '@/context/FilterContext';
import { trendsApi } from '@/lib/api';
import { ChartCard, LoadingSkeleton, CustomTooltip, RankBadge, EmptyState } from '@/components/shared';
import { getTeamColor, getTeamAbbrev, CHART_COLORS, formatPercent } from '@/lib/utils';

export default function TournamentTrends() {
  const { filterParams } = useFilters();
  const winners = useApi(() => trendsApi.getWinners(filterParams), [JSON.stringify(filterParams)]);
  const runs = useApi(() => trendsApi.getRuns(filterParams), [JSON.stringify(filterParams)]);
  const wickets = useApi(() => trendsApi.getWickets(filterParams), [JSON.stringify(filterParams)]);
  const partnerships = useApi(() => trendsApi.getPartnerships(filterParams), [JSON.stringify(filterParams)]);
  const caps = useApi(() => trendsApi.getCaps(filterParams), [JSON.stringify(filterParams)]);
  const totals = useApi(() => trendsApi.getTotals(filterParams), [JSON.stringify(filterParams)]);
  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Tournament Trends</h1>
        <p className="page-subtitle">Historical IPL trends, records, and milestones</p>
      </motion.div>

      {/* Season Winners */}
      <ChartCard title="Season-wise Champions" icon={Trophy} loading={winners.loading}>
        {winners.data && winners.data.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
            {winners.data.map((w, i) => (
              <motion.div
                key={w.season}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                style={{
                  padding: '16px',
                  background: 'var(--bg-elevated)',
                  borderRadius: 'var(--radius-md)',
                  borderLeft: `3px solid ${getTeamColor(w.winner)}`,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{w.season}</div>
                <div style={{ fontSize: '0.75rem', color: getTeamColor(w.winner), fontWeight: 600, marginTop: '4px' }}>
                  🏆 {getTeamAbbrev(w.winner)}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </ChartCard>

      {/* Run & Wicket Trends */}
      <div className="grid-charts">
        <ChartCard title="Season-wise Run Trends" icon={TrendingUp} loading={runs.loading}>
          {runs.data && (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={runs.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total_runs" name="Total Runs" stroke="#8B5CF6" fill="rgba(139,92,246,0.15)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Season-wise Wicket Trends" icon={BarChart3} loading={wickets.loading}>
          {wickets.data && (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={wickets.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="season" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total_wickets" name="Total Wickets" stroke="#06B6D4" fill="rgba(6,182,212,0.15)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Partnerships */}
      <ChartCard title="Highest Partnerships" icon={Users} loading={partnerships.loading}>
        {partnerships.data && partnerships.data.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>#</th><th>Batsman 1</th><th>Batsman 2</th><th>Runs</th><th>Team</th><th>Season</th>
                </tr>
              </thead>
              <tbody>
                {partnerships.data.slice(0, 15).map((p, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <td><RankBadge rank={i + 1} /></td>
                    <td style={{ fontWeight: 600 }}>{p.batsman1}</td>
                    <td style={{ fontWeight: 600 }}>{p.batsman2}</td>
                    <td style={{ color: 'var(--text-accent)', fontWeight: 700 }}>{p.runs}</td>
                    <td><span className="badge" style={{ background: `${getTeamColor(p.team)}20`, color: getTeamColor(p.team) }}>{getTeamAbbrev(p.team)}</span></td>
                    <td>{p.season}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ChartCard>
      {/* Highest / Lowest Totals */}
      <div className="grid-charts">
        <ChartCard title="Highest Innings Totals" icon={TrendingUp} loading={totals.loading}>
          {totals.data && totals.data.highest && totals.data.highest.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>#</th><th>Team</th><th>Total</th><th>Season</th>
                  </tr>
                </thead>
                <tbody>
                  {totals.data.highest.map((t: any, i: number) => (
                    <tr key={i}>
                      <td><RankBadge rank={i + 1} /></td>
                      <td style={{ fontWeight: 600 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: getTeamColor(t.team) }} />
                          {t.team}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-accent)', fontWeight: 700 }}>{t.total}</td>
                      <td>{t.season}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={TrendingUp} title="No Totals Found" description="Not enough data available" />
          )}
        </ChartCard>

        <ChartCard title="Lowest Innings Totals" icon={TrendingUp} loading={totals.loading}>
          {totals.data && totals.data.lowest && totals.data.lowest.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>#</th><th>Team</th><th>Total</th><th>Season</th>
                  </tr>
                </thead>
                <tbody>
                  {totals.data.lowest.map((t: any, i: number) => (
                    <tr key={i}>
                      <td><RankBadge rank={i + 1} /></td>
                      <td style={{ fontWeight: 600 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: getTeamColor(t.team) }} />
                          {t.team}
                        </span>
                      </td>
                      <td style={{ color: '#EF4444', fontWeight: 700 }}>{t.total}</td>
                      <td>{t.season}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={TrendingUp} title="No Totals Found" description="Not enough data available" />
          )}
        </ChartCard>
      </div>

      {/* Caps Timeline */}
      <ChartCard title="Orange & Purple Caps Timeline" icon={Award} loading={caps.loading}>
        {caps.data && caps.data.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%', minWidth: '800px' }}>
              <thead>
                <tr>
                  <th>Season</th>
                  <th>Orange Cap (Most Runs)</th>
                  <th>Runs</th>
                  <th>Purple Cap (Most Wickets)</th>
                  <th>Wickets</th>
                </tr>
              </thead>
              <tbody>
                {caps.data.map((c: any) => (
                  <tr key={c.season}>
                    <td style={{ fontWeight: 600 }}>{c.season}</td>
                    <td style={{ color: '#F59E0B', fontWeight: 600 }}>{c.orange_cap?.player || 'N/A'}</td>
                    <td><span className="badge badge-warning">{c.orange_cap?.runs || 0}</span></td>
                    <td style={{ color: '#8B5CF6', fontWeight: 600 }}>{c.purple_cap?.player || 'N/A'}</td>
                    <td><span className="badge badge-purple">{c.purple_cap?.wickets || 0}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Award} title="No Caps Data Found" description="Not enough data available" />
        )}
      </ChartCard>
    </div>
  );
}
