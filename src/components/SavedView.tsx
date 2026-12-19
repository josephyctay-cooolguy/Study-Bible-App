import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Highlighter,
  NotebookPen,
  BookOpen,
  Trash2,
  Download,
} from 'lucide-react';

export interface PersonalNote {
  key: string; // e.g. "ACT.4.12"
  ref: string; // e.g. "ACT 4:12"
  note: string;
  updatedAt: string;
}

interface SavedViewProps {
  onJumpToScripture: (ref: string) => void;
}

export const SavedView: React.FC<SavedViewProps> = ({ onJumpToScripture }) => {
  const [subTab, setSubTab] = useState<'bookmarks' | 'highlights' | 'notes'>('bookmarks');

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, PersonalNote>>({});

  useEffect(() => {
    try {
      setBookmarks(JSON.parse(localStorage.getItem('sb_bookmarks') || '[]'));
      setHighlights(JSON.parse(localStorage.getItem('sb_highlights') || '{}'));
      setNotes(JSON.parse(localStorage.getItem('sb_personal_notes') || '{}'));
    } catch {
      // ignore parse errors
    }
  }, []);

  const removeBookmark = (ref: string) => {
    const next = bookmarks.filter((b) => b !== ref);
    setBookmarks(next);
    localStorage.setItem('sb_bookmarks', JSON.stringify(next));
  };

  const removeHighlight = (key: string) => {
    const next = { ...highlights };
    delete next[key];
    setHighlights(next);
    localStorage.setItem('sb_highlights', JSON.stringify(next));
  };

  const removeNote = (key: string) => {
    const next = { ...notes };
    delete next[key];
    setNotes(next);
    localStorage.setItem('sb_personal_notes', JSON.stringify(next));
  };

  const formatKeyToRef = (key: string) => {
    const [b, c, v] = key.split('.');
    return `${b} ${c}:${v}`;
  };

  const exportNotes = () => {
    const list = Object.values(notes).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const lines = [
      'STUDY BIBLE — MY PERSONAL NOTES & BOOKMARKS',
      `Exported: ${new Date().toLocaleDateString()}`,
      '',
      '=== PERSONAL STUDY NOTES ===',
      ...list.map((n) => `\n[${n.ref}] (${new Date(n.updatedAt).toLocaleDateString()})\n${n.note}`),
      '',
      '=== BOOKMARKED VERSES ===',
      ...bookmarks.map((b) => `- ${b}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'study-bible-my-notes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const highlightEntries = Object.entries(highlights);
  const noteEntries = Object.values(notes).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
              Personal Study Library (Saved on Device)
            </span>
            <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
              Saved Verses, Highlights &amp; My Notes
            </h1>
          </div>

          {(noteEntries.length > 0 || bookmarks.length > 0) && (
            <button
              onClick={exportNotes}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] hover:border-[#B5892D] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#B5892D]" />
              Export Backup (.txt)
            </button>
          )}
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {[
            { id: 'bookmarks', label: `Bookmarks (${bookmarks.length})`, icon: <Bookmark className="w-3.5 h-3.5" /> },
            { id: 'highlights', label: `Highlights (${highlightEntries.length})`, icon: <Highlighter className="w-3.5 h-3.5" /> },
            { id: 'notes', label: `My Notes (${noteEntries.length})`, icon: <NotebookPen className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as 'bookmarks' | 'highlights' | 'notes')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                  : 'bg-[var(--cream-soft)] text-[var(--ink)] border-[var(--border-warm)] hover:border-[#B5892D]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookmarks List */}
      {subTab === 'bookmarks' && (
        <div className="space-y-2.5">
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-8 text-center text-sm text-[var(--ink-muted)]">
              No bookmarked verses yet. Tap any verse while reading and press <strong>Save</strong>{' '}
              to bookmark it here.
            </div>
          ) : (
            bookmarks.map((ref) => (
              <div
                key={ref}
                className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 flex items-center justify-between gap-3 shadow-sm"
              >
                <button
                  onClick={() => onJumpToScripture(ref)}
                  className="flex items-center gap-2.5 text-left font-bold text-sm sm:text-base font-serif-bible text-[#1B2A4A] dark:text-[#F5D68E] hover:underline cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-[#B5892D] fill-[#B5892D] shrink-0" />
                  {ref}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onJumpToScripture(ref)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B2A4A] text-white text-xs font-semibold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Open
                  </button>
                  <button
                    onClick={() => removeBookmark(ref)}
                    className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Highlights List */}
      {subTab === 'highlights' && (
        <div className="space-y-2.5">
          {highlightEntries.length === 0 ? (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-8 text-center text-sm text-[var(--ink-muted)]">
              No highlighted verses yet. Tap any verse in the Bible Reader and pick Gold, Sage, or
              Sky highlight.
            </div>
          ) : (
            highlightEntries.map(([key, color]) => {
              const ref = formatKeyToRef(key);
              const badgeCls =
                color === 'gold'
                  ? 'bg-amber-300'
                  : color === 'sage'
                  ? 'bg-emerald-300'
                  : 'bg-sky-300';
              return (
                <div
                  key={key}
                  className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 flex items-center justify-between gap-3 shadow-sm"
                >
                  <button
                    onClick={() => onJumpToScripture(ref)}
                    className="flex items-center gap-2.5 font-bold text-sm sm:text-base font-serif-bible text-[var(--ink)] hover:underline cursor-pointer"
                  >
                    <span className={`w-3.5 h-3.5 rounded-full ${badgeCls} border border-black/15`} />
                    {ref}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onJumpToScripture(ref)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B2A4A] text-white text-xs font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Open
                    </button>
                    <button
                      onClick={() => removeHighlight(key)}
                      className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Clear highlight"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Personal Study Notes List */}
      {subTab === 'notes' && (
        <div className="space-y-3">
          {noteEntries.length === 0 ? (
            <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-8 text-center text-sm text-[var(--ink-muted)]">
              No personal notes yet. Tap any verse while reading and press{' '}
              <strong>My Note</strong> to jot down reflections or sermon insights.
            </div>
          ) : (
            noteEntries.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => onJumpToScripture(item.ref)}
                    className="font-bold text-sm sm:text-base font-serif-bible text-[#1B2A4A] dark:text-[#F5D68E] hover:underline cursor-pointer"
                  >
                    {item.ref}
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => removeNote(item.key)}
                      className="p-1 rounded-lg text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--ink)] whitespace-pre-line leading-relaxed">
                  {item.note}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
