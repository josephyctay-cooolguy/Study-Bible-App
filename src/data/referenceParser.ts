// Canonical 66 books mapping for BSB IDs, display names, and BibleGateway URLs
export interface BookMapping {
  id: string;
  name: string;
  gatewayName: string;
  aliases: string[];
}

export const BOOK_MAPPINGS: BookMapping[] = [
  { id: 'GEN', name: 'Genesis', gatewayName: 'Genesis', aliases: ['gen', 'ge', 'gn', 'genesis'] },
  { id: 'EXO', name: 'Exodus', gatewayName: 'Exodus', aliases: ['exo', 'ex', 'exod', 'exodus'] },
  { id: 'LEV', name: 'Leviticus', gatewayName: 'Leviticus', aliases: ['lev', 'lv', 'leviticus'] },
  { id: 'NUM', name: 'Numbers', gatewayName: 'Numbers', aliases: ['num', 'nu', 'nm', 'numbers'] },
  { id: 'DEU', name: 'Deuteronomy', gatewayName: 'Deuteronomy', aliases: ['deu', 'dt', 'deut', 'deuteronomy'] },
  { id: 'JOS', name: 'Joshua', gatewayName: 'Joshua', aliases: ['jos', 'josh', 'joshua'] },
  { id: 'JDG', name: 'Judges', gatewayName: 'Judges', aliases: ['jdg', 'judg', 'jgs', 'judges'] },
  { id: 'RUT', name: 'Ruth', gatewayName: 'Ruth', aliases: ['rut', 'ru', 'ruth'] },
  { id: '1SA', name: '1 Samuel', gatewayName: '1 Samuel', aliases: ['1sa', '1sam', '1 sam', '1 samuel'] },
  { id: '2SA', name: '2 Samuel', gatewayName: '2 Samuel', aliases: ['2sa', '2sam', '2 sam', '2 samuel'] },
  { id: '1KI', name: '1 Kings', gatewayName: '1 Kings', aliases: ['1ki', '1kgs', '1 ki', '1 kings'] },
  { id: '2KI', name: '2 Kings', gatewayName: '2 Kings', aliases: ['2ki', '2kgs', '2 ki', '2 kings'] },
  { id: '1CH', name: '1 Chronicles', gatewayName: '1 Chronicles', aliases: ['1ch', '1chr', '1 ch', '1 chronicles'] },
  { id: '2CH', name: '2 Chronicles', gatewayName: '2 Chronicles', aliases: ['2ch', '2chr', '2 ch', '2 chronicles'] },
  { id: 'EZR', name: 'Ezra', gatewayName: 'Ezra', aliases: ['ezr', 'ezra'] },
  { id: 'NEH', name: 'Nehemiah', gatewayName: 'Nehemiah', aliases: ['neh', 'nehemiah'] },
  { id: 'EST', name: 'Esther', gatewayName: 'Esther', aliases: ['est', 'esther'] },
  { id: 'JOB', name: 'Job', gatewayName: 'Job', aliases: ['job'] },
  { id: 'PSA', name: 'Psalms', gatewayName: 'Psalm', aliases: ['psa', 'ps', 'psalm', 'psalms'] },
  { id: 'PRO', name: 'Proverbs', gatewayName: 'Proverbs', aliases: ['pro', 'pr', 'prov', 'proverbs'] },
  { id: 'ECC', name: 'Ecclesiastes', gatewayName: 'Ecclesiastes', aliases: ['ecc', 'eccl', 'ecclesiastes'] },
  { id: 'SNG', name: 'Song of Solomon', gatewayName: 'Song of Solomon', aliases: ['sng', 'song', 'sos', 'song of solomon', 'song of songs'] },
  { id: 'ISA', name: 'Isaiah', gatewayName: 'Isaiah', aliases: ['isa', 'is', 'isaiah'] },
  { id: 'JER', name: 'Jeremiah', gatewayName: 'Jeremiah', aliases: ['jer', 'jr', 'jeremiah'] },
  { id: 'LAM', name: 'Lamentations', gatewayName: 'Lamentations', aliases: ['lam', 'lamentations'] },
  { id: 'EZK', name: 'Ezekiel', gatewayName: 'Ezekiel', aliases: ['ezk', 'eze', 'ezek', 'ezekiel'] },
  { id: 'DAN', name: 'Daniel', gatewayName: 'Daniel', aliases: ['dan', 'da', 'dn', 'daniel'] },
  { id: 'HOS', name: 'Hosea', gatewayName: 'Hosea', aliases: ['hos', 'hosea'] },
  { id: 'JOL', name: 'Joel', gatewayName: 'Joel', aliases: ['jol', 'joel'] },
  { id: 'AMO', name: 'Amos', gatewayName: 'Amos', aliases: ['amo', 'am', 'amos'] },
  { id: 'OBA', name: 'Obadiah', gatewayName: 'Obadiah', aliases: ['oba', 'ob', 'obad', 'obadiah'] },
  { id: 'JON', name: 'Jonah', gatewayName: 'Jonah', aliases: ['jon', 'jonah'] },
  { id: 'MIC', name: 'Micah', gatewayName: 'Micah', aliases: ['mic', 'micah'] },
  { id: 'NAM', name: 'Nahum', gatewayName: 'Nahum', aliases: ['nam', 'nah', 'nahum'] },
  { id: 'HAB', name: 'Habakkuk', gatewayName: 'Habakkuk', aliases: ['hab', 'habakkuk'] },
  { id: 'ZEP', name: 'Zephaniah', gatewayName: 'Zephaniah', aliases: ['zep', 'zeph', 'zephaniah'] },
  { id: 'HAG', name: 'Haggai', gatewayName: 'Haggai', aliases: ['hag', 'haggai'] },
  { id: 'ZEC', name: 'Zechariah', gatewayName: 'Zechariah', aliases: ['zec', 'zech', 'zechariah'] },
  { id: 'MAL', name: 'Malachi', gatewayName: 'Malachi', aliases: ['mal', 'malachi'] },
  { id: 'MAT', name: 'Matthew', gatewayName: 'Matthew', aliases: ['mat', 'mt', 'matt', 'matthew'] },
  { id: 'MRK', name: 'Mark', gatewayName: 'Mark', aliases: ['mrk', 'mk', 'mark'] },
  { id: 'LUK', name: 'Luke', gatewayName: 'Luke', aliases: ['luk', 'lk', 'luke'] },
  { id: 'JHN', name: 'John', gatewayName: 'John', aliases: ['jhn', 'jn', 'joh', 'john'] },
  { id: 'ACT', name: 'Acts', gatewayName: 'Acts', aliases: ['act', 'ac', 'acts'] },
  { id: 'ROM', name: 'Romans', gatewayName: 'Romans', aliases: ['rom', 'ro', 'rm', 'romans'] },
  { id: '1CO', name: '1 Corinthians', gatewayName: '1 Corinthians', aliases: ['1co', '1cor', '1 co', '1 corinthians'] },
  { id: '2CO', name: '2 Corinthians', gatewayName: '2 Corinthians', aliases: ['2co', '2cor', '2 co', '2 corinthians'] },
  { id: 'GAL', name: 'Galatians', gatewayName: 'Galatians', aliases: ['gal', 'ga', 'galatians'] },
  { id: 'EPH', name: 'Ephesians', gatewayName: 'Ephesians', aliases: ['eph', 'ephesians'] },
  { id: 'PHP', name: 'Philippians', gatewayName: 'Philippians', aliases: ['php', 'phil', 'philippians'] },
  { id: 'COL', name: 'Colossians', gatewayName: 'Colossians', aliases: ['col', 'colossians'] },
  { id: '1TH', name: '1 Thessalonians', gatewayName: '1 Thessalonians', aliases: ['1th', '1thess', '1 th', '1 thessalonians'] },
  { id: '2TH', name: '2 Thessalonians', gatewayName: '2 Thessalonians', aliases: ['2th', '2thess', '2 th', '2 thessalonians'] },
  { id: '1TI', name: '1 Timothy', gatewayName: '1 Timothy', aliases: ['1ti', '1tim', '1 ti', '1 timothy'] },
  { id: '2TI', name: '2 Timothy', gatewayName: '2 Timothy', aliases: ['2ti', '2tim', '2 ti', '2 timothy'] },
  { id: 'TIT', name: 'Titus', gatewayName: 'Titus', aliases: ['tit', 'titus'] },
  { id: 'PHM', name: 'Philemon', gatewayName: 'Philemon', aliases: ['phm', 'phlm', 'philemon'] },
  { id: 'HEB', name: 'Hebrews', gatewayName: 'Hebrews', aliases: ['heb', 'hebrews'] },
  { id: 'JAS', name: 'James', gatewayName: 'James', aliases: ['jas', 'jam', 'james'] },
  { id: '1PE', name: '1 Peter', gatewayName: '1 Peter', aliases: ['1pe', '1pet', '1 pe', '1 peter'] },
  { id: '2PE', name: '2 Peter', gatewayName: '2 Peter', aliases: ['2pe', '2pet', '2 pe', '2 peter'] },
  { id: '1JN', name: '1 John', gatewayName: '1 John', aliases: ['1jn', '1jo', '1 jn', '1 john'] },
  { id: '2JN', name: '2 John', gatewayName: '2 John', aliases: ['2jn', '2jo', '2 jn', '2 john'] },
  { id: '3JN', name: '3 John', gatewayName: '3 John', aliases: ['3jn', '3jo', '3 jn', '3 john'] },
  { id: 'JUD', name: 'Jude', gatewayName: 'Jude', aliases: ['jud', 'jude'] },
  { id: 'REV', name: 'Revelation', gatewayName: 'Revelation', aliases: ['rev', 're', 'revelation'] },
];

