import React, { useMemo, useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { HARMONY_OF_THE_GOSPELS } from '../data/harmony';
import { fuzzyScore } from '../utils/fuzzySearch';

interface HarmonyViewProps {
  onJumpToScripture: (ref: string) => void;
  onJumpToMap: (placeId: string) => void;
}

export const HarmonyView: React.FC<HarmonyViewProps> = ({
  onJumpToScripture,
  onJumpToMap,
}) => {
  const [query, setQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('ALL');

  const sections = useMemo(
    () => Array.from(new Set(HARMONY_OF_THE_GOSPELS.map((h) => h.section))),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim();
    const base = HARMONY_OF_THE_GOSPELS.filter(
      (h) => activeSection === 'ALL' || h.section === activeSection
    );
    if (!q) return base;
    return base
      .map((h) => ({
        item: h,
        score: fuzzyScore(q, h.event, `${h.location} ${h.date} ${h.section}`),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  }, [query, activeSection]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Parallel Gospel Study Chart
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
            A Harmony of the Gospels (Matthew • Mark • Luke • John)
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
            Tap any Gospel reference cell to open that exact passage in the Bible Reader.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search miracles, parables, Passion Week, Bethany..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
            />
          </div>
          <select
            value={activeSection}
            onChange={(e) => setActiveSection(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-xs font-semibold focus:outline-none focus:border-[#B5892D]"
          >
            <option value="ALL">All Periods ({HARMONY_OF_THE_GOSPELS.length} events)</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Color-Coded NIV-Style Harmony Table */}
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="text-xs font-bold uppercase text-white">
              <th className="py-3 px-3 bg-[#7D7C25] w-24">Date</th>
              <th className="py-3 px-3 bg-[#8C8B2A]">Event</th>
              <th className="py-3 px-3 bg-[#7D7C25] w-36">Location</th>
              <th className="py-3 px-2.5 bg-[#1E4E8C] text-center w-24">Matthew</th>
              <th className="py-3 px-2.5 bg-[#8E2424] text-center w-24">Mark</th>
              <th className="py-3 px-2.5 bg-[#5E3A5E] text-center w-24">Luke</th>
              <th className="py-3 px-2.5 bg-[#B26A1E] text-center w-24">John</th>
            </tr>
          </thead>
          <tbody className="text-xs sm:text-sm divide-y divide-[var(--border-warm)]">
            {filtered.map((item, idx) => {
              const showSectionHeader =
                idx === 0 || filtered[idx - 1].section !== item.section;
              return (
                <React.Fragment key={item.id}>
                  {showSectionHeader && (
                    <tr className="bg-[#9CA035]/20 dark:bg-[#B5892D]/20">
                      <td
                        colSpan={7}
                        className="py-2 px-3 text-xs font-extrabold uppercase tracking-wider text-[#5A5915] dark:text-[#F5D68E]"
                      >
                        {item.section}
                      </td>
                    </tr>
                  )}
                  <tr className="hover:bg-[var(--cream-soft)]/60 transition-colors">
                    <td className="py-2.5 px-3 text-xs font-semibold text-[var(--ink-muted)] whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[var(--ink)]">{item.event}</td>
                    <td className="py-2.5 px-3 text-xs text-[var(--ink-muted)]">
                      {item.mapPlaceId ? (
                        <button
                          onClick={() => onJumpToMap(item.mapPlaceId!)}
                          className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          {item.location}
                        </button>
                      ) : (
                        item.location
                      )}
                    </td>
                    {[
                      { ref: item.matthew, book: 'MAT', bg: 'bg-blue-50/70 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200' },
                      { ref: item.mark, book: 'MRK', bg: 'bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-200' },
                      { ref: item.luke, book: 'LUK', bg: 'bg-purple-50/70 dark:bg-purple-950/30 text-purple-900 dark:text-purple-200' },
                      { ref: item.john, book: 'JHN', bg: 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200' },
                    ].map((col) => (
                      <td key={col.book} className={`py-2 px-2 text-center ${col.bg}`}>
                        {col.ref ? (
                          <button
                            onClick={() => onJumpToScripture(`${col.book} ${col.ref}`)}
                            className="font-semibold text-xs hover:underline cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/60 dark:hover:bg-black/20"
                          >
                            {col.ref}
                          </button>
                        ) : (
                          <span className="opacity-20">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
