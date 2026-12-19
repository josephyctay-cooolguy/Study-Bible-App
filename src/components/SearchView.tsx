import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  BookOpen,
  ArrowRight,
  Users,
  BookA,
  Landmark,
  Table2,
  Loader2,
} from 'lucide-react';
import type { BibleBookData, BibleBookMeta, BiblePerson, DictionaryEntry } from '../types';
import { fuzzyScore, suggestBibleRefs } from '../utils/fuzzySearch';
import { BIBLE_PEOPLE } from '../data/people';
import { HARMONY_OF_THE_GOSPELS } from '../data/harmony';
import { ARCHAEOLOGY_ITEMS } from '../data/archaeology';

interface SearchViewProps {
  books: BibleBookMeta[];
  currentBookId: string;
  onNavigateBible: (bookId: string, chapter: number, verse?: number) => void;
  onJumpToScripture: (ref: string) => void;
  onSelectPerson: (person: BiblePerson) => void;
  onLookupWord: (word: string) => void;
}

interface VerseHit {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  score: number;
}

const verseCache = new Map<string, BibleBookData>();
let dictCache: DictionaryEntry[] | null = null;

export const SearchView: React.FC<SearchViewProps> = ({
  books,
  currentBookId,
  onNavigateBible,
  onJumpToScripture,
  onSelectPerson,
  onLookupWord,
}) => {
  const [query, setQuery] = useState('');
  const [bibleScope, setBibleScope] = useState<'current' | 'all'>('all');
  const [searchingVerses, setSearchingVerses] = useState(false);
  const [scanPct, setScanPct] = useState(0);
  const [verseHits, setVerseHits] = useState<VerseHit[]>([]);
  const [dictEntries, setDictEntries] = useState<DictionaryEntry[]>(dictCache || []);

  useEffect(() => {
    if (dictCache) return;
    fetch('./data/dictionary.json')
      .then((r) => r.json())
      .then((d: DictionaryEntry[]) => {
        dictCache = d;
        setDictEntries(d);
      })
      .catch(() => {});
  }, []);

  const refSuggestions = useMemo(() => suggestBibleRefs(query, books), [query, books]);

  const peopleHits = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    return BIBLE_PEOPLE.map((p) => ({
      p,
      sc: fuzzyScore(q, `${p.name} ${(p.aliases || []).join(' ')}`, `${p.role} ${p.era} ${p.summary}`),
    }))
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 6)
      .map((x) => x.p);
  }, [query]);

  const dictHits = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return [];
    return dictEntries
      .map((e) => ({ e, sc: fuzzyScore(q, e.w, e.d) }))
      .filter((x) => x.sc >= 120)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 5)
      .map((x) => x.e);
  }, [query, dictEntries]);

  const harmonyHits = useMemo(() => {
    const q = query.trim();
    if (q.length < 3) return [];
    return HARMONY_OF_THE_GOSPELS.map((h) => ({
      h,
      sc: fuzzyScore(q, h.event, `${h.location} ${h.section}`),
    }))
      .filter((x) => x.sc >= 120)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 4)
      .map((x) => x.h);
  }, [query]);

  const archHits = useMemo(() => {
    const q = query.trim();
    if (q.length < 3) return [];
    return ARCHAEOLOGY_ITEMS.map((a) => ({
      a,
      sc: fuzzyScore(q, a.title, `${a.originOrLocation} ${a.description}`),
    }))
      .filter((x) => x.sc >= 120)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 4)
      .map((x) => x.a);
  }, [query]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3 || books.length === 0) {
      setVerseHits([]);
      setSearchingVerses(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingVerses(true);
      setScanPct(0);
      const targets =
        bibleScope === 'current'
          ? books.filter((b) => b.id === currentBookId)
          : books;

      const found: VerseHit[] = [];
      let done = 0;

      for (let i = 0; i < targets.length; i += 6) {
        if (cancelled) return;
        const slice = targets.slice(i, i + 6);
        const loaded = await Promise.all(
          slice.map(async (meta) => {
            if (verseCache.has(meta.id)) return { meta, data: verseCache.get(meta.id)! };
            try {
              const res = await fetch(`./data/bible/${meta.id}.json`);
              const data: BibleBookData = await res.json();
              verseCache.set(meta.id, data);
              return { meta, data };
            } catch {
              return null;
            }
          })
        );

        for (const item of loaded) {
          if (!item) continue;
          for (const ch of item.data.chapters) {
            for (const v of ch.verses) {
              const sc = fuzzyScore(q, v.t);
              if (sc >= 120) {
                found.push({
                  bookId: item.meta.id,
                  bookName: item.meta.name,
                  chapter: ch.c,
                  verse: v.v,
                  text: v.t,
                  score: sc,
                });
              }
            }
          }
        }

        done += slice.length;
        if (!cancelled) {
          setScanPct(Math.round((done / targets.length) * 100));
          found.sort((a, b) => b.score - a.score);
          setVerseHits(found.slice(0, 25));
        }
      }

      if (!cancelled) setSearchingVerses(false);
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, bibleScope, books, currentBookId]);

  const currentBookName = books.find((b) => b.id === currentBookId)?.name || currentBookId;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Unified Forgiving Search
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
            Search Bible, People, Dictionary &amp; History
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
            Type a passage (<code>Jn 3 16</code>), a similar phrase (<code>lord my shepherd</code>),
            a person, or a word you want defined.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && refSuggestions.length > 0) {
                const top = refSuggestions[0];
                onNavigateBible(top.bookId, top.chapter, top.verse);
              }
            }}
            placeholder='Try "Jn 3:16", "Hezekiah", "Sanhedrin", "Cyrus Cylinder", "love one another"...'
            className="w-full pl-10 pr-10 py-3 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {!query.trim() && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {['Jn 3:16', 'Ps 23', 'Hezekiah', 'Sanhedrin', 'love your enemies', 'Cyrus Cylinder', 'Good Samaritan'].map(
              (chip) => (
                <button
                  key={chip}
                  onClick={() => setQuery(chip)}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--cream-soft)] border border-[var(--border-warm)] hover:border-[#B5892D] cursor-pointer"
                >
                  {chip}
                </button>
              )
            )}
          </div>
        )}
      </div>

      {/* Quick Jump Passage Results */}
      {refSuggestions.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
            Jump to Bible Passage
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {refSuggestions.map((s) => (
              <button
                key={`${s.bookId}-${s.chapter}-${s.verse ?? 0}`}
                onClick={() => onNavigateBible(s.bookId, s.chapter, s.verse)}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#1B2A4A] text-white hover:bg-[#2A3F6B] transition-colors cursor-pointer"
              >
                <span className="font-bold text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#F5D68E]" />
                  {s.bookName} {s.chapter}
                  {s.verse ? `:${s.verse}` : ''}
                </span>
                <ArrowRight className="w-4 h-4 text-[#F5D68E]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* People & Dictionary Side-by-Side */}
      {(peopleHits.length > 0 || dictHits.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {peopleHits.length > 0 && (
            <section className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Bible People ({peopleHits.length})
              </h2>
              {peopleHits.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPerson(p)}
                  className="w-full text-left p-2.5 rounded-xl bg-[var(--cream-soft)]/70 hover:border-[#B5892D] border border-[var(--border-warm)] cursor-pointer"
                >
                  <div className="font-bold text-sm">{p.name}</div>
                  <div className="text-xs text-[var(--ink-muted)] truncate">
                    {p.role} • {p.dateLabel}
                  </div>
                </button>
              ))}
            </section>
          )}

          {dictHits.length > 0 && (
            <section className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
                <BookA className="w-3.5 h-3.5" /> Bible Dictionary ({dictHits.length})
              </h2>
              {dictHits.map((d) => (
                <button
                  key={d.w}
                  onClick={() => onLookupWord(d.w)}
                  className="w-full text-left p-2.5 rounded-xl bg-[var(--cream-soft)]/70 hover:border-[#B5892D] border border-[var(--border-warm)] cursor-pointer"
                >
                  <div className="font-bold text-sm text-[#1B2A4A] dark:text-[#F5D68E]">{d.w}</div>
                  <div className="text-xs text-[var(--ink-muted)] line-clamp-2 mt-0.5">{d.d}</div>
                </button>
              ))}
            </section>
          )}
        </div>
      )}

      {/* Harmony & Archaeology Hits */}
      {(harmonyHits.length > 0 || archHits.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {harmonyHits.length > 0 && (
            <section className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
                <Table2 className="w-3.5 h-3.5" /> Harmony of the Gospels
              </h2>
              {harmonyHits.map((h) => {
                const firstRef = h.matthew
                  ? `MAT ${h.matthew}`
                  : h.mark
                  ? `MRK ${h.mark}`
                  : h.luke
                  ? `LUK ${h.luke}`
                  : h.john
                  ? `JHN ${h.john}`
                  : '';
                return (
                  <button
                    key={h.id}
                    onClick={() => firstRef && onJumpToScripture(firstRef)}
                    className="w-full text-left p-2.5 rounded-xl bg-[var(--cream-soft)]/70 border border-[var(--border-warm)] hover:border-[#B5892D] cursor-pointer"
                  >
                    <div className="font-bold text-sm">{h.event}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {h.date} • {h.location}
                    </div>
                  </button>
                );
              })}
            </section>
          )}

          {archHits.length > 0 && (
            <section className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" /> Archaeology &amp; Ancient Texts
              </h2>
              {archHits.map((a) => (
                <button
                  key={a.id}
                  onClick={() => a.relatingScripture[0] && onJumpToScripture(a.relatingScripture[0])}
                  className="w-full text-left p-2.5 rounded-xl bg-[var(--cream-soft)]/70 border border-[var(--border-warm)] hover:border-[#B5892D] cursor-pointer"
                >
                  <div className="font-bold text-sm">{a.title}</div>
                  <div className="text-xs text-[var(--ink-muted)] line-clamp-2">{a.description}</div>
                </button>
              ))}
            </section>
          )}
        </div>
      )}

      {/* Bible Verse Phrase Matches */}
      {query.trim().length >= 3 && (
        <section className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Bible Verses ({verseHits.length}
              {verseHits.length === 25 ? '+' : ''})
              {searchingVerses && (
                <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] normal-case ml-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> {scanPct}%
                </span>
              )}
            </h2>
            <div className="flex gap-1 text-xs">
              <button
                onClick={() => setBibleScope('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  bibleScope === 'all' ? 'bg-[#1B2A4A] text-white' : 'bg-[var(--cream-soft)]'
                }`}
              >
                All 66 Books
              </button>
              <button
                onClick={() => setBibleScope('current')}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  bibleScope === 'current' ? 'bg-[#1B2A4A] text-white' : 'bg-[var(--cream-soft)]'
                }`}
              >
                {currentBookName}
              </button>
            </div>
          </div>

          {verseHits.length === 0 && !searchingVerses ? (
            <p className="text-xs text-[var(--ink-muted)]">
              No similar verse phrases matched. Try simpler keywords.
            </p>
          ) : (
            <div className="space-y-2">
              {verseHits.map((h) => (
                <button
                  key={`${h.bookId}-${h.chapter}-${h.verse}`}
                  onClick={() => onNavigateBible(h.bookId, h.chapter, h.verse)}
                  className="w-full text-left p-3 rounded-xl bg-[var(--cream-soft)]/70 border border-[var(--border-warm)] hover:border-[#B5892D] cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#1B2A4A] dark:text-[#F5D68E]">
                    {h.bookName} {h.chapter}:{h.verse}
                  </div>
                  <p className="text-sm font-serif-bible text-[var(--ink)] mt-0.5 line-clamp-2">
                    {h.text}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
