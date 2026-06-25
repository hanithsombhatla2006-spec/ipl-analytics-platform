import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Zap, Trophy, MapPin, Coins, ArrowRight, BarChart3, TrendingUp } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { filtersApi, predictApi } from '@/lib/api';
import type { PredictionResult } from '@/lib/api';
import { ChartCard, EmptyState, CustomTooltip } from '@/components/shared';
import { getTeamColor, getTeamAbbrev, formatPercent } from '@/lib/utils';

export default function MatchPrediction() {
  const [teams, setTeams] = useState<string[]>([]);
  const [venues, setVenues] = useState<string[]>([]);
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [venue, setVenue] = useState('');
  const [tossWinner, setTossWinner] = useState('');
  const [tossDecision, setTossDecision] = useState('field');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([filtersApi.getTeams(), filtersApi.getVenues()])
      .then(([t, v]) => { setTeams(t); setVenues(v); })
      .catch(() => {});
  }, []);

  const handlePredict = async () => {
    if (!team1 || !team2 || !venue || !tossWinner) {
      setError('Please fill all fields');
      return;
    }
    if (team1 === team2) {
      setError('Please select two different teams');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await predictApi.predict({ team1, team2, venue, toss_winner: tossWinner, toss_decision: tossDecision });
      setResult(res);
    } catch (err) {
      setError('Prediction failed. Please try again.');
    }
    setLoading(false);
  };

  const tossOptions = team1 || team2 ? [team1, team2].filter(Boolean) : [];

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Match Prediction</h1>
        <p className="page-subtitle">Predict IPL match outcomes using historical analytics</p>
      </motion.div>

      {/* Prediction Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '32px', marginBottom: '32px', maxWidth: '700px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>TEAM A</label>
            <select className="select-field" value={team1} onChange={e => { setTeam1(e.target.value); setResult(null); }}>
              <option value="">Select Team A</option>
              {teams.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>TEAM B</label>
            <select className="select-field" value={team2} onChange={e => { setTeam2(e.target.value); setResult(null); }}>
              <option value="">Select Team B</option>
              {teams.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>VENUE</label>
            <select className="select-field" value={venue} onChange={e => { setVenue(e.target.value); setResult(null); }}>
              <option value="">Select Venue</option>
              {venues.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>TOSS WINNER</label>
            <select className="select-field" value={tossWinner} onChange={e => { setTossWinner(e.target.value); setResult(null); }}>
              <option value="">Select Toss Winner</option>
              {tossOptions.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', display: 'block' }}>TOSS DECISION</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            {['bat', 'field'].map(opt => (
              <button
                key={opt}
                onClick={() => { setTossDecision(opt); setResult(null); }}
                style={{
                  padding: '10px 24px',
                  borderRadius: 'var(--radius-md)',
                  border: tossDecision === opt ? '2px solid #8B5CF6' : '1px solid var(--border-secondary)',
                  background: tossDecision === opt ? 'rgba(139,92,246,0.15)' : 'var(--bg-input)',
                  color: tossDecision === opt ? 'var(--text-accent)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize',
                }}
              >
                {opt === 'bat' ? '🏏 Bat First' : '⚾ Field First'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div style={{ marginTop: '16px', padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', color: '#F87171', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <button
          onClick={handlePredict}
          className="btn-primary"
          style={{ marginTop: '24px', width: '100%', justifyContent: 'center', padding: '14px' }}
          disabled={loading}
        >
          {loading ? 'Predicting...' : 'Predict Winner'} <Zap size={18} />
        </button>
      </motion.div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {/* Probability Display */}
          <div className="glass-card" style={{ padding: '40px', marginBottom: '24px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px' }}>Winning Probability</div>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '40px', flexWrap: 'wrap' }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} style={{ textAlign: 'center' }}>
                <div style={{
                  width: '120px', height: '120px', borderRadius: '50%',
                  background: `conic-gradient(${getTeamColor(result.team1)} ${result.team1_probability * 3.6}deg, var(--bg-elevated) 0deg)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: getTeamColor(result.team1) }}>{result.team1_probability.toFixed(1)}%</span>
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontWeight: 700, color: getTeamColor(result.team1) }}>{getTeamAbbrev(result.team1)}</div>
              </motion.div>

              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-muted)' }}>VS</div>

              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.4 }} style={{ textAlign: 'center' }}>
                <div style={{
                  width: '120px', height: '120px', borderRadius: '50%',
                  background: `conic-gradient(${getTeamColor(result.team2)} ${result.team2_probability * 3.6}deg, var(--bg-elevated) 0deg)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: getTeamColor(result.team2) }}>{result.team2_probability.toFixed(1)}%</span>
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontWeight: 700, color: getTeamColor(result.team2) }}>{getTeamAbbrev(result.team2)}</div>
              </motion.div>
            </div>
          </div>

          {/* Factors */}
          {result.factors && (
            <ChartCard title="Prediction Factors" icon={BarChart3}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Head-to-Head</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: getTeamColor(result.team1), fontWeight: 700 }}>{result.factors.head_to_head.team1_wins}</span>
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                    <span style={{ color: getTeamColor(result.team2), fontWeight: 700 }}>{result.factors.head_to_head.team2_wins}</span>
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Venue Advantage</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: getTeamColor(result.team1), fontWeight: 700 }}>{result.factors.venue_advantage.team1}%</span>
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                    <span style={{ color: getTeamColor(result.team2), fontWeight: 700 }}>{result.factors.venue_advantage.team2}%</span>
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Toss Impact</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-accent)' }}>{result.factors.toss_impact}%</div>
                </div>
                <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Recent Form</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: getTeamColor(result.team1), fontWeight: 700 }}>{result.factors.recent_form.team1}%</span>
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                    <span style={{ color: getTeamColor(result.team2), fontWeight: 700 }}>{result.factors.recent_form.team2}%</span>
                  </div>
                </div>
              </div>
            </ChartCard>
          )}
        </motion.div>
      )}

      {!result && !loading && (
        <EmptyState icon={Zap} title="Ready to Predict" description="Fill in the match details above and click Predict Winner to see the result" />
      )}
    </div>
  );
}