const aliasLookup = new Map<string, BookMapping>();
for (const b of BOOK_MAPPINGS) {
  aliasLookup.set(b.id.toLowerCase(), b);
  aliasLookup.set(b.name.toLowerCase(), b);
  for (const a of b.aliases) aliasLookup.set(a.toLowerCase(), b);
}

export function getBookById(bookId: string): BookMapping | undefined {
  return aliasLookup.get(bookId.toLowerCase());
}

export interface ParsedReference {
  bookId: string;
  chapter: number;
  verse?: number;
}

export function parseScriptureRef(ref: string): ParsedReference | null {
  const cleaned = ref.replace(/[\[\]()]/g, '').trim();
  const match = cleaned.match(/^([1-3]?\s?[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\s+(\d+)(?::(\d+))?/i);
  if (!match) return null;
  const bookKey = match[1].replace(/\s+/g, ' ').trim().toLowerCase();
  const book = aliasLookup.get(bookKey) || aliasLookup.get(bookKey.replace(/\s+/g, ''));
  if (!book) return null;
  return {
    bookId: book.id,
    chapter: parseInt(match[2], 10),
    verse: match[3] ? parseInt(match[3], 10) : undefined,
  };
}

export function getBibleGatewayUrl(
  bookId: string,
  chapter: number,
  verse: number | undefined,
  version: 'NIV' | 'NKJV'
): string {
  const book = getBookById(bookId);
  const bookName = book ? book.gatewayName : bookId;
  const search = verse ? `${bookName} ${chapter}:${verse}` : `${bookName} ${chapter}`;
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(search)}&version=${version}`;
}

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year === 0) return '1 AD';
  return `AD ${year}`;
}
