import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Info,
  ExternalLink,
  Bookmark,
  Copy,
  Check,
  Search,
  Users,
  Sparkles,
  Landmark,
  MapPin,
  ScrollText,
  Highlighter,
  ChevronDown,
  X,
  NotebookPen,
} from 'lucide-react';
import type {
  BibleBookData,
  BibleBookMeta,
  BiblePerson,
  NoteCategory,
  StudyNote,
} from '../types';
import { getBibleGatewayUrl } from '../data/referenceParser';
import { BOOK_INTROS } from '../data/bookIntros';
import { getNotesForChapter } from '../data/studyNotes';
import { PEOPLE_BY_ID, PERSON_NAME_INDEX } from '../data/people';
import { BibleSearchModal } from './BibleSearchModal';
import { fuzzyScore } from '../utils/fuzzySearch';

interface BibleReaderProps {
  books: BibleBookMeta[];
  bookId: string;
  chapter: number;
  highlightVerse?: number;
  onNavigate: (bookId: string, chapter: number, verse?: number) => void;
  onSelectPerson: (person: BiblePerson) => void;
  onLookupWord: (word: string) => void;
  onJumpToScripture: (ref: string) => void;
  onJumpToMap: (placeId: string) => void;
  onJumpToTimeline: (timelineId?: string, year?: number) => void;
}

