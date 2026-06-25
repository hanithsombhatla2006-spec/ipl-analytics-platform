const API_BASE = '/api';

interface ApiOptions {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | undefined>;
}

async function apiRequest<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, params } = options;

  let url = `${API_BASE}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 'all') {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) url += `?${queryString}`;
  }

  const config: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// Dashboard APIs
export const dashboardApi = {
  getSummary: (params?: Record<string, string | number | undefined>) =>
    apiRequest<DashboardSummary>('/dashboard/summary', { params }),
  getSeasonRuns: (params?: Record<string, string | number | undefined>) =>
    apiRequest<SeasonData[]>('/dashboard/season-runs', { params }),
  getSeasonWickets: (params?: Record<string, string | number | undefined>) =>
    apiRequest<SeasonData[]>('/dashboard/season-wickets', { params }),
  getTeamWins: (params?: Record<string, string | number | undefined>) =>
    apiRequest<TeamWins[]>('/dashboard/team-wins', { params }),
  getTossImpact: (params?: Record<string, string | number | undefined>) =>
    apiRequest<TossImpact>('/dashboard/toss-impact', { params }),
  getRecentMatches: (params?: Record<string, string | number | undefined>) =>
    apiRequest<MatchData[]>('/dashboard/recent-matches', { params }),
};

// Player APIs
export const playerApi = {
  getAll: (params?: Record<string, string | number | undefined>) =>
    apiRequest<PlayerListItem[]>('/players', { params }),
  getProfile: (name: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<PlayerProfile>(`/players/${encodeURIComponent(name)}/profile`, { params }),
  getSeasons: (name: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<PlayerSeasonStats[]>(`/players/${encodeURIComponent(name)}/seasons`, { params }),
  compare: (player1: string, player2: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<PlayerComparison>(`/players/compare`, { params: { player1, player2, ...params } }),
  getLeaderboard: (params?: Record<string, string | number | undefined>) =>
    apiRequest<LeaderboardEntry[]>('/players/leaderboard', { params }),
};

// Team APIs
export const teamApi = {
  getAll: (params?: Record<string, string | number | undefined>) => apiRequest<TeamListItem[]>('/teams', { params }),
  getStats: (name: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<TeamStats>(`/teams/${encodeURIComponent(name)}/stats`, { params }),
  getHeadToHead: (team1: string, team2: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<HeadToHead>(`/teams/head-to-head`, { params: { team1, team2, ...params } }),
  compare: (team1: string, team2: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<TeamComparison>(`/teams/compare`, { params: { team1, team2, ...params } }),
};

// Venue APIs
export const venueApi = {
  getAll: (params?: Record<string, string | number | undefined>) =>
    apiRequest<VenueListItem[]>('/venues', { params }),
  getStats: (name: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<VenueStats>(`/venues/${encodeURIComponent(name)}/stats`, { params }),
};

// Trends APIs
export const trendsApi = {
  getWinners: (params?: Record<string, string | number | undefined>) => apiRequest<SeasonWinner[]>('/trends/winners', { params }),
  getRuns: (params?: Record<string, string | number | undefined>) => apiRequest<SeasonData[]>('/trends/runs', { params }),
  getWickets: (params?: Record<string, string | number | undefined>) => apiRequest<SeasonData[]>('/trends/wickets', { params }),
  getPartnerships: (params?: Record<string, string | number | undefined>) => apiRequest<Partnership[]>('/trends/partnerships', { params }),
  getCaps: (params?: Record<string, string | number | undefined>) => apiRequest<any[]>('/trends/caps', { params }),
  getTotals: (params?: Record<string, string | number | undefined>) => apiRequest<any>('/trends/totals', { params }),
};

// Prediction API
export const predictApi = {
  predict: (data: PredictionInput) =>
    apiRequest<PredictionResult>('/predict', { method: 'POST', body: data }),
};

// Filters API
export const filtersApi = {
  getSeasons: () => apiRequest<number[]>('/filters/seasons'),
  getTeams: () => apiRequest<string[]>('/filters/teams'),
  getPlayers: (q?: string) => apiRequest<string[]>('/filters/players', { params: { q } }),
  getVenues: () => apiRequest<string[]>('/filters/venues'),
};

// Upload API
export const uploadApi = {
  uploadMatches: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE}/upload/matches`, { method: 'POST', body: formData });
    if (!response.ok) throw new Error('Upload failed');
    return response.json();
  },
  uploadDeliveries: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE}/upload/deliveries`, { method: 'POST', body: formData });
    if (!response.ok) throw new Error('Upload failed');
    return response.json();
  },
  rebuild: () => apiRequest('/upload/rebuild', { method: 'POST' }),
};

// TypeScript interfaces
export interface DashboardSummary {
  total_matches: number;
  total_players: number;
  total_teams: number;
  total_runs: number;
  total_wickets: number;
  highest_score: { player: string; runs: number; match?: string };
  best_bowling: { player: string; wickets: number; runs?: number };
}

export interface SeasonData {
  season: number;
  total_runs?: number;
  total_wickets?: number;
  matches?: number;
  value?: number;
}

export interface TeamWins {
  team: string;
  wins: number;
  color?: string;
}

export interface TossImpact {
  bat_first_wins: number;
  field_first_wins: number;
  toss_winner_match_winner: number;
  total_matches: number;
}

export interface MatchData {
  id: number;
  season: number;
  date: string;
  team1: string;
  team2: string;
  winner: string;
  venue: string;
  player_of_match: string;
  win_by_runs: number;
  win_by_wickets: number;
}

export interface PlayerListItem {
  name: string;
  matches: number;
  runs: number;
  wickets: number;
  team?: string;
}

export interface PlayerProfile {
  name: string;
  matches: number;
  runs: number;
  batting_average: number;
  strike_rate: number;
  fours: number;
  sixes: number;
  fifties: number;
  hundreds: number;
  highest_score: number;
  boundary_percentage: number;
  dot_ball_percentage: number;
  runs_per_innings: number;
  runs_vs_pace: number;
  runs_vs_spin: number;
  wickets: number;
  bowling_average: number;
  economy: number;
  best_bowling: string;
  teams: string[];
  consistency_score: number;
  player_of_match_awards: number;
  player_role?: string;
  phase_stats?: {
    powerplay: { runs: number; balls: number; strike_rate: number; wickets: number };
    middle_overs: { runs: number; balls: number; strike_rate: number; wickets: number };
    death_overs: { runs: number; balls: number; strike_rate: number; wickets: number };
  };
  opponent_analysis?: { opponent: string; runs: number; strike_rate: number }[];
}

export interface PlayerSeasonStats {
  season: number;
  matches: number;
  runs: number;
  batting_average: number;
  strike_rate: number;
  wickets: number;
  fours: number;
  sixes: number;
}

export interface PlayerComparison {
  player1: PlayerProfile;
  player2: PlayerProfile;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  value: number;
  matches: number;
  team?: string;
  secondary_value?: number;
  secondary_label?: string;
}

export interface TeamListItem {
  name: string;
  matches: number;
  wins: number;
  losses: number;
  win_percentage: number;
  titles: number;
}

export interface TeamStats {
  name: string;
  matches: number;
  wins: number;
  losses: number;
  no_results: number;
  win_percentage: number;
  titles: number;
  home_wins: number;
  home_losses: number;
  away_wins: number;
  away_losses: number;
  toss_wins: number;
  bat_first_wins: number;
  field_first_wins: number;
  highest_score: number;
  lowest_score: number;
  highest_chase: number;
  lowest_defense: number;
  avg_team_score: number;
  avg_powerplay_score: number;
  avg_death_score: number;
  season_performance: { season: number; wins: number; losses: number }[];
  opponent_matchups: { opponent: string; wins: number; matches: number }[];
  win_pct?: number;
  lowest_successful_defence?: number;
}

export interface HeadToHead {
  team1: string;
  team2: string;
  team1_wins: number;
  team2_wins: number;
  total_matches: number;
  draws: number;
  matches: MatchData[];
}

export interface TeamComparison {
  team1: TeamStats;
  team2: TeamStats;
  head_to_head: HeadToHead;
}

export interface VenueListItem {
  name: string;
  city: string;
  matches: number;
  avg_first_innings_score: number | null;
  avg_second_innings_score: number | null;
  highest_score: number | null;
  lowest_defended: number | null;
  bat_first_win_pct: number | null;
  chase_win_pct: number | null;
  avg_run_rate: number | null;
  boundary_frequency: number | null;
}

export interface VenueStats {
  name: string;
  city: string;
  matches: number;
  avg_first_innings_score: number | null;
  avg_second_innings_score: number | null;
  highest_score: number | null;
  lowest_defended: number | null;
  bat_first_wins: number;
  field_first_wins: number;
  bat_first_win_pct: number | null;
  chase_win_pct: number | null;
  avg_run_rate: number | null;
  boundary_frequency: number | null;
  toss_win_match_win_pct: number | null;
  team_wins: { team: string; wins: number }[];
  toss_decision_stats: { decision: string; count: number }[];
  top_teams?: { team: string; wins: number; win_pct: number }[];
  venue_timeline?: { season: number; avg_score: number }[];
  top_batsmen?: { player: string; runs: number }[];
  top_bowlers?: { player: string; wickets: number }[];
  win_margin_dist?: { name: string; value: number }[];
  phase_runs?: { phase: string; avg_runs: number }[];
  recent_form?: any[];
}

export interface SeasonWinner {
  season: number;
  winner: string;
  runner_up?: string;
}

export interface Partnership {
  batsman1: string;
  batsman2: string;
  runs: number;
  team: string;
  season: number;
}

export interface CaptainRecord {
  name: string;
  wins: number;
  matches: number;
  win_percentage: number;
  titles: number;
}

export interface PredictionInput {
  team1: string;
  team2: string;
  venue: string;
  toss_winner: string;
  toss_decision: string;
}

export interface PredictionResult {
  team1: string;
  team2: string;
  team1_probability: number;
  team2_probability: number;
  venue: string;
  factors: {
    head_to_head: { team1_wins: number; team2_wins: number };
    venue_advantage: { team1: number; team2: number };
    toss_impact: number;
    recent_form: { team1: number; team2: number };
  };
}
