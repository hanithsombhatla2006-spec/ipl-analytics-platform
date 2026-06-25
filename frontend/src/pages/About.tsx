import { motion } from 'motion/react';
import {
  Info, BarChart3, Users, Trophy, MapPin, TrendingUp, Zap,
  Code2, Database, Layout, Server, LineChart, GitBranch,
  ExternalLink, Activity
} from 'lucide-react';

const features = [
  { icon: BarChart3, title: 'Dashboard Overview', desc: 'Key IPL metrics and KPIs at a glance with interactive charts' },
  { icon: Users, title: 'Player Analytics', desc: 'Deep-dive into player stats, trends, and consistency scores' },
  { icon: Trophy, title: 'Team Analytics', desc: 'Win records, home/away splits, toss impact analysis' },
  { icon: MapPin, title: 'Venue Insights', desc: 'Average scores, toss advantages, and team success by venue' },
  { icon: TrendingUp, title: 'Tournament Trends', desc: 'Historical trends, partnerships, and captain records' },
  { icon: Zap, title: 'Match Prediction', desc: 'Predict outcomes based on venue, toss, and historical data' },
];

const techStack = [
  { icon: Code2, name: 'React + TypeScript', desc: 'Component-based UI with type safety', color: '#3B82F6' },
  { icon: Layout, name: 'Tailwind CSS', desc: 'Utility-first CSS framework', color: '#06B6D4' },
  { icon: LineChart, name: 'Recharts', desc: 'Composable charting library', color: '#8B5CF6' },
  { icon: Activity, name: 'Framer Motion', desc: 'Smooth animations and transitions', color: '#EC4899' },
  { icon: Server, name: 'Flask', desc: 'Python backend API framework', color: '#10B981' },
  { icon: Database, name: 'PostgreSQL', desc: 'Relational database with SQLite fallback', color: '#3B82F6' },
  { icon: BarChart3, name: 'Pandas + NumPy', desc: 'Data processing and analysis', color: '#F59E0B' },
  { icon: GitBranch, name: 'GitHub', desc: 'Version control and collaboration', color: '#94A3B8' },
];

export default function About() {
  return (
    <div className="page-container">
      <motion.div className="page-header" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">About This Project</h1>
        <p className="page-subtitle">IPL Statistics Analysis Platform — Capstone Project</p>
      </motion.div>

      {/* Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Info size={22} style={{ color: '#8B5CF6' }} /> Project Overview
        </h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9375rem' }}>
          The <strong style={{ color: 'var(--text-primary)' }}>IPL Statistics Analysis Platform</strong> is a comprehensive 
          web-based sports analytics application designed to transform raw IPL match data into actionable insights. 
          It enables cricket fans, analysts, team managers, scouts, and researchers to analyze player performance, 
          compare teams, evaluate venue impacts, explore historical trends, and visualize tournament statistics 
          through interactive dashboards.
        </p>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.9375rem', marginTop: '12px' }}>
          The platform replaces manual analysis of IPL datasets with a centralized analytics engine that provides 
          meaningful insights through modern visualizations and data-driven metrics, covering <strong style={{ color: 'var(--text-accent)' }}>1,000+ matches</strong> and 
          <strong style={{ color: 'var(--text-accent)' }}> 175,000+ ball-by-ball deliveries</strong> spanning 17 IPL seasons (2008–2024).
        </p>
      </motion.div>

      {/* Features */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>Core Features</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="stat-card"
              style={{ display: 'flex', gap: '14px', alignItems: 'start' }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <f.icon size={20} style={{ color: '#8B5CF6' }} />
              </div>
              <div>
                <h3 style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)', marginBottom: '4px' }}>{f.title}</h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Tech Stack */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>Technology Stack</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {techStack.map((tech, i) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              className="stat-card"
              style={{ display: 'flex', gap: '14px', alignItems: 'center' }}
            >
              <div style={{ width: 42, height: 42, borderRadius: 'var(--radius-md)', background: `${tech.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <tech.icon size={20} style={{ color: tech.color }} />
              </div>
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{tech.name}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{tech.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Architecture */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>Architecture</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', alignItems: 'center' }}>
          {[
            { label: 'React Frontend', sub: 'Vite + TypeScript', color: '#3B82F6' },
            { label: '→', sub: '', color: 'var(--text-muted)' },
            { label: 'Flask REST API', sub: 'Python Backend', color: '#10B981' },
            { label: '→', sub: '', color: 'var(--text-muted)' },
            { label: 'PostgreSQL', sub: 'Data Storage', color: '#8B5CF6' },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: item.sub ? '1rem' : '1.5rem', fontWeight: 700, color: item.color }}>{item.label}</div>
              {item.sub && <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>{item.sub}</div>}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Credits */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card" style={{ padding: '28px' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>Credits</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.7 }}>
          Built as a <strong style={{ color: 'var(--text-primary)' }}>Capstone Project</strong> for academic and portfolio purposes. 
          Data generated for educational use. The IPL brand and team names belong to their respective owners.
        </p>
        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="btn-secondary">
            <GitBranch size={16} /> GitHub Repository
          </a>
        </div>
      </motion.div>
    </div>
  );
}