const NOTE_META: Record<NoteCategory, { label: string; color: string; icon: React.ReactNode }> = {
  theology: { label: 'Theology & Doctrine', color: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800', icon: <Sparkles className="w-3.5 h-3.5" /> },
  person: { label: 'Person & Background', color: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800', icon: <Users className="w-3.5 h-3.5" /> },
  archaeology: { label: 'Archaeology', color: 'text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-900/60 border-stone-300 dark:border-stone-700', icon: <Landmark className="w-3.5 h-3.5" /> },
  history: { label: 'Historical Context', color: 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800', icon: <ScrollText className="w-3.5 h-3.5" /> },
  geography: { label: 'Geography', color: 'text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800', icon: <MapPin className="w-3.5 h-3.5" /> },
};

// Regex built once to highlight Bible People inside verse text
const PEOPLE_REGEX = new RegExp(
  `\\b(${PERSON_NAME_INDEX.map((p) => p.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'g'
);
const PEOPLE_EXACT_MAP = new Map<string, BiblePerson>(
  PERSON_NAME_INDEX.map((p) => [p.pattern.toLowerCase(), p.person])
);

const bookCache = new Map<string, BibleBookData>();

export const BibleReader: React.FC<BibleReaderProps> = ({
  books,
  bookId,
  chapter,
  highlightVerse,
  onNavigate,
  onSelectPerson,
  onLookupWord,
  onJumpToScripture,
  onJumpToMap,
  onJumpToTimeline,
}) => {
  const [bookData, setBookData] = useState<BibleBookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTestament, setPickerTestament] = useState<'OT' | 'NT'>('NT');
  const [pickerBookId, setPickerBookId] = useState<string | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [highlightPeople, setHighlightPeople] = useState(true);
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('sb_font_size');
    return saved ? parseInt(saved, 10) : 19;
  });
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('sb_highlights') || '{}');
    } catch {
      return {};
    }
  });
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('sb_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [personalNotes, setPersonalNotes] = useState<
    Record<string, { key: string; ref: string; note: string; updatedAt: string }>
  >(() => {
    try {
      return JSON.parse(localStorage.getItem('sb_personal_notes') || '{}');
    } catch {
      return {};
    }
  });
  const [editingNoteVerse, setEditingNoteVerse] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const currentBookMeta = useMemo(
    () => books.find((b) => b.id === bookId) || books[0],
    [books, bookId]
  );
  const bookIntro = BOOK_INTROS[bookId];
  const chapterNotes = useMemo(() => getNotesForChapter(bookId, chapter), [bookId, chapter]);
  const notesByVerse = useMemo(() => {
    const map = new Map<number, StudyNote[]>();
    for (const n of chapterNotes) {
      const list = map.get(n.verse) || [];
      list.push(n);
      map.set(n.verse, list);
    }
    return map;
  }, [chapterNotes]);

  useEffect(() => {
    localStorage.setItem('sb_font_size', String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (bookCache.has(bookId)) {
        setBookData(bookCache.get(bookId)!);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`./data/bible/${bookId}.json`);
        const json: BibleBookData = await res.json();
        bookCache.set(bookId, json);
        if (!cancelled) {
          setBookData(json);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed loading book', bookId, err);
        if (!cancelled) setLoading(false);
      }
    }
    load();
    setSelectedVerse(highlightVerse ?? null);
    return () => {
      cancelled = true;
    };
  }, [bookId, chapter, highlightVerse]);

  useEffect(() => {
    if (!loading && highlightVerse) {
      const el = document.getElementById(`verse-${highlightVerse}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [loading, highlightVerse, bookId, chapter]);

  const currentChapterData = useMemo(
    () => bookData?.chapters.find((c) => c.c === chapter),
    [bookData, chapter]
  );

  const goPrev = () => {
    if (chapter > 1) {
      onNavigate(bookId, chapter - 1);
    } else if (currentBookMeta) {
      const idx = books.findIndex((b) => b.id === bookId);
      if (idx > 0) {
        const prevBook = books[idx - 1];
        onNavigate(prevBook.id, prevBook.chapters);
      }
    }
  };

  const goNext = () => {
    if (currentBookMeta && chapter < currentBookMeta.chapters) {
      onNavigate(bookId, chapter + 1);
    } else if (currentBookMeta) {
      const idx = books.findIndex((b) => b.id === bookId);
      if (idx >= 0 && idx < books.length - 1) {
        onNavigate(books[idx + 1].id, 1);
      }
    }
  };

  const toggleHighlight = (vNum: number, color: string) => {
    const key = `${bookId}.${chapter}.${vNum}`;
    const next = { ...highlights };
    if (!color || next[key] === color) delete next[key];
    else next[key] = color;
    setHighlights(next);
    localStorage.setItem('sb_highlights', JSON.stringify(next));
  };

  const toggleBookmark = (vNum: number) => {
    const ref = `${bookId} ${chapter}:${vNum}`;
    const next = bookmarks.includes(ref)
      ? bookmarks.filter((b) => b !== ref)
      : [ref, ...bookmarks].slice(0, 50);
    setBookmarks(next);
    localStorage.setItem('sb_bookmarks', JSON.stringify(next));
  };

  const copyVerse = (vNum: number, text: string) => {
    const label = `${currentBookMeta?.name || bookId} ${chapter}:${vNum} (BSB)`;
    navigator.clipboard?.writeText(`"${text}" — ${label}`);
    setCopiedVerse(vNum);
    setTimeout(() => setCopiedVerse(null), 1500);
  };

  const savePersonalNote = (vNum: number) => {
    const key = `${bookId}.${chapter}.${vNum}`;
    const ref = `${bookId} ${chapter}:${vNum}`;
    const trimmed = noteDraft.trim();
    const next = { ...personalNotes };
    if (!trimmed) {
      delete next[key];
    } else {
      next[key] = { key, ref, note: trimmed, updatedAt: new Date().toISOString() };
    }
    setPersonalNotes(next);
    localStorage.setItem('sb_personal_notes', JSON.stringify(next));
    setEditingNoteVerse(null);
  };

  const renderVerseText = (text: string) => {
    if (!highlightPeople) return text;
    const parts = text.split(PEOPLE_REGEX);
    return parts.map((part, idx) => {
      const person = PEOPLE_EXACT_MAP.get(part.toLowerCase());
      if (person) {
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPerson(person);
            }}
            className="inline underline decoration-[#B5892D]/60 decoration-dotted underline-offset-4 hover:decoration-solid hover:text-[#B5892D] transition-colors cursor-pointer font-medium"
            title={`Who is ${person.name}? Tap for profile & timeline`}
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const extractDictionaryWords = (text: string) => {
    const stop = new Set([
      'the', 'and', 'that', 'with', 'from', 'they', 'this', 'have', 'were', 'when',
      'then', 'them', 'their', 'into', 'said', 'will', 'your', 'about', 'what', 'which',
      'there', 'would', 'could', 'should', 'before', 'after', 'because', 'through', 'against',
    ]);
    const raw = text.match(/[A-Za-z]{4,}/g) || [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const w of raw) {
      const low = w.toLowerCase();
      if (!stop.has(low) && !seen.has(low)) {
        seen.add(low);
        out.push(w);
      }
    }
    return out.slice(0, 12);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 pb-24">
      {/* Sticky Chapter Control Bar */}
      <div className="sticky top-14 z-20 -mx-3 sm:-mx-6 px-3 sm:px-6 py-2.5 bg-[var(--cream-bg)]/95 backdrop-blur-md border-b border-[var(--border-warm)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={goPrev}
            className="p-2 rounded-lg border border-[var(--border-warm)] bg-[var(--cream-card)] hover:bg-[var(--cream-soft)] cursor-pointer"
            aria-label="Previous chapter"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setPickerTestament(currentBookMeta?.testament || 'NT');
              setPickerBookId(null);
              setPickerQuery('');
              setPickerOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1B2A4A] text-white font-semibold text-sm shadow-sm hover:bg-[#2A3F6B] transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#F5D68E]" />
            <span>
              {currentBookMeta?.name || bookId} {chapter}
            </span>
            <ChevronDown className="w-4 h-4 opacity-75" />
          </button>

          <button
            onClick={goNext}
            className="p-2 rounded-lg border border-[var(--border-warm)] bg-[var(--cream-card)] hover:bg-[var(--cream-soft)] cursor-pointer"
            aria-label="Next chapter"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#B5892D]/60 bg-[var(--cream-card)] hover:bg-[var(--gold-soft)] text-xs font-semibold text-[var(--ink)] cursor-pointer"
            title="Search verse, phrase, or jump to Book Chapter:Verse"
          >
            <Search className="w-3.5 h-3.5 text-[#B5892D]" />
            <span className="hidden sm:inline">Search / Jump</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setShowIntro((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              showIntro
                ? 'bg-[#B5892D] text-white border-[#B5892D]'
                : 'bg-[var(--cream-card)] text-[var(--ink)] border-[var(--border-warm)] hover:bg-[var(--cream-soft)]'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Book</span> Intro
          </button>

          <button
            onClick={() => setHighlightPeople((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              highlightPeople
                ? 'bg-[#1B2A4A]/10 dark:bg-[#D4A843]/20 text-[#1B2A4A] dark:text-[#F5D68E] border-[#B5892D]/50'
                : 'bg-[var(--cream-card)] text-[var(--ink-muted)] border-[var(--border-warm)]'
            }`}
            title="Underline Bible people to tap for bio & timeline"
          >
            <Users className="w-3.5 h-3.5" />
            People
          </button>

          <div className="inline-flex items-center rounded-lg border border-[var(--border-warm)] bg-[var(--cream-card)] overflow-hidden">
            <button
              onClick={() => setFontSize((f) => Math.max(15, f - 2))}
              className="px-2 py-1.5 text-xs font-bold hover:bg-[var(--cream-soft)] cursor-pointer"
              title="Smaller text"
            >
              A-
            </button>
            <button
              onClick={() => setFontSize((f) => Math.min(28, f + 2))}
              className="px-2 py-1.5 text-xs font-bold border-l border-[var(--border-warm)] hover:bg-[var(--cream-soft)] cursor-pointer"
              title="Larger text"
            >
              A+
            </button>
          </div>

          <a
            href={getBibleGatewayUrl(bookId, chapter, undefined, 'NIV')}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-warm)] bg-[var(--cream-card)] hover:border-[#B5892D] text-[var(--ink)]"
          >
            NIV <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
          <a
            href={getBibleGatewayUrl(bookId, chapter, undefined, 'NKJV')}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-warm)] bg-[var(--cream-card)] hover:border-[#B5892D] text-[var(--ink)]"
          >
            NKJV <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>
      </div>

      {/* Book Introduction Drawer (Modeled on NIV Study Bible Acts Intro photos 02 & 03) */}
      {showIntro && bookIntro && (
        <div className="mt-4 rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm overflow-hidden">
          <div className="bg-[#1B2A4A] text-white px-5 py-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#F5D68E] font-semibold">
                {bookIntro.category}
              </span>
              <h2 className="text-lg font-bold font-serif-bible">
                Introduction to {currentBookMeta?.name}
              </h2>
            </div>
            <button
              onClick={() => setShowIntro(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-2.5 rounded-xl bg-[var(--cream-soft)]">
                  <div className="text-[11px] uppercase font-bold text-[var(--gold)]">Author</div>
                  <div className="font-medium mt-0.5">{bookIntro.author}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--cream-soft)]">
                  <div className="text-[11px] uppercase font-bold text-[var(--gold)]">Date</div>
                  <div className="font-medium mt-0.5">{bookIntro.date}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--cream-soft)]">
                  <div className="text-[11px] uppercase font-bold text-[var(--gold)]">Recipient</div>
                  <div className="font-medium mt-0.5">{bookIntro.recipient}</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  Theme &amp; Purpose
                </h3>
                <p className="font-semibold text-[var(--ink)] mt-0.5">{bookIntro.theme}</p>
                <p className="text-[var(--ink-muted)] mt-1 leading-relaxed">{bookIntro.purpose}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                  Historical Context
                </h3>
                <p className="text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                  {bookIntro.historicalContext}
                </p>
              </div>

              {bookIntro.timelineRange && (
                <div className="pt-1">
                  <button
                    onClick={() => onJumpToTimeline(undefined, bookIntro.timelineRange!.startYear)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#B5892D]/15 text-[#8A6518] dark:text-[#F5D68E] text-xs font-semibold hover:bg-[#B5892D]/25 cursor-pointer"
                  >
                    Timeline: {bookIntro.timelineRange.label} → Open on Master Timeline
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {bookIntro.photoUrl && (
                <figure className="rounded-xl overflow-hidden border border-[var(--border-warm)] bg-[var(--cream-soft)]">
                  <img
                    src={bookIntro.photoUrl}
                    alt={bookIntro.photoCaption || currentBookMeta?.name}
                    className="w-full h-40 object-cover"
                    loading="lazy"
                  />
                  <figcaption className="p-2.5 text-xs text-[var(--ink-muted)]">
                    {bookIntro.photoCaption}
                  </figcaption>
                </figure>
              )}
              <div className="p-3.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-2">
                  Book Outline
                </h3>
                <ul className="space-y-1.5 text-xs text-[var(--ink)]">
                  {bookIntro.outline.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--gold)] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Split Study Layout: Scripture Left + Study Notes Right (Stacked on Mobile) */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scripture Column */}
        <article className="lg:col-span-7 xl:col-span-8 rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm p-5 sm:p-8">
          <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-3 mb-5">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-semibold text-[var(--gold)]">
                Berean Standard Bible (BSB • Public Domain)
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif-bible text-[var(--ink)]">
                {currentBookMeta?.name} {chapter}
              </h1>
            </div>
            <div className="text-right text-[11px] text-[var(--ink-muted)] hidden sm:block">
              Tap any verse for NIV/NKJV &amp; Dictionary
              <br />
              Tap underlined names for People profiles
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
              Loading {currentBookMeta?.name} {chapter}...
            </div>
          ) : !currentChapterData ? (
            <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
              Chapter not found.
            </div>
          ) : (
            <div className="space-y-2.5 font-serif-bible leading-relaxed" style={{ fontSize: `${fontSize}px` }}>
              {currentChapterData.verses.map((verse) => {
                const vKey = `${bookId}.${chapter}.${verse.v}`;
                const hlColor = highlights[vKey];
                const isSelected = selectedVerse === verse.v;
                const isBookmarked = bookmarks.includes(`${bookId} ${chapter}:${verse.v}`);
                const hasNotes = notesByVerse.has(verse.v);

                const hlBg =
                  hlColor === 'gold'
                    ? 'bg-amber-200/50 dark:bg-amber-500/20'
                    : hlColor === 'sage'
                    ? 'bg-emerald-200/45 dark:bg-emerald-500/20'
                    : hlColor === 'sky'
                    ? 'bg-sky-200/45 dark:bg-sky-500/20'
                    : '';

                return (
                  <div key={verse.v} id={`verse-${verse.v}`}>
                    {verse.h && (
                      <h3 className="font-sans text-sm sm:text-base font-bold text-[#8A4B08] dark:text-[#F5D68E] mt-5 mb-2 tracking-tight">
                        {verse.h}
                      </h3>
                    )}
                    <div
                      onClick={() => setSelectedVerse(isSelected ? null : verse.v)}
                      className={`group rounded-xl px-2.5 py-1.5 -mx-2.5 transition-colors cursor-pointer ${hlBg} ${
                        isSelected
                          ? 'ring-2 ring-[#B5892D] bg-[var(--gold-soft)]/70'
                          : 'hover:bg-[var(--cream-soft)]/70'
                      }`}
                    >
                      <sup className="font-sans text-[11px] font-bold text-[var(--gold)] mr-1.5 select-none">
                        {verse.v}
                      </sup>
                      <span>{renderVerseText(verse.t)}</span>
                      {hasNotes && (
                        <span
                          className="inline-block ml-1.5 text-[#B5892D] text-[11px] font-sans align-middle select-none"
                          title="Study Note available in side panel"
                        >
                          ◆
                        </span>
                      )}
                      {personalNotes[vKey] && (
                        <NotebookPen
                          className="inline w-3.5 h-3.5 ml-1 text-[#1B2A4A] dark:text-[#93B4E8] align-middle"
                          aria-label="Has personal note"
                        />
                      )}
                      {isBookmarked && (
                        <Bookmark className="inline w-3.5 h-3.5 ml-1 text-[#B5892D] fill-[#B5892D] align-middle" />
                      )}
                    </div>

                    {/* Interactive Verse Action Bar (NIV/NKJV Links + Dictionary Word Lookup + Highlight) */}
                    {isSelected && (
                      <div className="mt-2 mb-3 p-3.5 rounded-xl bg-[var(--cream-soft)] border border-[#B5892D]/40 font-sans text-xs space-y-3 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[var(--ink)]">
                            {currentBookMeta?.name} {chapter}:{verse.v}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a
                              href={getBibleGatewayUrl(bookId, chapter, verse.v, 'NIV')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2A4A] text-white font-semibold hover:bg-[#2A3F6B]"
                            >
                              Compare NIV <ExternalLink className="w-3 h-3" />
                            </a>
                            <a
                              href={getBibleGatewayUrl(bookId, chapter, verse.v, 'NKJV')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7A4B12] text-white font-semibold hover:bg-[#5E390D]"
                            >
                              Compare NKJV <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              onClick={() => toggleBookmark(verse.v)}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border cursor-pointer ${
                                isBookmarked
                                  ? 'bg-[#B5892D] text-white border-[#B5892D]'
                                  : 'bg-[var(--cream-card)] border-[var(--border-warm)]'
                              }`}
                            >
                              <Bookmark className="w-3 h-3" />
                              {isBookmarked ? 'Saved' : 'Save'}
                            </button>
                            <button
                              onClick={() => {
                                if (editingNoteVerse === verse.v) {
                                  setEditingNoteVerse(null);
                                } else {
                                  setNoteDraft(personalNotes[vKey]?.note || '');
                                  setEditingNoteVerse(verse.v);
                                }
                              }}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border cursor-pointer ${
                                personalNotes[vKey]
                                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                                  : 'bg-[var(--cream-card)] border-[var(--border-warm)]'
                              }`}
                            >
                              <NotebookPen className="w-3 h-3" />
                              {personalNotes[vKey] ? 'Edit Note' : 'My Note'}
                            </button>
                            <button
                              onClick={() => copyVerse(verse.v, verse.t)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-warm)] bg-[var(--cream-card)] cursor-pointer"
                            >
                              {copiedVerse === verse.v ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> Copy
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Personal Note Editor */}
                        {editingNoteVerse === verse.v && (
                          <div className="p-2.5 rounded-xl bg-[var(--cream-card)] border border-[var(--border-warm)] space-y-2">
                            <textarea
                              rows={3}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Write your personal study note or reflection for this verse..."
                              className="w-full text-xs p-2 rounded-lg bg-[var(--cream-soft)] border border-[var(--border-warm)] focus:outline-none focus:border-[#B5892D]"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setEditingNoteVerse(null)}
                                className="px-2.5 py-1 rounded-lg text-xs text-[var(--ink-muted)] hover:bg-[var(--cream-soft)] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => savePersonalNote(verse.v)}
                                className="px-3 py-1 rounded-lg bg-[#B5892D] text-white text-xs font-bold hover:bg-[#9C7423] cursor-pointer"
                              >
                                Save Note
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Highlight Swatches */}
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--ink-muted)] inline-flex items-center gap-1">
                            <Highlighter className="w-3.5 h-3.5" /> Highlight:
                          </span>
                          {[
                            { id: 'gold', cls: 'bg-amber-300' },
                            { id: 'sage', cls: 'bg-emerald-300' },
                            { id: 'sky', cls: 'bg-sky-300' },
                          ].map((sw) => (
                            <button
                              key={sw.id}
                              onClick={() => toggleHighlight(verse.v, sw.id)}
                              className={`w-5 h-5 rounded-full ${sw.cls} border-2 cursor-pointer ${
                                hlColor === sw.id ? 'border-[#1B2A4A] scale-110' : 'border-transparent'
                              }`}
                              aria-label={`Highlight ${sw.id}`}
                            />
                          ))}
                          {hlColor && (
                            <button
                              onClick={() => toggleHighlight(verse.v, '')}
                              className="text-[11px] underline text-[var(--ink-muted)] cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        {/* Tap any word to look up in Easton's Bible Dictionary */}
                        <div>
                          <div className="text-[11px] font-semibold text-[var(--ink-muted)] mb-1.5 flex items-center gap-1">
                            <Search className="w-3 h-3 text-[var(--gold)]" />
                            Tap a word to look up in Bible Dictionary:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {extractDictionaryWords(verse.t).map((w) => (
                              <button
                                key={w}
                                onClick={() => onLookupWord(w)}
                                className="px-2 py-0.5 rounded-md bg-[var(--cream-card)] border border-[var(--border-warm)] hover:border-[#B5892D] hover:text-[#B5892D] transition-colors cursor-pointer"
                              >
                                {w}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Chapter Nav */}
          <div className="mt-8 pt-4 border-t border-[var(--border-warm)] flex items-center justify-between">
            <button
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-warm)] bg-[var(--cream-soft)] hover:border-[#B5892D] text-sm font-semibold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B2A4A] text-white hover:bg-[#2A3F6B] text-sm font-semibold cursor-pointer"
            >
              Next Chapter <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </article>

        {/* Study Notes & Cross-References Column (Modeled on NIV Study Bible photo 14) */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-28">
          <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm overflow-hidden">
            <div className="bg-[#1B2A4A] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#F5D68E]" />
                <h2 className="font-bold text-sm">Study Notes &amp; Historical Context</h2>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15">
                {chapterNotes.length} {chapterNotes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            <div className="p-4 space-y-3.5 max-h-[65vh] overflow-y-auto">
              {chapterNotes.length === 0 ? (
                <div className="text-sm text-[var(--ink-muted)] space-y-2.5 py-2">
                  <p>
                    Tap <strong>Book Intro</strong> above for full background, theme, author, and
                    historical context for <strong>{currentBookMeta?.name}</strong>, or tap any
                    verse to compare <strong>NIV / NKJV</strong> and look up words in the{' '}
                    <strong>Bible Dictionary</strong>.
                  </p>
                  <div className="pt-2 border-t border-[var(--border-warm)]">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-1.5">
                      Featured Chapters with Deep Notes:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['GEN 1', 'EXO 3', 'DEU 8', '1KI 18', '2KI 17', '2KI 19', 'ISA 53', 'MAT 5', 'JHN 1', 'JHN 3', 'ACT 4', 'ACT 8', 'ACT 18', 'ROM 1', 'ROM 8', 'REV 21'].map(
                        (r) => (
                          <button
                            key={r}
                            onClick={() => onJumpToScripture(`${r}:1`)}
                            className="px-2 py-1 rounded-md text-xs font-semibold bg-[var(--cream-soft)] hover:bg-[#B5892D] hover:text-white transition-colors cursor-pointer"
                          >
                            {r}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                chapterNotes.map((note) => {
                  const meta = NOTE_META[note.category];
                  return (
                    <div
                      key={note.ref}
                      className="p-3.5 rounded-xl bg-[var(--cream-soft)]/70 border border-[var(--border-warm)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setSelectedVerse(note.verse);
                            document
                              .getElementById(`verse-${note.verse}`)
                              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="text-xs font-extrabold text-[#1B2A4A] dark:text-[#F5D68E] hover:underline cursor-pointer"
                        >
                          {chapter}:{note.verse} — {note.title}
                        </button>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.color}`}
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink)]">
                        {note.body}
                      </p>

                      {/* Cross-References & People/Map Links */}
                      {(note.crossRefs?.length || note.personIds?.length || note.mapPlaceId) && (
                        <div className="pt-1.5 border-t border-[var(--border-warm)] flex flex-wrap gap-1.5">
                          {note.crossRefs?.map((xref) => (
                            <button
                              key={xref}
                              onClick={() => onJumpToScripture(xref)}
                              className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--cream-card)] border border-[var(--border-warm)] text-[#1B2A4A] dark:text-[#F5D68E] hover:border-[#B5892D] cursor-pointer"
                            >
                              Cf. {xref}
                            </button>
                          ))}
                          {note.personIds?.map((pid) => {
                            const p = PEOPLE_BY_ID.get(pid);
                            if (!p) return null;
                            return (
                              <button
                                key={pid}
                                onClick={() => onSelectPerson(p)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100/80 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 cursor-pointer"
                              >
                                <Users className="w-3 h-3" /> {p.name}
                              </button>
                            );
                          })}
                          {note.mapPlaceId && (
                            <button
                              onClick={() => onJumpToMap(note.mapPlaceId!)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-100/80 dark:bg-teal-900/40 text-teal-900 dark:text-teal-200 cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" /> View on Map
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Saved Bookmarks Quick Card */}
          {bookmarks.length > 0 && (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-2 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" /> Saved Verses
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {bookmarks.map((bm) => (
                  <button
                    key={bm}
                    onClick={() => onJumpToScripture(bm)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--cream-soft)] hover:bg-[#B5892D] hover:text-white transition-colors cursor-pointer"
                  >
                    {bm}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Book & Chapter Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[85vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1B2A4A] text-white px-5 py-3.5 flex items-center justify-between">
              <h2 className="font-bold text-base">
                {pickerBookId
                  ? `Select Chapter — ${books.find((b) => b.id === pickerBookId)?.name}`
                  : 'Select Book of the Bible (66 Books)'}
              </h2>
              <button onClick={() => setPickerOpen(false)} className="p-1 rounded-lg hover:bg-white/15 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!pickerBookId ? (
              <>
                <div className="p-3 border-b border-[var(--border-warm)] bg-[var(--cream-card)]">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                    <input
                      type="text"
                      value={pickerQuery}
                      onChange={(e) => setPickerQuery(e.target.value)}
                      placeholder="Filter book by name (e.g. Gen, Psalms, Matt, Rom)..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
                    />
                  </div>
                </div>
                {!pickerQuery.trim() && (
                  <div className="flex border-b border-[var(--border-warm)] bg-[var(--cream-soft)]">
                    {(['OT', 'NT'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setPickerTestament(t)}
                        className={`flex-1 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                          pickerTestament === t
                            ? 'bg-[var(--cream-card)] text-[#1B2A4A] dark:text-[#F5D68E] border-b-2 border-[#B5892D]'
                            : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {t === 'OT' ? 'Old Testament (39)' : 'New Testament (27)'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(pickerQuery.trim()
                    ? books
                        .map((b) => ({ b, sc: fuzzyScore(pickerQuery, b.name, b.id) }))
                        .filter((x) => x.sc > 0)
                        .sort((a, b) => b.sc - a.sc)
                        .map((x) => x.b)
                    : books.filter((b) => b.testament === pickerTestament)
                  ).map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setPickerBookId(b.id)}
                        className={`text-left px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                          b.id === bookId
                            ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                            : 'bg-[var(--cream-soft)]/50 border-[var(--border-warm)] hover:border-[#B5892D]'
                        }`}
                      >
                        <div className="font-semibold truncate">{b.name}</div>
                        <div className="text-[11px] opacity-70">{b.chapters} ch.</div>
                      </button>
                    ))}
                </div>
              </>
            ) : (
              <div className="p-4 overflow-y-auto space-y-3">
                <button
                  onClick={() => setPickerBookId(null)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--gold)] hover:underline cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back to Books
                </button>
                <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                  {Array.from(
                    { length: books.find((b) => b.id === pickerBookId)?.chapters || 1 },
                    (_, i) => i + 1
                  ).map((ch) => (
                    <button
                      key={ch}
                      onClick={() => {
                        onNavigate(pickerBookId, ch);
                        setPickerOpen(false);
                      }}
                      className={`py-2.5 rounded-xl font-bold text-sm border cursor-pointer transition-colors ${
                        pickerBookId === bookId && ch === chapter
                          ? 'bg-[#B5892D] text-white border-[#B5892D]'
                          : 'bg-[var(--cream-soft)] border-[var(--border-warm)] hover:bg-[#1B2A4A] hover:text-white'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Jump & Forgiving Bible Phrase Search Modal */}
      <BibleSearchModal
        open={searchOpen}
        books={books}
        currentBookId={bookId}
        onClose={() => setSearchOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
