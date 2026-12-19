import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  BookOpen,
  Users,
  Crosshair,
  Layers,
} from 'lucide-react';
import { TIMELINE_ENTRIES, TIMELINE_TRACKS } from '../data/timeline';
import { PEOPLE_BY_ID } from '../data/people';
import { formatYear } from '../data/referenceParser';
import type { BiblePerson, TimelineEntry } from '../types';

interface TimelineViewProps {
  focusTimelineId?: string;
  focusYear?: number;
  onSelectPerson: (person: BiblePerson) => void;
  onJumpToScripture: (ref: string) => void;
}

const MIN_YEAR = -2200;
const MAX_YEAR = 105;

const ERA_PRESETS = [
  { label: 'Patriarchs', year: -2050, zoom: 1.6 },
  { label: 'Exodus & Judges', year: -1400, zoom: 1.8 },
  { label: 'United Kingdom', year: -1000, zoom: 3.5 },
  { label: 'Divided Kingdom (Kings & Prophets)', year: -740, zoom: 4.2 },
  { label: 'Exile & Restoration', year: -540, zoom: 3.5 },
  { label: 'Jesus & Apostles (NT)', year: 30, zoom: 4.5 },
];

export const TimelineView: React.FC<TimelineViewProps> = ({
  focusTimelineId,
  focusYear,
  onSelectPerson,
  onJumpToScripture,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pxPerYear, setPxPerYear] = useState<number>(3.8);
  const [inspectYear, setInspectYear] = useState<number>(focusYear ?? -722);
  const [selectedEntry, setSelectedEntry] = useState<TimelineEntry | null>(null);
  const [showWorldHistory, setShowWorldHistory] = useState<boolean>(true);

  const totalWidth = Math.round((MAX_YEAR - MIN_YEAR) * pxPerYear);
  const yearToX = (y: number) => (y - MIN_YEAR) * pxPerYear;

  const visibleTracks = useMemo(
    () =>
      showWorldHistory
        ? TIMELINE_TRACKS
        : TIMELINE_TRACKS.filter((t) => t.group === 'Biblical History'),
    [showWorldHistory]
  );

  // Scroll to target year or entry
  const scrollToYear = (year: number, customZoom?: number) => {
    const z = customZoom ?? pxPerYear;
    if (customZoom) setPxPerYear(customZoom);
    setInspectYear(year);
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        const targetX = (year - MIN_YEAR) * z - scrollRef.current.clientWidth / 2;
        scrollRef.current.scrollTo({ left: Math.max(0, targetX), behavior: 'smooth' });
      }
    });
  };

  useEffect(() => {
    if (focusTimelineId) {
      const found = TIMELINE_ENTRIES.find((e) => e.id === focusTimelineId);
      if (found) {
        setSelectedEntry(found);
        const mid = Math.round((found.startYear + found.endYear) / 2);
        scrollToYear(mid, found.startYear > -100 ? 4.5 : 3.8);
        return;
      }
    }
    if (focusYear !== undefined) {
      scrollToYear(focusYear, focusYear > -100 ? 4.5 : 3.8);
    } else {
      // Default to Divided Kingdom so user immediately sees Kings + Prophets + Empires overlap!
      scrollToYear(-740, 4.0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTimelineId, focusYear]);

  // Compute all overlapping items at `inspectYear`
  const overlappingAtYear = useMemo(() => {
    return TIMELINE_ENTRIES.filter(
      (e) => e.startYear <= inspectYear && e.endYear >= inspectYear
    );
  }, [inspectYear]);

  // Generate ruler ticks every 50 or 100 years depending on zoom
  const tickStep = pxPerYear >= 3.5 ? 25 : pxPerYear >= 1.8 ? 50 : 100;
  const ticks = useMemo(() => {
    const arr: number[] = [];
    const start = Math.ceil(MIN_YEAR / tickStep) * tickStep;
    for (let y = start; y <= MAX_YEAR; y += tickStep) {
      arr.push(y);
    }
    return arr;
  }, [tickStep]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pb-24 space-y-4">
      {/* Header & Era Quick-Jump Bar */}
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
              Synchronized Biblical &amp; World Chronology
            </span>
            <h1 className="text-xl sm:text-2xl font-bold font-serif-bible">
              Kings, Prophets, Jesus &amp; World Empires Side-by-Side
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
              Scroll horizontally or tap any era/bar to see exactly which kings, prophets, and world
              empires overlapped in history.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowWorldHistory((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                showWorldHistory
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                  : 'bg-[var(--cream-soft)] text-[var(--ink)] border-[var(--border-warm)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              World Empires
            </button>
            <button
              onClick={() => setPxPerYear((z) => Math.max(0.8, +(z - 0.7).toFixed(1)))}
              className="p-2 rounded-lg border border-[var(--border-warm)] bg-[var(--cream-soft)] hover:border-[#B5892D] cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPxPerYear((z) => Math.min(7, +(z + 0.7).toFixed(1)))}
              className="p-2 rounded-lg border border-[var(--border-warm)] bg-[var(--cream-soft)] hover:border-[#B5892D] cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Era Jump Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {ERA_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => scrollToYear(p.year, p.zoom)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--cream-soft)] border border-[var(--border-warm)] hover:bg-[#B5892D] hover:text-white hover:border-[#B5892D] transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Synchronized Horizontal Swimlane Timeline */}
      <div className="rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] shadow-sm overflow-hidden flex">
        {/* Sticky Left Track Labels */}
        <div className="w-28 sm:w-44 shrink-0 border-r border-[var(--border-warm)] bg-[var(--cream-soft)] z-10">
          <div className="h-9 px-2.5 flex items-center text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] border-b border-[var(--border-warm)]">
            Timeline Tracks
          </div>
          {visibleTracks.map((track) => (
            <div
              key={track.id}
              className="h-12 px-2.5 flex items-center border-b border-[var(--border-warm)]/70"
            >
              <span
                className="w-2 h-6 rounded-full mr-2 shrink-0"
                style={{ backgroundColor: track.accent }}
              />
              <span className="text-[11px] sm:text-xs font-semibold leading-tight text-[var(--ink)] line-clamp-2">
                <span className="sm:hidden">{track.shortLabel}</span>
                <span className="hidden sm:inline">{track.label}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Horizontally Scrollable Time Canvas */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-x-auto relative select-none"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left + e.currentTarget.scrollLeft;
            const yr = Math.round(MIN_YEAR + clickX / pxPerYear);
            if (yr >= MIN_YEAR && yr <= MAX_YEAR) setInspectYear(yr);
          }}
        >
          <div style={{ width: `${totalWidth}px` }} className="relative">
            {/* Vertical Inspect Line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#B5892D] z-20 pointer-events-none"
              style={{ left: `${yearToX(inspectYear)}px` }}
            >
              <div className="sticky top-0 -translate-x-1/2 bg-[#B5892D] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-b shadow whitespace-nowrap w-fit">
                {formatYear(inspectYear)}
              </div>
            </div>

            {/* Year Ruler Header */}
            <div className="h-9 border-b border-[var(--border-warm)] relative bg-[var(--cream-soft)]/50">
              {ticks.map((y) => (
                <div
                  key={y}
                  className="absolute top-0 bottom-0 border-l border-[var(--border-warm)] pl-1 flex items-center text-[10px] font-semibold text-[var(--ink-muted)]"
                  style={{ left: `${yearToX(y)}px` }}
                >
                  {formatYear(y)}
                </div>
              ))}
            </div>

            {/* Swimlanes */}
            {visibleTracks.map((track) => {
              const items = TIMELINE_ENTRIES.filter((e) => e.track === track.id);
              return (
                <div
                  key={track.id}
                  className="h-12 relative border-b border-[var(--border-warm)]/70"
                >
                  {/* Subtle gridlines */}
                  {ticks.map((y) => (
                    <div
                      key={y}
                      className="absolute top-0 bottom-0 border-l border-[var(--border-warm)]/30 pointer-events-none"
                      style={{ left: `${yearToX(y)}px` }}
                    />
                  ))}

                  {items.map((item) => {
                    const left = yearToX(item.startYear);
                    const rawW = (item.endYear - item.startYear) * pxPerYear;
                    const width = Math.max(rawW, 56);
                    const isSelected = selectedEntry?.id === item.id;
                    const isOverlapping =
                      item.startYear <= inspectYear && item.endYear >= inspectYear;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEntry(item);
                          setInspectYear(Math.round((item.startYear + item.endYear) / 2));
                        }}
                        style={{
                          left: `${left}px`,
                          width: `${width}px`,
                          backgroundColor: item.color,
                        }}
                        className={`absolute top-1.5 h-9 rounded-lg px-2 text-left text-white shadow-sm overflow-hidden transition-transform cursor-pointer flex flex-col justify-center ${
                          isSelected
                            ? 'ring-2 ring-offset-1 ring-[#F5D68E] scale-[1.03] z-20'
                            : isOverlapping
                            ? 'opacity-100 z-10'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        title={`${item.label} (${formatYear(item.startYear)} – ${formatYear(item.endYear)})`}
                      >
                        <div className="text-[11px] font-bold leading-tight truncate">
                          {item.label}
                        </div>
                        {width > 72 && item.sublabel && (
                          <div className="text-[9px] opacity-85 truncate">{item.sublabel}</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Overlap Inspector + Selected Event Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Selected Item Detail */}
        <div className="lg:col-span-5 rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              Selected Timeline Item
            </h2>
            {selectedEntry && (
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                {formatYear(selectedEntry.startYear)} – {formatYear(selectedEntry.endYear)}
              </span>
            )}
          </div>

          {selectedEntry ? (
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-bold font-serif-bible">{selectedEntry.label}</h3>
                <p className="text-sm text-[var(--ink-muted)] mt-1 leading-relaxed">
                  {selectedEntry.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedEntry.personId && PEOPLE_BY_ID.get(selectedEntry.personId) && (
                  <button
                    onClick={() => onSelectPerson(PEOPLE_BY_ID.get(selectedEntry.personId!)!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B5892D] text-white text-xs font-semibold hover:bg-[#9C7423] cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" /> Open Person Profile
                  </button>
                )}
                {selectedEntry.scriptureRef && (
                  <button
                    onClick={() => onJumpToScripture(selectedEntry.scriptureRef!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B2A4A] text-white text-xs font-semibold hover:bg-[#2A3F6B] cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Read {selectedEntry.scriptureRef}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">
              Tap any king, prophet, empire, or archaeological bar on the timeline above to inspect
              details and jump to Scripture or People profiles.
            </p>
          )}
        </div>

        {/* Who & What Overlapped at Inspect Year */}
        <div className="lg:col-span-7 rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gold)] flex items-center gap-1.5">
              <Crosshair className="w-4 h-4" />
              Overlapping in {formatYear(inspectYear)} ({overlappingAtYear.length} active)
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--ink-muted)]">Scrub Year:</span>
              <input
                type="range"
                min={-2166}
                max={98}
                value={inspectYear}
                onChange={(e) => setInspectYear(parseInt(e.target.value, 10))}
                className="w-32 sm:w-44 accent-[#B5892D] cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {overlappingAtYear.map((item) => {
              const trackMeta = TIMELINE_TRACKS.find((t) => t.id === item.track);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedEntry(item)}
                  className="text-left p-2.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] hover:border-[#B5892D] transition-colors flex items-start gap-2.5 cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-[var(--ink-muted)] truncate">
                      {trackMeta?.shortLabel}
                    </div>
                    <div className="text-xs font-bold text-[var(--ink)] truncate">
                      {item.label}{' '}
                      <span className="font-normal opacity-75">
                        ({formatYear(item.startYear)}–{formatYear(item.endYear)})
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
