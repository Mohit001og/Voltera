/**
 * GlobalSearch — Command palette for Voltera
 *
 * A ⌘K / Ctrl+K overlay modal that searches across Stations, Networks,
 * Cities, and Favorites. Supports keyboard navigation, debounced queries,
 * recent searches, and pre-populated suggestions.
 */

import { useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  Building2,
  Star,
  Wifi,
  Clock,
  X,
  CornerDownLeft,
  ArrowUpDown,
  Command,
} from 'lucide-react';
import { useGlobalSearch, SUGGESTIONS } from '@/hooks/useGlobalSearch';
import type { SearchResult, SearchResultCategory } from '@/hooks/useGlobalSearch';

// ─── Props ───────────────────────────────────────────────────────────────────

interface GlobalSearchProps {
  /** Callback when a station result is selected. */
  onSelectStation?: (station: { id: string; name: string; latitude: number; longitude: number }) => void;
  /** Callback to switch the active tab in AppShell. */
  onNavigate?: (tab: string) => void;
}

// ─── Category config ─────────────────────────────────────────────────────────

const CATEGORY_META: Record<SearchResultCategory, { icon: typeof MapPin; label: string; accent: string }> = {
  station: { icon: MapPin, label: 'Stations', accent: 'text-brand-300 bg-brand-500/12' },
  network: { icon: Wifi, label: 'Networks', accent: 'text-electric-300 bg-electric-500/12' },
  city: { icon: Building2, label: 'Cities', accent: 'text-amber-300 bg-amber-500/12' },
  favorite: { icon: Star, label: 'Favorites', accent: 'text-yellow-300 bg-yellow-500/12' },
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function GlobalSearch({ onSelectStation, onNavigate }: GlobalSearchProps) {
  const {
    isOpen,
    query,
    setQuery,
    results,
    activeIndex,
    setActiveIndex,
    isLoading,
    recentSearches,
    inputRef,
    open,
    close,
    addRecentSearch,
    clearRecentSearches,
    handleKeyDown: hookKeyDown,
  } = useGlobalSearch();

  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // ── Global keyboard shortcut: Ctrl+K / ⌘K ─────────────────────────────

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) close();
        else open();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, open, close]);

  // ── Auto-focus input when palette opens ────────────────────────────────

  useEffect(() => {
    if (isOpen) {
      // Small delay ensures the DOM is painted
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen, inputRef]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen, close]);

  // ── Scroll active item into view ───────────────────────────────────────

  useEffect(() => {
    if (!listRef.current) return;
    const active = listRef.current.querySelector('[data-active="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // ── Handle result selection ────────────────────────────────────────────

  const selectResult = (result: SearchResult) => {
    addRecentSearch(query);

    switch (result.category) {
      case 'station':
      case 'favorite':
        if (result.station) {
          onSelectStation?.({
            id: result.station.id,
            name: result.station.name,
            latitude: result.station.latitude,
            longitude: result.station.longitude,
          });
          onNavigate?.('explore');
        }
        break;
      case 'network':
        // Navigate to explore with network context
        onNavigate?.('explore');
        break;
      case 'city':
        // Navigate to explore with city context
        onNavigate?.('explore');
        break;
    }

    close();
  };

  // ── Handle keyboard (wrap hookKeyDown + enter selection) ───────────────

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      selectResult(results[activeIndex]);
      return;
    }
    hookKeyDown(e);
  };

  // ── Handle recent search click ─────────────────────────────────────────

  const onRecentClick = (term: string) => {
    setQuery(term);
  };

  // ── Handle suggestion click ────────────────────────────────────────────

  const onSuggestionClick = (term: string) => {
    setQuery(term);
  };

  // ── Don't render when closed ───────────────────────────────────────────

  if (!isOpen) {
    return (
      <button
        id="global-search-trigger"
        onClick={open}
        className="flex min-h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-foreground-soft hover:border-brand-500/30 hover:bg-white/8 transition-colors duration-200 motion-reduce:transition-none"
        aria-label="Search"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-foreground-soft">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>
    );
  }

  // ── Group results by category for section headers ──────────────────────

  const groupedCategories: SearchResultCategory[] = [];
  results.forEach((r) => {
    if (!groupedCategories.includes(r.category)) {
      groupedCategories.push(r.category);
    }
  });

  const showEmpty = query.length >= 2 && !isLoading && results.length === 0;
  const showSuggestions = query.length < 2 && recentSearches.length === 0;
  const showRecent = query.length < 2 && recentSearches.length > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="search-backdrop fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm"
        onClick={close}
        aria-hidden
      />

      {/* Palette */}
      <div
        ref={dialogRef}
        className="search-palette fixed inset-x-4 top-[12vh] z-[2001] mx-auto max-w-xl rounded-[24px] border border-white/10 bg-dark-950/95 shadow-2xl shadow-black/40 backdrop-blur-xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-search-title"
      >
        {/* ── Search input ──────────────────────────────────────────── */}
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-brand-300" />
          <span id="global-search-title" className="sr-only">Global search</span>
          <input
            ref={inputRef}
            id="global-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search stations, networks, cities…"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-dark-500 outline-none caret-brand-400"
            autoComplete="off"
            spellCheck={false}
          />
          {isLoading && (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-400" />
          )}
          {query && (
            <button
              onClick={() => setQuery('')}
              className="min-h-11 min-w-11 rounded-lg p-1 text-dark-500 hover:text-white hover:bg-white/8 transition-colors motion-reduce:transition-none"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={close}
            className="min-h-11 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-dark-400 hover:text-white transition-colors motion-reduce:transition-none"
          >
            ESC
          </button>
        </div>

        {/* ── Results / Suggestions area ────────────────────────────── */}
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">

          {/* Loading skeleton */}
          {isLoading && query.length >= 2 && results.length === 0 && (
            <div className="space-y-2 p-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl p-3">
                  <div className="h-9 w-9 rounded-xl bg-white/5 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded-full bg-white/5 animate-pulse" />
                    <div className="h-2.5 w-1/2 rounded-full bg-white/5 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Suggestions (no query) */}
          {showSuggestions && (
            <div className="p-3 space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-500 mb-2 px-1">Popular Cities</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => onSuggestionClick(city)}
                      className="rounded-xl border border-white/8 bg-white/4 px-3 py-1.5 text-xs text-dark-300 hover:border-brand-500/30 hover:text-brand-300 hover:bg-brand-500/8 transition-all duration-150"
                    >
                      <Building2 className="inline h-3 w-3 mr-1.5 -mt-0.5" />{city}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-500 mb-2 px-1">Major Networks</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.networks.map((net) => (
                    <button
                      key={net}
                      onClick={() => onSuggestionClick(net)}
                      className="rounded-xl border border-white/8 bg-white/4 px-3 py-1.5 text-xs text-dark-300 hover:border-electric-500/30 hover:text-electric-300 hover:bg-electric-500/8 transition-all duration-150"
                    >
                      <Wifi className="inline h-3 w-3 mr-1.5 -mt-0.5" />{net}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Recent searches */}
          {showRecent && (
            <div className="p-3">
              <div className="flex items-center justify-between mb-2 px-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-500">Recent Searches</p>
                <button
                  onClick={clearRecentSearches}
                  className="text-[10px] font-semibold text-dark-500 hover:text-brand-300 transition"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-0.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => onRecentClick(term)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-dark-300 hover:bg-white/5 hover:text-white transition-all duration-150"
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0 text-dark-500" />
                    <span className="truncate">{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grouped search results */}
          {results.length > 0 && (
            <div className="space-y-1">
              {groupedCategories.map((cat) => {
                const meta = CATEGORY_META[cat];
                const catResults = results.filter((r) => r.category === cat);
                const Icon = meta.icon;

                return (
                  <div key={cat}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dark-500 px-4 py-2">
                      {meta.label}
                    </p>
                    {catResults.map((result) => {
                      const globalIdx = results.indexOf(result);
                      const isActive = globalIdx === activeIndex;

                      return (
                        <button
                          key={result.id}
                          data-active={isActive}
                          onClick={() => selectResult(result)}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all duration-100 ${
                            isActive
                              ? 'bg-brand-500/10 border border-brand-500/20'
                              : 'border border-transparent hover:bg-white/5'
                          }`}
                        >
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.accent}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-medium truncate ${isActive ? 'text-white' : 'text-dark-200'}`}>
                              {result.title}
                            </p>
                            <p className="text-[11px] text-dark-500 truncate">{result.subtitle}</p>
                          </div>
                          {isActive && (
                            <div className="flex items-center gap-1 text-[10px] text-dark-500">
                              <CornerDownLeft className="h-3 w-3" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty state */}
          {showEmpty && (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                <Search className="h-5 w-5 text-dark-500" />
              </div>
              <p className="text-sm font-medium text-dark-400">No results found</p>
              <p className="mt-1 text-xs text-dark-600">Try a different search term or browse suggestions</p>
            </div>
          )}
        </div>

        {/* ── Footer with keyboard hints ─────────────────────────────── */}
        <div className="flex items-center justify-between border-t border-white/8 px-5 py-2.5">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[10px] text-dark-500">
              <ArrowUpDown className="h-3 w-3" /> Navigate
            </span>
            <span className="flex items-center gap-1 text-[10px] text-dark-500">
              <CornerDownLeft className="h-3 w-3" /> Select
            </span>
            <span className="flex items-center gap-1 text-[10px] text-dark-500">
              <span className="font-mono">ESC</span> Close
            </span>
          </div>
          <p className="text-[10px] text-dark-600">
            {results.length > 0 ? `${results.length} results` : 'Voltera Search'}
          </p>
        </div>
      </div>
    </>
  );
}
