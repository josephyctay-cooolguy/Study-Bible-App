import React, { useMemo, useState } from 'react';
import { Landmark, ScrollText, BookOpen, Search } from 'lucide-react';
import { ARCHAEOLOGY_ITEMS } from '../data/archaeology';
import { fuzzyScore } from '../utils/fuzzySearch';

interface ArchaeologyViewProps {
  onJumpToScripture: (ref: string) => void;
}

export const ArchaeologyView: React.FC<ArchaeologyViewProps> = ({ onJumpToScripture }) => {
  const [filter, setFilter] = useState<'all' | 'artifact' | 'ancient-text'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim();
    const base = ARCHAEOLOGY_ITEMS.filter(
      (item) => filter === 'all' || item.type === filter
    );
    if (!q) return base;
    return base
      .map((item) => ({
        item,
        score: fuzzyScore(
          q,
          item.title,
          `${item.originOrLocation} ${item.date} ${item.description} ${item.significance} ${item.relatingScripture.join(' ')}`
        ),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  }, [filter, query]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Historical &amp; Archaeological Evidence
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
            Major Archaeological Finds &amp; Ancient Near Eastern Texts
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
            Artifacts, inscriptions, and ancient documents that illuminate the historical world of
            the Old and New Testaments.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-1.5">
            {[
              { id: 'all', label: `All (${ARCHAEOLOGY_ITEMS.length})` },
              { id: 'artifact', label: 'Archaeological Finds' },
              { id: 'ancient-text', label: 'Ancient OT Texts' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as 'all' | 'artifact' | 'ancient-text')}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                    : 'bg-[var(--cream-soft)] text-[var(--ink)] border-[var(--border-warm)] hover:border-[#B5892D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Cyrus Cylinder, Gallio, Mesha Stele, Dead Sea Scrolls..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-sm focus:outline-none focus:border-[#B5892D]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm overflow-hidden flex flex-col"
          >
            {item.photoUrl && (
              <div className="relative h-48 bg-[var(--cream-soft)] overflow-hidden">
                <img
                  src={item.photoUrl}
                  alt={item.photoCaption || item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {item.photoCaption && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 to-transparent px-3 py-2 text-[11px] text-white/95">
                    {item.photoCaption}
                  </div>
                )}
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1B2A4A]/10 dark:bg-[#D4A843]/20 text-[#1B2A4A] dark:text-[#F5D68E]">
                    {item.type === 'artifact' ? (
                      <Landmark className="w-3 h-3" />
                    ) : (
                      <ScrollText className="w-3 h-3" />
                    )}
                    {item.type === 'artifact' ? 'Artifact / Site' : 'Ancient Text'} • {item.testament}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--gold)]">{item.date}</span>
                </div>

                <h2 className="text-lg font-bold font-serif-bible leading-snug">{item.title}</h2>
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  {item.originOrLocation}
                </div>

                <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
                  {item.description}
                </p>

                <div className="p-2.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-xs text-[var(--ink-muted)] leading-relaxed">
                  <strong className="text-[var(--gold)]">Biblical Significance: </strong>
                  {item.significance}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-warm)] flex flex-wrap gap-1.5">
                {item.relatingScripture.map((ref) => (
                  <button
                    key={ref}
                    onClick={() => onJumpToScripture(ref)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#1B2A4A] text-white hover:bg-[#2A3F6B] cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" /> {ref}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
