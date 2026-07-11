/**
 * useGlobalSearch — Global search hook
 *
 * Encapsulates debounced search queries, result grouping (stations, networks,
 * cities, favorites), recent search persistence, and keyboard navigation.
 *
 * Uses the existing stationsService.searchStations() endpoint and filters
 * results client-side against the user's text query.
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api';
import { stationsService } from '@/services/stations';
import type { ChargingStationResponse } from '@/types';

// ─── Constants ───────────────────────────────────────────────────────────────

const DEBOUNCE_MS = 300;
const RECENT_KEY = 'voltera_recent_searches';
const FAVORITES_KEY = 'voltera_favorites';
const MAX_RECENT = 8;
const SEARCH_LIMIT = 100;

/** Pre-populated suggestions shown when input is empty. */
export const SUGGESTIONS = {
  cities: ['Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Pune', 'Kochi', 'Ahmedabad'],
  networks: ['Tata Power', 'ChargeZone', 'Statiq', 'Jio-bp Pulse', 'Shell Recharge', 'Bolt.Earth', 'Zeon', 'Kazam'],
};

// ─── Types ───────────────────────────────────────────────────────────────────

export type SearchResultCategory = 'station' | 'network' | 'city' | 'favorite';

export interface SearchResult {
  id: string;
  category: SearchResultCategory;
  title: string;
  subtitle: string;
  /** Original station data when category is 'station' or 'favorite'. */
  station?: ChargingStationResponse;
  /** Raw value for network/city categories. */
  value?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeRecent(items: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, MAX_RECENT)));
  } catch { /* quota errors are silently ignored */ }
}

function readFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function matchesQuery(text: string, q: string): boolean {
  return text.toLowerCase().includes(q.toLowerCase());
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useGlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(readRecent);

  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce the query
  useEffect(() => {
    if (query.length < 2) {
      setDebouncedQuery('');
      return;
    }
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // Reset active index when debounced query changes
  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery]);

  // Fetch a broad station set when we have a search term
  const { data: stations = [], isLoading, isFetching } = useQuery<ChargingStationResponse[]>({
    queryKey: [...queryKeys.stations.all, 'global-search', debouncedQuery],
    queryFn: () => stationsService.searchStations({ limit: SEARCH_LIMIT }),
    enabled: debouncedQuery.length >= 2,
    staleTime: 60_000,
    // Cache the broad result for 1 minute to avoid redundant fetches
  });

  // Favorite IDs
  const favoriteIds = useMemo(() => readFavoriteIds(), [isOpen]);

  // ─── Compute grouped results ────────────────────────────────────────────

  const results = useMemo<SearchResult[]>(() => {
    if (debouncedQuery.length < 2) return [];

    const q = debouncedQuery;
    const grouped: SearchResult[] = [];

    // 1) Stations matching query
    const matchedStations = stations.filter(
      (s) =>
        matchesQuery(s.name, q) ||
        matchesQuery(s.address, q) ||
        matchesQuery(s.city, q) ||
        matchesQuery(s.state, q),
    );
    matchedStations.slice(0, 5).forEach((s) => {
      grouped.push({
        id: `station-${s.id}`,
        category: 'station',
        title: s.name,
        subtitle: `${s.city}, ${s.state} · ${s.status}`,
        station: s,
      });
    });

    // 2) Unique networks
    const seenNetworks = new Set<string>();
    stations.forEach((s) => {
      if (s.network_id && matchesQuery(s.network_id, q) && !seenNetworks.has(s.network_id)) {
        seenNetworks.add(s.network_id);
      }
    });
    // Also check suggestion networks
    SUGGESTIONS.networks.forEach((n) => {
      if (matchesQuery(n, q) && !seenNetworks.has(n)) seenNetworks.add(n);
    });
    Array.from(seenNetworks).slice(0, 3).forEach((net) => {
      grouped.push({
        id: `network-${net}`,
        category: 'network',
        title: net,
        subtitle: 'Charging Network',
        value: net,
      });
    });

    // 3) Unique cities
    const seenCities = new Set<string>();
    matchedStations.forEach((s) => {
      if (!seenCities.has(s.city)) seenCities.add(s.city);
    });
    SUGGESTIONS.cities.forEach((c) => {
      if (matchesQuery(c, q) && !seenCities.has(c)) seenCities.add(c);
    });
    Array.from(seenCities).slice(0, 3).forEach((city) => {
      grouped.push({
        id: `city-${city}`,
        category: 'city',
        title: city,
        subtitle: 'City',
        value: city,
      });
    });

    // 4) Favorites matching query
    const favStations = stations.filter(
      (s) => favoriteIds.includes(s.id) && (matchesQuery(s.name, q) || matchesQuery(s.city, q)),
    );
    favStations.slice(0, 3).forEach((s) => {
      // Avoid duplicates with the station results
      if (!grouped.some((r) => r.station?.id === s.id)) {
        grouped.push({
          id: `favorite-${s.id}`,
          category: 'favorite',
          title: s.name,
          subtitle: `★ Favorite · ${s.city}`,
          station: s,
        });
      }
    });

    return grouped;
  }, [debouncedQuery, stations, favoriteIds]);

  // ─── Recent search management ───────────────────────────────────────────

  const addRecentSearch = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const next = [trimmed, ...prev.filter((s) => s !== trimmed)].slice(0, MAX_RECENT);
      writeRecent(next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    writeRecent([]);
  }, []);

  // ─── Open / Close ────────────────────────────────────────────────────────

  const open = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setDebouncedQuery('');
    setActiveIndex(0);
    // Focus input after mount
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setDebouncedQuery('');
    setActiveIndex(0);
  }, []);

  // ─── Keyboard navigation ────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const total = results.length;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((i) => (i + 1) % Math.max(total, 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((i) => (i - 1 + Math.max(total, 1)) % Math.max(total, 1));
          break;
        case 'Escape':
          e.preventDefault();
          close();
          break;
        case 'Enter':
          e.preventDefault();
          // Selection handled by the consumer
          break;
      }
    },
    [results.length, close],
  );

  return {
    // State
    isOpen,
    query,
    setQuery,
    debouncedQuery,
    results,
    activeIndex,
    setActiveIndex,
    isLoading: isLoading || isFetching,
    recentSearches,
    inputRef,

    // Actions
    open,
    close,
    addRecentSearch,
    clearRecentSearches,
    handleKeyDown,
  };
}
