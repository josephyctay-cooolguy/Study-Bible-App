import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  Map as MapIcon,
  Users,
  Table2,
  Landmark,
  BookA,
  Moon,
  Sun,
} from 'lucide-react';
import type { BibleBookMeta, BiblePerson, TabId } from './types';
import { parseScriptureRef } from './data/referenceParser';
import { BibleReader } from './components/BibleReader';
import { TimelineView } from './components/TimelineView';
import { MapsView } from './components/MapsView';
import { PeopleView } from './components/PeopleView';
import { HarmonyView } from './components/HarmonyView';
import { ArchaeologyView } from './components/ArchaeologyView';
import { DictionaryView } from './components/DictionaryView';
import { PersonModal } from './components/PersonModal';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'bible', label: 'Read Bible', shortLabel: 'Bible', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'timeline', label: 'Timeline', shortLabel: 'Timeline', icon: <Clock className="w-4 h-4" /> },
  { id: 'maps', label: 'Maps', shortLabel: 'Maps', icon: <MapIcon className="w-4 h-4" /> },
  { id: 'people', label: 'People', shortLabel: 'People', icon: <Users className="w-4 h-4" /> },
  { id: 'harmony', label: 'Gospels', shortLabel: 'Harmony', icon: <Table2 className="w-4 h-4" /> },
  { id: 'archaeology', label: 'Artifacts', shortLabel: 'History', icon: <Landmark className="w-4 h-4" /> },
  { id: 'dictionary', label: 'Dictionary', shortLabel: 'Dict', icon: <BookA className="w-4 h-4" /> },
];

export default function App() {
  const [books, setBooks] = useState<BibleBookMeta[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('bible');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('sb_dark') === '1';
  });

  // Bible Reader state (default to Acts 4 so user sees NIV-style notes + clickable People right away!)
  const [bookId, setBookId] = useState<string>(() => localStorage.getItem('sb_book') || 'ACT');
  const [chapter, setChapter] = useState<number>(() => {
    const saved = localStorage.getItem('sb_chapter');
    return saved ? parseInt(saved, 10) : 4;
  });
  const [highlightVerse, setHighlightVerse] = useState<number | undefined>(undefined);

  // Cross-tab deep-link state
  const [selectedPerson, setSelectedPerson] = useState<BiblePerson | null>(null);
  const [timelineFocus, setTimelineFocus] = useState<{ id?: string; year?: number }>({});
  const [mapFocusPlaceId, setMapFocusPlaceId] = useState<string | undefined>(undefined);
  const [dictQuery, setDictQuery] = useState<string | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('sb_dark', darkMode ? '1' : '0');
  }, [darkMode]);

  useEffect(() => {
    fetch('./data/bible/books.json')
      .then((r) => r.json())
      .then((data: BibleBookMeta[]) => setBooks(data))
      .catch((err) => console.error('Failed to load books index', err));
  }, []);

  const handleNavigateBible = (nextBookId: string, nextChapter: number, verse?: number) => {
    setBookId(nextBookId);
    setChapter(nextChapter);
    setHighlightVerse(verse);
    localStorage.setItem('sb_book', nextBookId);
    localStorage.setItem('sb_chapter', String(nextChapter));
    setActiveTab('bible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToScripture = (ref: string) => {
    const parsed = parseScriptureRef(ref);
    if (parsed) {
      handleNavigateBible(parsed.bookId, parsed.chapter, parsed.verse);
    }
  };

  const handleJumpToTimeline = (timelineId?: string, year?: number) => {
    setTimelineFocus({ id: timelineId, year });
    setActiveTab('timeline');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToMap = (placeId: string) => {
    setMapFocusPlaceId(placeId);
    setActiveTab('maps');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLookupWord = (word: string) => {
    setDictQuery(word);
    setActiveTab('dictionary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--cream-bg)] text-[var(--ink)] transition-colors">
      {/* Top App Header */}
      <header className="sticky top-0 z-30 h-14 bg-[#1B2A4A] text-white shadow-md border-b border-[#B5892D]/30">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveTab('bible')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#B5892D] flex items-center justify-center shadow-sm">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-serif-bible font-bold text-base sm:text-lg tracking-tight">
                Study Bible
              </div>
              <div className="text-[10px] uppercase tracking-widest text-[#F5D68E] font-semibold">
                BSB • Chronology • Maps
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B5892D] text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to Warm Cream Paper' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#F5D68E]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Active View */}
      <main className="pt-2">
        {activeTab === 'bible' && books.length > 0 && (
          <BibleReader
            books={books}
            bookId={bookId}
            chapter={chapter}
            highlightVerse={highlightVerse}
            onNavigate={handleNavigateBible}
            onSelectPerson={setSelectedPerson}
            onLookupWord={handleLookupWord}
            onJumpToScripture={handleJumpToScripture}
            onJumpToMap={handleJumpToMap}
            onJumpToTimeline={handleJumpToTimeline}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            focusTimelineId={timelineFocus.id}
            focusYear={timelineFocus.year}
            onSelectPerson={setSelectedPerson}
            onJumpToScripture={handleJumpToScripture}
          />
        )}

        {activeTab === 'maps' && (
          <MapsView
            focusPlaceId={mapFocusPlaceId}
            onJumpToScripture={handleJumpToScripture}
          />
        )}

        {activeTab === 'people' && (
          <PeopleView
            onSelectPerson={setSelectedPerson}
            onJumpToTimeline={handleJumpToTimeline}
          />
        )}

        {activeTab === 'harmony' && (
          <HarmonyView
            onJumpToScripture={handleJumpToScripture}
            onJumpToMap={handleJumpToMap}
          />
        )}

        {activeTab === 'archaeology' && (
          <ArchaeologyView onJumpToScripture={handleJumpToScripture} />
        )}

        {activeTab === 'dictionary' && (
          <DictionaryView
            initialQuery={dictQuery}
            onClearInitialQuery={() => setDictQuery(undefined)}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (Installable PWA Feel) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1B2A4A] text-white border-t border-[#B5892D]/30 px-1 py-1.5 flex items-center justify-around shadow-2xl">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 rounded-lg min-w-[44px] transition-colors cursor-pointer ${
                active ? 'text-[#F5D68E] bg-white/10' : 'text-slate-300'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Clickable Bible Person Profile Modal */}
      <PersonModal
        person={selectedPerson}
        onClose={() => setSelectedPerson(null)}
        onJumpToScripture={handleJumpToScripture}
        onJumpToTimeline={handleJumpToTimeline}
      />
    </div>
  );
}
