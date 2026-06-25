import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity, Users, Trophy, MapPin, TrendingUp, Medal,
  GitCompare, Zap, ArrowRight, BarChart3, Database, Code2
} from 'lucide-react';

const stats = [
  { label: 'Matches Analyzed', value: '1,000+' },
  { label: 'Players Tracked', value: '500+' },
  { label: 'Seasons Covered', value: '17' },
  { label: 'Deliveries Processed', value: '175K+' },
];

const features = [
  { icon: Users, title: 'Player Analytics', desc: 'Deep dive into player performance with career stats, consistency scores, and season trends.', color: '#8B5CF6' },
  { icon: Trophy, title: 'Team Analytics', desc: 'Win percentages, toss impact, home vs away performance, and head-to-head records.', color: '#3B82F6' },
  { icon: MapPin, title: 'Venue Insights', desc: 'Average scores, win distributions, and toss advantages across all IPL venues.', color: '#06B6D4' },
  { icon: Zap, title: 'Match Prediction', desc: 'Predict match outcomes based on historical data, venue, and toss decisions.', color: '#F59E0B' },
  { icon: TrendingUp, title: 'Tournament Trends', desc: 'Season-wise winners, run trends, top partnerships, and captain success rates.', color: '#10B981' },
  { icon: Medal, title: 'Leaderboards', desc: 'Top batsmen, bowlers, strike rates, and economy rates with sortable rankings.', color: '#EC4899' },
];

const techStack = [
  { name: 'React', desc: 'Frontend Framework' },
  { name: 'TypeScript', desc: 'Type Safety' },
  { name: 'Tailwind CSS', desc: 'Styling' },
  { name: 'Flask', desc: 'Backend API' },
  { name: 'PostgreSQL', desc: 'Database' },
  { name: 'Recharts', desc: 'Visualizations' },
  { name: 'Pandas', desc: 'Data Processing' },
  { name: 'Framer Motion', desc: 'Animations' },
];

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      {/* Hero Section */}
      <section className="landing-hero">
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 24px', maxWidth: '900px' }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ marginBottom: '24px' }}
          >
            <span className="badge badge-purple" style={{ fontSize: '0.8125rem', padding: '6px 16px' }}>
              <Activity size={14} style={{ marginRight: '6px' }} />
              IPL Analytics Platform v1.0
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: '20px',
              background: 'linear-gradient(135deg, #A78BFA 0%, #60A5FA 50%, #34D399 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            IPL Statistics Analysis Platform
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            style={{
              fontSize: '1.25rem',
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto 40px',
              lineHeight: 1.6,
            }}
          >
            Transform raw IPL cricket data into actionable insights with interactive dashboards, 
            player comparisons, and predictive analytics.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/dashboard" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Explore Dashboard <ArrowRight size={18} />
            </Link>
            <Link to="/about" className="btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Learn More
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '24px',
              marginTop: '60px',
              padding: '32px',
              background: 'rgba(22, 22, 55, 0.5)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-primary)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {stats.map((stat) => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  background: 'var(--gradient-primary)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Background orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', animation: 'float 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '15%', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', animation: 'float 6s ease-in-out infinite reverse' }} />
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <h2 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Powerful Analytics Features
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
            Everything you need to analyze IPL cricket data in one platform
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}>
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className="glass-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              style={{ padding: '32px' }}
            >
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-md)',
                background: `${feature.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}>
                <feature.icon size={26} style={{ color: feature.color }} />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                {feature.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section style={{ padding: '60px 24px 80px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '40px' }}
        >
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Built With Modern Technology
          </h2>
        </motion.div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          justifyContent: 'center',
        }}>
          {techStack.map((tech, i) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              style={{
                padding: '12px 20px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-secondary)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>{tech.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>{tech.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '24px',
        textAlign: 'center',
        borderTop: '1px solid var(--border-secondary)',
        color: 'var(--text-muted)',
        fontSize: '0.8125rem',
      }}>
        IPL Statistics Analysis Platform © 2024 — Capstone Project
      </footer>
    </div>
  );
}
