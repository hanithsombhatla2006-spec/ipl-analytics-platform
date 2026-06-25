import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { filtersApi } from '@/lib/api';

interface FilterState {
  season: string;
  team: string;
  venue: string;
  player: string;
}

interface FilterOptions {
  seasons: number[];
  teams: string[];
  venues: string[];
  players: string[];
}

interface FilterContextType {
  filters: FilterState;
  options: FilterOptions;
  setFilter: (key: keyof FilterState, value: string) => void;
  resetFilters: () => void;
  filterParams: Record<string, string | number | undefined>;
}

const defaultFilters: FilterState = {
  season: 'all',
  team: 'all',
  venue: 'all',
  player: '',
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [options, setOptions] = useState<FilterOptions>({
    seasons: [],
    teams: [],
    venues: [],
    players: [],
  });

  // Load filter options on mount
  useEffect(() => {
    async function loadOptions() {
      try {
        const [seasons, teams, venues, players] = await Promise.all([
          filtersApi.getSeasons(),
          filtersApi.getTeams(),
          filtersApi.getVenues(),
          filtersApi.getPlayers(),
        ]);
        setOptions({ seasons, teams, venues, players });
      } catch (err) {
        console.error('Failed to load filter options:', err);
      }
    }
    loadOptions();
  }, []);

  const setFilter = useCallback((key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const filterParams: Record<string, string | number | undefined> = {
    season: filters.season !== 'all' ? filters.season : undefined,
    team: filters.team !== 'all' ? filters.team : undefined,
    venue: filters.venue !== 'all' ? filters.venue : undefined,
    player: filters.player !== '' ? filters.player : undefined,
  };

  return (
    <FilterContext.Provider value={{ filters, options, setFilter, resetFilters, filterParams }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
}
