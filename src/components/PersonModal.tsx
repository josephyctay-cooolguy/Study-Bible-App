import React from 'react';
import { X, Calendar, BookOpen, Clock, Crown, MapPin } from 'lucide-react';
import type { BiblePerson } from '../types';

interface PersonModalProps {
  person: BiblePerson | null;
  onClose: () => void;
  onJumpToScripture: (ref: string) => void;
  onJumpToTimeline: (timelineId?: string, year?: number) => void;
}

export const PersonModal: React.FC<PersonModalProps> = ({
  person,
  onClose,
  onJumpToScripture,
  onJumpToTimeline,
}) => {
  if (!person) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 bg-[#1B2A4A] text-white px-5 py-4 rounded-t-2xl">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#B5892D]/30 text-[#F5D68E]">
                {person.category}
              </span>
              <span className="text-xs text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {person.dateLabel}
              </span>
            </div>
            <h2 className="text-xl font-bold font-serif-bible tracking-tight">{person.name}</h2>
            <p className="text-sm text-slate-200">{person.role}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close person details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--cream-soft)] text-[var(--ink)] border border-[var(--border-warm)]">
              <Clock className="w-3.5 h-3.5 text-[var(--gold)]" />
              Era: <strong>{person.era}</strong>
            </span>
            {person.kingdom && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--cream-soft)] text-[var(--ink)] border border-[var(--border-warm)]">
                <Crown className="w-3.5 h-3.5 text-[var(--gold)]" />
                {person.kingdom}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-1">
              Who Was {person.name}?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--ink)]">{person.summary}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Historical &amp; Archaeological Context
            </h3>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
              {person.historicalContext}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] mb-2">
              Key Scripture Passages
            </h3>
            <div className="flex flex-wrap gap-2">
              {person.keyRefs.map((ref) => (
                <button
                  key={ref}
                  onClick={() => {
                    onClose();
                    onJumpToScripture(ref);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1B2A4A]/10 dark:bg-[#D4A843]/15 text-[#1B2A4A] dark:text-[#F5D68E] hover:bg-[#1B2A4A] hover:text-white transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {ref}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-warm)] flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => {
                onClose();
                onJumpToTimeline(person.timelineId, person.startYear);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5892D] hover:bg-[#9C7423] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Clock className="w-4 h-4" />
              View {person.name} on Master Timeline
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-warm)] text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--cream-soft)] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
