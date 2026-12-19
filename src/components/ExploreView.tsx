import React from 'react';
import { Map as MapIcon, Users, Table2, Landmark, BookA } from 'lucide-react';
import type { BiblePerson } from '../types';
import { MapsView } from './MapsView';
import { PeopleView } from './PeopleView';
import { HarmonyView } from './HarmonyView';
import { ArchaeologyView } from './ArchaeologyView';
import { DictionaryView } from './DictionaryView';

export type ExploreSubTab = 'maps' | 'people' | 'harmony' | 'archaeology' | 'dictionary';

interface ExploreViewProps {
  subTab: ExploreSubTab;
  onChangeSubTab: (t: ExploreSubTab) => void;
  mapFocusPlaceId?: string;
  dictQuery?: string;
  onClearDictQuery: () => void;
  onSelectPerson: (person: BiblePerson) => void;
  onJumpToScripture: (ref: string) => void;
  onJumpToMap: (placeId: string) => void;
  onJumpToTimeline: (timelineId?: string, year?: number) => void;
}

const SUB_TABS: { id: ExploreSubTab; label: string; icon: React.ReactNode }[] = [
  { id: 'maps', label: 'Maps', icon: <MapIcon className="w-3.5 h-3.5" /> },
  { id: 'people', label: 'People', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'harmony', label: 'Gospel Harmony', icon: <Table2 className="w-3.5 h-3.5" /> },
  { id: 'archaeology', label: 'Archaeology & Texts', icon: <Landmark className="w-3.5 h-3.5" /> },
  { id: 'dictionary', label: 'Dictionary', icon: <BookA className="w-3.5 h-3.5" /> },
];

export const ExploreView: React.FC<ExploreViewProps> = ({
  subTab,
  onChangeSubTab,
  mapFocusPlaceId,
  dictQuery,
  onClearDictQuery,
  onSelectPerson,
  onJumpToScripture,
  onJumpToMap,
  onJumpToTimeline,
}) => {
  return (
    <div className="space-y-3">
      {/* Sticky Explore Sub-Navigation */}
      <div className="sticky top-14 z-20 bg-[var(--cream-bg)]/95 backdrop-blur-md border-b border-[var(--border-warm)] py-2 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChangeSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1B2A4A] text-white border-[#1B2A4A] shadow-sm'
                  : 'bg-[var(--cream-card)] text-[var(--ink)] border-[var(--border-warm)] hover:border-[#B5892D]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'maps' && (
        <MapsView focusPlaceId={mapFocusPlaceId} onJumpToScripture={onJumpToScripture} />
      )}
      {subTab === 'people' && (
        <PeopleView onSelectPerson={onSelectPerson} onJumpToTimeline={onJumpToTimeline} />
      )}
      {subTab === 'harmony' && (
        <HarmonyView onJumpToScripture={onJumpToScripture} onJumpToMap={onJumpToMap} />
      )}
      {subTab === 'archaeology' && <ArchaeologyView onJumpToScripture={onJumpToScripture} />}
      {subTab === 'dictionary' && (
        <DictionaryView initialQuery={dictQuery} onClearInitialQuery={onClearDictQuery} />
      )}
    </div>
  );
};
