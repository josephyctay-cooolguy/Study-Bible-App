export type TabId =
  | 'home'
  | 'bible'
  | 'timeline'
  | 'search'
  | 'explore'
  | 'saved'
  | 'maps'
  | 'people'
  | 'harmony'
  | 'archaeology'
  | 'dictionary';

export interface BibleBookMeta {
  id: string;
  name: string;
  commonName: string;
  order: number;
  chapters: number;
  testament: 'OT' | 'NT';
}

export interface BibleVerse {
  v: number;
  t: string;
  h?: string;
}

export interface BibleChapter {
  c: number;
  verses: BibleVerse[];
}

export interface BibleBookData {
  id: string;
  name: string;
  chapters: BibleChapter[];
}

export type NoteCategory = 'theology' | 'person' | 'archaeology' | 'history' | 'geography';

export interface StudyNote {
  ref: string; // e.g. "GEN.1.1" or "ACT.4.6"
  bookId: string;
  chapter: number;
  verse: number;
  verseRange?: string; // e.g. "4:6" or "3:22,26"
  title: string;
  category: NoteCategory;
  body: string;
  crossRefs?: string[]; // e.g. ["JHN 1:1", "HEB 11:3"]
  personIds?: string[];
  mapPlaceId?: string;
}

export interface BookIntro {
  bookId: string;
  category: string;
  author: string;
  date: string;
  recipient: string;
  theme: string;
  purpose: string;
  historicalContext: string;
  keyVerse: string;
  outline: string[];
  timelineRange?: { startYear: number; endYear: number; label: string };
  photoUrl?: string;
  photoCaption?: string;
  photoCredit?: string;
}

export type PersonCategory =
  | 'Patriarch'
  | 'Leader & Judge'
  | 'King of United Israel'
  | 'King of Israel (North)'
  | 'King of Judah (South)'
  | 'Prophet of Israel'
  | 'Prophet of Judah'
  | 'Exile & Restoration'
  | 'Foreign Ruler'
  | 'Jesus & Family'
  | 'Apostle & Disciple'
  | 'Early Church & NT';

export interface BiblePerson {
  id: string;
  name: string;
  aliases?: string[]; // words to match in Bible text besides primary name
  role: string;
  category: PersonCategory;
  era: string;
  startYear: number; // negative = BC, positive = AD
  endYear: number;
  dateLabel: string;
  kingdom?: string;
  summary: string;
  historicalContext: string;
  keyRefs: string[]; // e.g. ["1SA 16:13", "2SA 7:16"]
  timelineId?: string;
}

export type TimelineTrack =
  | 'era'
  | 'kings-israel'
  | 'prophets-israel'
  | 'kings-judah'
  | 'prophets-judah'
  | 'nt'
  | 'world-mesopotamia'
  | 'world-egypt'
  | 'world-levant'
  | 'world-mediterranean'
  | 'artifact';

export interface TimelineEntry {
  id: string;
  label: string;
  sublabel?: string;
  track: TimelineTrack;
  startYear: number; // negative = BC, positive = AD
  endYear: number;
  color: string;
  description: string;
  scriptureRef?: string; // e.g. "1KI 16:29"
  personId?: string;
  isMilestone?: boolean;
}

export interface HarmonyEvent {
  id: string;
  section: string;
  date: string;
  event: string;
  location: string;
  matthew?: string;
  mark?: string;
  luke?: string;
  john?: string;
  mapPlaceId?: string;
}

export type MapLayerId =
  | 'patriarchs-exodus'
  | 'divided-kingdom'
  | 'jesus-ministry'
  | 'missionary-journeys'
  | 'holy-land-agriculture';

export interface MapPlace {
  id: string;
  name: string;
  modernName?: string;
  lat: number;
  lng: number;
  layers: MapLayerId[];
  type: 'city' | 'mountain' | 'water' | 'region' | 'agriculture';
  iconEmoji?: string;
  summary: string;
  keyRefs: string[];
  photoUrl?: string;
  photoCaption?: string;
}

export interface MapRoute {
  id: string;
  name: string;
  layer: MapLayerId;
  color: string;
  dashed?: boolean;
  scriptureRef: string;
  points: [number, number][];
}

export interface ArchaeologyItem {
  id: string;
  title: string;
  type: 'artifact' | 'ancient-text';
  testament: 'OT' | 'NT';
  originOrLocation: string;
  date: string;
  relatingScripture: string[];
  description: string;
  significance: string;
  photoUrl?: string;
  photoCaption?: string;
  photoCredit?: string;
}

export interface DictionaryEntry {
  w: string;
  d: string;
}
