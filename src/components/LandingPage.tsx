import React from 'react';
import {
  BookOpen,
  Clock,
  Map as MapIcon,
  Users,
  Table2,
  Landmark,
  BookA,
  Share2,
  ArrowRight,
  ExternalLink,
  Check,
  ShieldAlert,
} from 'lucide-react';
import type { TabId } from '../types';

interface LandingPageProps {
  onEnterApp: (tab?: TabId) => void;
  onShareApp: () => void;
  shareCopied: boolean;
}

const FEATURES: {
  tab: TabId;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    tab: 'bible',
    title: '66-Book BSB Bible + NIV & NKJV Links',
    desc: 'Read the complete public-domain Berean Standard Bible offline, with 1-tap comparison links to NIV & NKJV on every verse, Book Introductions, and Study Notes.',
    icon: <BookOpen className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'timeline',
    title: 'Synchronized Kings, Prophets & Empires Timeline',
    desc: 'See Kings of Israel and Judah, Northern & Southern Prophets, Jesus & the Apostles, and World Empires side-by-side to understand historical overlap at a glance.',
    icon: <Clock className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'people',
    title: 'Clickable Bible People Profiles',
    desc: 'Tap any underlined person right inside a verse to see who they were, their historical background, key verses, and jump directly to their place on the Timeline.',
    icon: <Users className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'maps',
    title: 'Interactive Biblical Geography & Journeys',
    desc: 'Explore Jesus’ ministry, Philip/Peter/Paul’s missionary journeys, the Divided Kingdom, Exodus routes, and Holy Land agriculture & natural resources.',
    icon: <MapIcon className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'harmony',
    title: 'A Harmony of the Gospels',
    desc: 'Compare Matthew, Mark, Luke, and John chronologically from Jesus’ birth through Passion Week and Ascension — tap any reference to read immediately.',
    icon: <Table2 className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'archaeology',
    title: 'Archaeology & Ancient Near Eastern Texts',
    desc: 'Inspect major finds (Gallio Inscription, Pilate Stone, Tel Dan Stele, Cyrus Cylinder, Mesha Stele, Sennacherib’s Prism, Dead Sea Scrolls) linked to Scripture.',
    icon: <Landmark className="w-5 h-5 text-[#B5892D]" />,
  },
  {
    tab: 'dictionary',
    title: 'Forgiving Offline Bible Dictionary',
    desc: 'Look up nearly 4,000 biblical words, customs, feasts, and theological terms — even with approximate spelling or directly by tapping words in a verse.',
    icon: <BookA className="w-5 h-5 text-[#B5892D]" />,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onShareApp,
  shareCopied,
}) => {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col justify-between pb-24 md:pb-12">
      {/* Hero Cover Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B2A4A]/10 dark:bg-[#D4A843]/15 border border-[#B5892D]/30 text-xs font-bold uppercase tracking-widest text-[#1B2A4A] dark:text-[#F5D68E]">
          <BookOpen className="w-3.5 h-3.5 text-[#B5892D]" />
          Interactive Personal Study Edition
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl sm:text-6xl font-bold font-serif-bible tracking-tight text-[#1B2A4A] dark:text-[#FAF6EE]">
            Study Bible
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
            An interactive web &amp; mobile Study Bible built on the copyright-free{' '}
            <strong className="text-[var(--ink)]">Berean Standard Bible (BSB)</strong> — uniting
            Scripture, historical context, synchronized timelines of kings, prophets &amp; empires,
            biblical maps, Gospel harmony, archaeology, clickable people profiles, and an offline
            Bible dictionary in one place.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onEnterApp('bible')}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B2A4A] hover:bg-[#2A3F6B] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#1B2A4A]/20 transition-all cursor-pointer"
          >
            Open Study Bible
            <ArrowRight className="w-4 h-4 text-[#F5D68E]" />
          </button>

          <button
            onClick={() => onEnterApp('timeline')}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#B5892D] hover:bg-[#9C7423] text-white font-bold text-sm sm:text-base shadow-sm transition-all cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            Explore Timeline
          </button>

          <button
            onClick={onShareApp}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[var(--cream-card)] hover:bg-[var(--cream-soft)] text-[var(--ink)] border border-[var(--border-warm)] font-semibold text-sm sm:text-base transition-all cursor-pointer"
          >
            {shareCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                Link Copied!
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-[#B5892D]" />
                Share App
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-[var(--ink-muted)]">
          Works directly in any mobile or desktop web browser — no installation required. Optionally
          use <em>Add to Home Screen</em> for offline access.
        </p>
      </section>

      {/* Purpose & Functions Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 w-full">
        <div className="text-center mb-6">
          <span className="text-[11px] uppercase tracking-widest font-bold text-[var(--gold)]">
            Purpose &amp; Study Tools
          </span>
          <h2 className="text-2xl font-bold font-serif-bible mt-0.5">
            Everything Connected to Help You Understand Scripture in Context
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat) => (
            <button
              key={feat.tab}
              onClick={() => onEnterApp(feat.tab)}
              className="text-left p-5 rounded-2xl bg-[var(--cream-card)] border border-[var(--border-warm)] hover:border-[#B5892D] shadow-sm hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#1B2A4A]/10 dark:bg-[#D4A843]/15 flex items-center justify-center">
                  {feat.icon}
                </div>
                <h3 className="font-bold font-serif-bible text-lg text-[var(--ink)] group-hover:text-[#B5892D] transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B2A4A] dark:text-[#F5D68E]">
                Open <ExternalLink className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Footnote Attribution & Legal Disclaimer */}
      <footer className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 border-t border-[var(--border-warm)] text-center space-y-3 w-full">
        <p className="text-xs font-semibold text-[var(--ink)]">Compiled by Joseph</p>
        <div className="p-3.5 rounded-xl bg-[var(--cream-soft)] border border-[var(--border-warm)] text-[11px] leading-relaxed text-[var(--ink-muted)] flex items-start gap-2.5 text-left">
          <ShieldAlert className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
          <p>
            <strong>Personal Use Disclaimer:</strong> This Study Bible app is compiled strictly for
            personal devotional and educational study only. It is not intended for extensive public
            distribution, resale, or commercial use. Embedded Scripture text uses the public-domain
            Berean Standard Bible (BSB) and public-domain Easton’s Bible Dictionary; external links
            to NIV and NKJV on BibleGateway are provided solely for personal reference and remain
            subject to their respective publishers’ copyrights.
          </p>
        </div>
      </footer>
    </div>
  );
};
