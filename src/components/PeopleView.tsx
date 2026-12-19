import React, { useMemo, useState } from 'react';
import { Search, Clock, Calendar } from 'lucide-react';
import { BIBLE_PEOPLE } from '../data/people';
import type { BiblePerson, PersonCategory } from '../types';
import { fuzzyScore } from '../utils/fuzzySearch';

interface PeopleViewProps {
  onSelectPerson: (person: BiblePerson) => void;
  onJumpToTimeline: (timelineId?: string, year?: number) => void;
}

const CATEGORIES: ('ALL' | PersonCategory)[] = [
  'ALL',
  'Patriarch',
  'Leader & Judge',
  'King of United Israel',
  'King of Israel (North)',
  'King of Judah (South)',
  'Prophet of Israel',
  'Prophet of Judah',
  'Exile & Restoration',
  'Foreign Ruler',
  'Jesus & Family',
  'Apostle & Disciple',
  'Early Church & NT',
];

export const PeopleView: React.FC<PeopleViewProps> = ({
  onSelectPerson,
  onJumpToTimeline,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'ALL' | PersonCategory>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim();
    const base = BIBLE_PEOPLE.filter((p) => category === 'ALL' || p.category === category);
    if (!q) return base;
    return base
      .map((p) => ({
        person: p,
        score: fuzzyScore(
          q,
          `${p.name} ${(p.aliases || []).join(' ')}`,
          `${p.role} ${p.era} ${p.kingdom || ''} ${p.summary} ${p.historicalContext}`
        ),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.person);
  }, [query, category]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Biblical Biography &amp; Context
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
            People of the Bible ({BIBLE_PEOPLE.length} Profiles)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
            Tap any person to read who they were, their historical background, key verses, and jump
            straight to their place on the Chronological Timeline.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, role, king, prophet, apostle, or era..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                category === c
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                  : 'bg-[var(--cream-soft)] text-[var(--ink)] border-[var(--border-warm)] hover:border-[#B5892D]'
              }`}
            >
              {c === 'ALL' ? 'All People' : c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((person) => (
          <div
            key={person.id}
            onClick={() => onSelectPerson(person)}
            className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] hover:border-[#B5892D] p-4 shadow-sm transition-all cursor-pointer flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#B5892D]/15 text-[#8A6518] dark:text-[#F5D68E]">
                  {person.category}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {person.dateLabel}
                </span>
              </div>
              <h2 className="text-lg font-bold font-serif-bible text-[var(--ink)]">
                {person.name}
              </h2>
              <div className="text-xs font-semibold text-[#1B2A4A] dark:text-[#93B4E8]">
                {person.role}
              </div>
              <p className="text-xs text-[var(--ink-muted)] line-clamp-3 leading-relaxed">
                {person.summary}
              </p>
            </div>

            <div className="pt-2 border-t border-[var(--border-warm)] flex items-center justify-between text-xs">
              <span className="text-[var(--ink-muted)] font-medium">{person.era}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpToTimeline(person.timelineId, person.startYear);
                }}
                className="inline-flex items-center gap-1 font-bold text-[#B5892D] hover:underline cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" /> Timeline →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
