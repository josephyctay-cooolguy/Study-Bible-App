import React, { useEffect, useMemo, useState } from 'react';
import { Search, BookA, X } from 'lucide-react';
import type { DictionaryEntry } from '../types';

interface DictionaryViewProps {
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
let cachedDict: DictionaryEntry[] | null = null;

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  initialQuery,
  onClearInitialQuery,
}) => {
  const [entries, setEntries] = useState<DictionaryEntry[]>(cachedDict || []);
  const [loading, setLoading] = useState(!cachedDict);
  const [query, setQuery] = useState(initialQuery || '');
  const [letter, setLetter] = useState<string>('A');

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      onClearInitialQuery?.();
    }
  }, [initialQuery, onClearInitialQuery]);

  useEffect(() => {
    if (cachedDict) return;
    let cancelled = false;
    fetch('./data/dictionary.json')
      .then((r) => r.json())
      .then((data: DictionaryEntry[]) => {
        cachedDict = data;
        if (!cancelled) {
          setEntries(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Dictionary load error', err);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return entries.filter((e) => e.w.toUpperCase().startsWith(letter)).slice(0, 80);
    }
    // Prioritize exact & prefix matches before substring matches
    const exact: DictionaryEntry[] = [];
    const prefix: DictionaryEntry[] = [];
    const contains: DictionaryEntry[] = [];
    for (const e of entries) {
      const lw = e.w.toLowerCase();
      if (lw === q) exact.push(e);
      else if (lw.startsWith(q)) prefix.push(e);
      else if (lw.includes(q) || e.d.toLowerCase().includes(q)) {
        if (contains.length < 40) contains.push(e);
      }
    }
    return [...exact, ...prefix, ...contains].slice(0, 60);
  }, [entries, query, letter]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Easton’s Bible Dictionary (Public Domain • Offline)
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible flex items-center gap-2">
            <BookA className="w-6 h-6 text-[#B5892D]" />
            Bible Dictionary ({entries.length.toLocaleString()} Terms)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
            Search any biblical word, theological term, place, feast, or custom you don’t understand.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search e.g. Sanhedrin, Sadducees, Covenant, Centurion, Propitiation, Tabernacle..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* A-Z Quick Filter when search is empty */}
        {!query && (
          <div className="flex flex-wrap gap-1">
            {ALPHABET.map((l) => (
              <button
                key={l}
                onClick={() => setLetter(l)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  letter === l
                    ? 'bg-[#1B2A4A] text-white'
                    : 'bg-[var(--cream-soft)] text-[var(--ink)] hover:bg-[#B5892D]/20'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
          Loading 3,961 Bible Dictionary entries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-8 text-center space-y-2">
          <p className="font-semibold text-[var(--ink)]">No exact Bible dictionary entry for "{query}"</p>
          <p className="text-xs text-[var(--ink-muted)]">
            Try searching the root word (e.g. "Pharisee" instead of "Pharisees", or "Covenant").
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <div
              key={entry.w}
              className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 shadow-sm"
            >
              <h2 className="text-lg font-bold font-serif-bible text-[#1B2A4A] dark:text-[#F5D68E]">
                {entry.w}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)] whitespace-pre-line">
                {entry.d}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
