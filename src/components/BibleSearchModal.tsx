import React, { useEffect, useMemo, useState } from 'react';
import { Search, X, BookOpen, ArrowRight, Loader2 } from 'lucide-react';
import type { BibleBookData, BibleBookMeta } from '../types';
import { fuzzyScore, suggestBibleRefs } from '../utils/fuzzySearch';

interface BibleSearchModalProps {
  open: boolean;
  books: BibleBookMeta[];
  currentBookId: string;
  onClose: () => void;
  onNavigate: (bookId: string, chapter: number, verse?: number) => void;
}

interface VerseHit {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  score: number;
}

const searchBookCache = new Map<string, BibleBookData>();

export const BibleSearchModal: React.FC<BibleSearchModalProps> = ({
  open,
  books,
  currentBookId,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'current' | 'all'>('current');
  const [searching, setSearching] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hits, setHits] = useState<VerseHit[]>([]);

  const refSuggestions = useMemo(() => suggestBibleRefs(query, books), [query, books]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 3) {
      setHits([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      setProgress(0);
      const targetBooks =
        scope === 'current'
          ? books.filter((b) => b.id === currentBookId)
          : books;

      const found: VerseHit[] = [];
      let done = 0;

      // Load in batches of 6 for responsive forgiving search across all 66 books
      const batchSize = 6;
      for (let i = 0; i < targetBooks.length; i += batchSize) {
        if (cancelled) return;
        const slice = targetBooks.slice(i, i + batchSize);
        const loaded = await Promise.all(
          slice.map(async (meta) => {
            if (searchBookCache.has(meta.id)) return { meta, data: searchBookCache.get(meta.id)! };
            try {
              const res = await fetch(`./data/bible/${meta.id}.json`);
              const data: BibleBookData = await res.json();
              searchBookCache.set(meta.id, data);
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
          setProgress(Math.round((done / targetBooks.length) * 100));
          found.sort((a, b) => b.score - a.score);
          setHits(found.slice(0, 40));
        }
      }

      if (!cancelled) setSearching(false);
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, scope, open, books, currentBookId]);

  if (!open) return null;

  const currentBookName = books.find((b) => b.id === currentBookId)?.name || currentBookId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-b-2xl sm:rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input */}
        <div className="bg-[#1B2A4A] text-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <Search className="w-4 h-4 text-[#F5D68E]" />
              Quick Jump &amp; Forgiving Bible Search
            </h2>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && refSuggestions.length > 0) {
                  const top = refSuggestions[0];
                  onNavigate(top.bookId, top.chapter, top.verse);
                  onClose();
                }
              }}
              placeholder='Type "Jn 3 16", "1 Cor 13", "Ps 23" or phrase like "lord my shepherd"...'
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white text-[#231F20] text-sm focus:outline-none focus:ring-2 focus:ring-[#F5D68E]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-300">Phrase search in:</span>
            <button
              onClick={() => setScope('current')}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                scope === 'current' ? 'bg-[#B5892D] text-white' : 'bg-white/10 text-slate-200'
              }`}
            >
              {currentBookName}
            </button>
            <button
              onClick={() => setScope('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                scope === 'all' ? 'bg-[#B5892D] text-white' : 'bg-white/10 text-slate-200'
              }`}
            >
              All 66 Books
            </button>
          </div>
        </div>

        {/* Results Body */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* Instant Book / Chapter / Verse Jump Suggestions */}
          {refSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                Jump Directly to Passage
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {refSuggestions.map((s) => (
                  <button
                    key={`${s.bookId}-${s.chapter}-${s.verse ?? 0}`}
                    onClick={() => {
                      onNavigate(s.bookId, s.chapter, s.verse);
                      onClose();
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1B2A4A]/10 dark:bg-[#D4A843]/15 hover:bg-[#1B2A4A] hover:text-white text-left transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-sm flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#B5892D]" />
                      {s.bookName} {s.chapter}
                      {s.verse ? `:${s.verse}` : ''}
                    </span>
                    <ArrowRight className="w-4 h-4 opacity-70" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Forgiving Phrase Search Results */}
          {query.trim().length >= 3 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                <span>
                  Similar Verse Matches ({hits.length}
                  {hits.length === 40 ? '+' : ''})
                </span>
                {searching && (
                  <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] normal-case">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Scanning {progress}%
                  </span>
                )}
              </div>

              {hits.length === 0 && !searching ? (
                <div className="p-4 rounded-xl bg-[var(--cream-soft)] text-xs text-[var(--ink-muted)] space-y-1.5">
                  <p>No close phrase matches found in {scope === 'current' ? currentBookName : 'the Bible'}.</p>
                  {scope === 'current' && (
                    <button
                      onClick={() => setScope('all')}
                      className="font-bold text-[#B5892D] hover:underline cursor-pointer"
                    >
                      Try searching across All 66 Books →
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {hits.map((h) => (
                    <button
                      key={`${h.bookId}-${h.chapter}-${h.verse}`}
                      onClick={() => {
                        onNavigate(h.bookId, h.chapter, h.verse);
                        onClose();
                      }}
                      className="w-full text-left p-3 rounded-xl bg-[var(--cream-soft)]/70 border border-[var(--border-warm)] hover:border-[#B5892D] transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#1B2A4A] dark:text-[#F5D68E]">
                        {h.bookName} {h.chapter}:{h.verse}
                      </div>
                      <p className="text-xs sm:text-sm font-serif-bible text-[var(--ink)] mt-0.5 line-clamp-2">
                        {h.text}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!query.trim() && (
            <div className="text-xs text-[var(--ink-muted)] space-y-2 py-2">
              <p className="font-semibold text-[var(--ink)]">Quick examples you can type:</p>
              <div className="flex flex-wrap gap-1.5">
                {['Jn 3:16', 'Ps 23', '1 Cor 13:4', 'Rom 8:28', 'love your enemies', 'no condemnation'].map(
                  (ex) => (
                    <button
                      key={ex}
                      onClick={() => setQuery(ex)}
                      className="px-2.5 py-1 rounded-lg bg-[var(--cream-soft)] border border-[var(--border-warm)] hover:border-[#B5892D] cursor-pointer"
                    >
                      {ex}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
