import { type ReactNode } from 'react';
import { motion } from 'motion/react';
import { type LucideIcon, BarChart3 } from 'lucide-react';
import { useCountUp } from '@/hooks/useApi';
import { formatNumber, getRankClass } from '@/lib/utils';

// ============================
// KPI Card
// ============================

interface KPICardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  delay?: number;
  format?: (n: number) => string;
  onClick?: () => void;
}

export function KPICard({ label, value, icon: Icon, color, delay = 0, format, onClick }: KPICardProps) {
  const isNumber = typeof value === 'number';
  const animatedValue = useCountUp(isNumber ? value : 0);

  return (
    <motion.div
      className={`kpi-card ${onClick ? 'clickable-card' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      whileHover={onClick ? { scale: 1.02, translateY: -4 } : { translateY: -4, boxShadow: '0 0 30px rgba(139, 92, 246, 0.2)' }}
    >
      <div className="kpi-icon" style={{ background: `${color}15` }}>
        {Icon && <Icon size={24} style={{ color }} />}
      </div>
      <div className="kpi-value">
        {isNumber 
          ? (format ? format(animatedValue) : formatNumber(animatedValue))
          : value
        }
      </div>
      <div className="kpi-label">{label}</div>
    </motion.div>
  );
}

// ============================
// Chart Card Wrapper
// ============================

interface ChartCardProps {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  loading?: boolean;
  className?: string;
}

export function ChartCard({ title, icon: Icon, children, loading, className }: ChartCardProps) {
  return (
    <motion.div
      className={`chart-container ${className || ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="chart-title">
        {Icon && <Icon size={18} className="chart-icon" />}
        {title}
      </div>
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '20px 0' }}>
          <div className="skeleton" style={{ height: '20px', width: '80%' }} />
          <div className="skeleton" style={{ height: '200px', width: '100%' }} />
        </div>
      ) : children ? (
        children
      ) : (
        <div style={{ padding: '40px 0' }}>
          <EmptyState icon={Icon || BarChart3} title="No Data Available" description="Data for this visualization is currently unavailable." />
        </div>
      )}
    </motion.div>
  );
}

// ============================
// Loading Skeleton
// ============================

export function LoadingSkeleton({ count = 3, height = 60 }: { count?: number; height?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: `${height}px`, width: '100%' }} />
      ))}
    </div>
  );
}

// ============================
// KPI Skeleton
// ============================

export function KPISkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid-kpi">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="kpi-card">
          <div className="skeleton" style={{ width: '48px', height: '48px', marginBottom: '16px' }} />
          <div className="skeleton" style={{ width: '120px', height: '32px', marginBottom: '8px' }} />
          <div className="skeleton" style={{ width: '80px', height: '16px' }} />
        </div>
      ))}
    </div>
  );
}

// ============================
// Empty State
// ============================

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      textAlign: 'center',
    }}>
      <div style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: 'rgba(139, 92, 246, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
      }}>
        <Icon size={36} style={{ color: 'var(--text-muted)' }} />
      </div>
      <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '400px', marginBottom: '20px' }}>
        {description}
      </p>
      {action}
    </div>
  );
}

// ============================
// Stat Row
// ============================

interface StatRowProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export function StatRow({ label, value, highlight }: StatRowProps) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid var(--border-secondary)',
    }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{label}</span>
      <span style={{
        color: highlight ? 'var(--text-accent)' : 'var(--text-primary)',
        fontWeight: 600,
        fontSize: '0.9375rem',
      }}>
        {value}
      </span>
    </div>
  );
}

// ============================
// Rank Badge
// ============================

export function RankBadge({ rank }: { rank: number }) {
  const cls = getRankClass(rank);
  return <span className={`rank-badge ${cls}`}>{rank}</span>;
}

// ============================
// Team Badge
// ============================

export function TeamBadge({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="badge"
      style={{ background: `${color}20`, color }}
    >
      {name}
    </span>
  );
}

// ============================
// Custom Recharts Tooltip
// ============================

export function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="custom-tooltip">
      <p className="label">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} className="value" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
        </p>
      ))}
    </div>
  );
}
