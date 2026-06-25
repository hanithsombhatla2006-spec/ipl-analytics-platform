import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, RefreshCw, CheckCircle, XCircle, AlertCircle, Database } from 'lucide-react';

const API_BASE = '/api';

export default function AdminUpload() {
  const [matchFile, setMatchFile] = useState<File | null>(null);
  const [deliveryFile, setDeliveryFile] = useState<File | null>(null);
  const [matchStatus, setMatchStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [deliveryStatus, setDeliveryStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [rebuildStatus, setRebuildStatus] = useState<'idle' | 'rebuilding' | 'success' | 'error'>('idle');
  const [matchMsg, setMatchMsg] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [rebuildMsg, setRebuildMsg] = useState('');
  const matchRef = useRef<HTMLInputElement>(null);
  const deliveryRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File, type: 'matches' | 'deliveries') => {
    const setStatus = type === 'matches' ? setMatchStatus : setDeliveryStatus;
    const setMsg = type === 'matches' ? setMatchMsg : setDeliveryMsg;

    if (!file.name.endsWith('.csv')) {
      setMsg('Only CSV files are accepted');
      setStatus('error');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setMsg('File exceeds 50MB limit');
      setStatus('error');
      return;
    }

    setStatus('uploading');
    setMsg('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/upload/${type}`, { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setMsg(data.message || `${type} uploaded successfully`);
      } else {
        setStatus('error');
        setMsg(data.error || 'Upload failed');
      }
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  };

  const handleRebuild = async () => {
    setRebuildStatus('rebuilding');
    setRebuildMsg('');
    try {
      const res = await fetch(`${API_BASE}/upload/rebuild`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setRebuildStatus('success');
        setRebuildMsg(data.message || 'Analytics rebuilt successfully');
      } else {
        setRebuildStatus('error');
        setRebuildMsg(data.error || 'Rebuild failed');
      }
    } catch {
      setRebuildStatus('error');
      setRebuildMsg('Network error');
    }
  };

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'success') return <CheckCircle size={18} style={{ color: '#10B981' }} />;
    if (status === 'error') return <XCircle size={18} style={{ color: '#EF4444' }} />;
    if (status === 'uploading' || status === 'rebuilding') return <RefreshCw size={18} style={{ color: '#8B5CF6', animation: 'spin 1s linear infinite' }} />;
    return null;
  };

  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Data Management</h1>
        <p className="page-subtitle">Upload IPL datasets and manage analytics pipeline</p>
      </motion.div>

      {/* Instructions */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
          <AlertCircle size={20} style={{ color: '#F59E0B', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Upload Instructions</h3>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', lineHeight: 1.8, paddingLeft: '16px' }}>
              <li><strong>matches.csv</strong> — Must include: id, season, city, date, team1, team2, toss_winner, toss_decision, result, winner, venue</li>
              <li><strong>deliveries.csv</strong> — Must include: match_id, inning, batting_team, bowling_team, over, ball, batsman, bowler, batsman_runs, total_runs</li>
              <li>Maximum file size: 50MB</li>
              <li>Upload matches first, then deliveries</li>
            </ul>
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Matches Upload */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <FileText size={22} style={{ color: '#8B5CF6' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Upload Matches CSV</h3>
          </div>
          <div
            onClick={() => matchRef.current?.click()}
            style={{
              border: '2px dashed var(--border-primary)',
              borderRadius: 'var(--radius-lg)',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: matchFile ? 'rgba(139,92,246,0.05)' : 'transparent',
            }}
          >
            <Upload size={28} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {matchFile ? matchFile.name : 'Click to select matches CSV'}
            </div>
            {matchFile && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{(matchFile.size / 1024).toFixed(1)} KB</div>}
          </div>
          <input ref={matchRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={e => setMatchFile(e.target.files?.[0] || null)} />
          <button
            onClick={() => matchFile && uploadFile(matchFile, 'matches')}
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
            disabled={!matchFile || matchStatus === 'uploading'}
          >
            {matchStatus === 'uploading' ? 'Uploading...' : 'Upload Matches'} <StatusIcon status={matchStatus} />
          </button>
          {matchMsg && <div style={{ marginTop: '8px', fontSize: '0.8125rem', color: matchStatus === 'success' ? '#10B981' : '#EF4444' }}>{matchMsg}</div>}
        </motion.div>

        {/* Deliveries Upload */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <Database size={22} style={{ color: '#3B82F6' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Upload Deliveries CSV</h3>
          </div>
          <div
            onClick={() => deliveryRef.current?.click()}
            style={{
              border: '2px dashed var(--border-primary)',
              borderRadius: 'var(--radius-lg)',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
              background: deliveryFile ? 'rgba(59,130,246,0.05)' : 'transparent',
            }}
          >
            <Upload size={28} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {deliveryFile ? deliveryFile.name : 'Click to select deliveries CSV'}
            </div>
            {deliveryFile && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{(deliveryFile.size / 1024 / 1024).toFixed(1)} MB</div>}
          </div>
          <input ref={deliveryRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={e => setDeliveryFile(e.target.files?.[0] || null)} />
          <button
            onClick={() => deliveryFile && uploadFile(deliveryFile, 'deliveries')}
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
            disabled={!deliveryFile || deliveryStatus === 'uploading'}
          >
            {deliveryStatus === 'uploading' ? 'Uploading...' : 'Upload Deliveries'} <StatusIcon status={deliveryStatus} />
          </button>
          {deliveryMsg && <div style={{ marginTop: '8px', fontSize: '0.8125rem', color: deliveryStatus === 'success' ? '#10B981' : '#EF4444' }}>{deliveryMsg}</div>}
        </motion.div>
      </div>

      {/* Rebuild Analytics */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <RefreshCw size={22} style={{ color: '#10B981' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Rebuild Analytics</h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
          After uploading new data, trigger a rebuild to refresh all analytics, leaderboards, and dashboards.
        </p>
        <button
          onClick={handleRebuild}
          className="btn-primary"
          style={{ padding: '12px 28px' }}
          disabled={rebuildStatus === 'rebuilding'}
        >
          {rebuildStatus === 'rebuilding' ? 'Rebuilding...' : 'Rebuild Analytics'} <StatusIcon status={rebuildStatus} />
        </button>
        {rebuildMsg && <div style={{ marginTop: '8px', fontSize: '0.8125rem', color: rebuildStatus === 'success' ? '#10B981' : '#EF4444' }}>{rebuildMsg}</div>}
      </motion.div>
    </div>
  );
}
