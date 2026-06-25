import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format large numbers with K, M suffixes
export function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString();
}

// Format percentage
export function formatPercent(num?: number): string {
  return (num || 0).toFixed(1) + '%';
}

// Format decimal to 2 places
export function formatDecimal(num?: number): string {
  return (num || 0).toFixed(2);
}

// Team color mapping
export const TEAM_COLORS: Record<string, string> = {
  'Chennai Super Kings': '#FBBF24',
  'Mumbai Indians': '#1D4ED8',
  'Royal Challengers Bangalore': '#DC2626',
  'Royal Challengers Bengaluru': '#DC2626',
  'Kolkata Knight Riders': '#7C3AED',
  'Delhi Capitals': '#2563EB',
  'Delhi Daredevils': '#2563EB',
  'Rajasthan Royals': '#EC4899',
  'Punjab Kings': '#EF4444',
  'Kings XI Punjab': '#EF4444',
  'Sunrisers Hyderabad': '#F97316',
  'Gujarat Titans': '#1E3A5F',
  'Lucknow Super Giants': '#06B6D4',
  'Deccan Chargers': '#6B7280',
  'Pune Warriors India': '#8B5CF6',
  'Kochi Tuskers Kerala': '#D97706',
  'Gujarat Lions': '#F97316',
  'Rising Pune Supergiant': '#9333EA',
};

// Team abbreviations
export const TEAM_ABBREV: Record<string, string> = {
  'Chennai Super Kings': 'CSK',
  'Mumbai Indians': 'MI',
  'Royal Challengers Bangalore': 'RCB',
  'Royal Challengers Bengaluru': 'RCB',
  'Kolkata Knight Riders': 'KKR',
  'Delhi Capitals': 'DC',
  'Delhi Daredevils': 'DD',
  'Rajasthan Royals': 'RR',
  'Punjab Kings': 'PBKS',
  'Kings XI Punjab': 'KXIP',
  'Sunrisers Hyderabad': 'SRH',
  'Gujarat Titans': 'GT',
  'Lucknow Super Giants': 'LSG',
  'Deccan Chargers': 'DCH',
  'Pune Warriors India': 'PWI',
  'Kochi Tuskers Kerala': 'KTK',
  'Gujarat Lions': 'GL',
  'Rising Pune Supergiant': 'RPS',
};

// Chart color palette
export const CHART_COLORS = [
  '#8B5CF6', '#3B82F6', '#06B6D4', '#10B981',
  '#F59E0B', '#EF4444', '#EC4899', '#F97316',
  '#84CC16', '#14B8A6', '#6366F1', '#A855F7',
];

// Get team color or a default
export function getTeamColor(teamName: string): string {
  return TEAM_COLORS[teamName] || '#8B5CF6';
}

// Get team abbreviation
export function getTeamAbbrev(teamName: string): string {
  return TEAM_ABBREV[teamName] || teamName.substring(0, 3).toUpperCase();
}

// Delay utility for animations
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate rank badge class
export function getRankClass(rank: number): string {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  if (rank === 3) return 'bronze';
  return 'default';
}
