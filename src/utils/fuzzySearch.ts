// Forgiving fuzzy search utility: handles typos, plurals/stems, word order, and partial phrases

function normalize(str: string): string {
  return str
    .toLowerCase()
    .replace(/['’".,;:!?()[\]-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemWord(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
  return w;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  // Quick length bail-out for performance
  if (Math.abs(a.length - b.length) > 2) return 3;

  const prev = new Array(b.length + 1);
  const curr = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * Returns a relevance score (0 = no match, higher = better match).
 * Forgives typos (1-2 edits), plurals/stems, word order, and partial phrases.
 */
export function fuzzyScore(query: string, primaryText: string, secondaryText = ''): number {
  const nq = normalize(query);
  if (!nq) return 1;

  const np = normalize(primaryText);
  const ns = normalize(secondaryText);
  const combined = ns ? `${np} ${ns}` : np;

  // Fast exact / prefix / substring boosts on primary field
  if (np === nq) return 1000;
  if (np.startsWith(nq)) return 800;
  if (np.includes(nq)) return 650;
  if (ns && ns.includes(nq)) return 400;

  const qTokens = nq.split(' ').filter((t) => t.length >= 2);
  if (qTokens.length === 0) return 0;

  const pWords = np.split(' ');
  const cWords = combined.split(' ');

  let matchedTokens = 0;
  let score = 0;

  for (const qt of qTokens) {
    const qStem = stemWord(qt);
    let bestTokenScore = 0;

    // Check primary words first (higher weight)
    for (const pw of pWords) {
      if (pw === qt) {
        bestTokenScore = Math.max(bestTokenScore, 140);
        break;
      }
      if (pw.startsWith(qt) || pw.startsWith(qStem)) {
        bestTokenScore = Math.max(bestTokenScore, 110);
      } else if (stemWord(pw) === qStem) {
        bestTokenScore = Math.max(bestTokenScore, 105);
      } else if (qt.length >= 4) {
        const maxDist = qt.length >= 7 ? 2 : 1;
        const dist = levenshtein(qt, pw);
        if (dist <= maxDist) {
          bestTokenScore = Math.max(bestTokenScore, dist === 1 ? 85 : 60);
        }
      }
    }

    // If not strong in primary, check secondary words
    if (bestTokenScore < 85 && ns) {
      for (const cw of cWords) {
        if (cw === qt) {
          bestTokenScore = Math.max(bestTokenScore, 75);
          break;
        }
        if (cw.startsWith(qt) || (qStem.length >= 3 && cw.startsWith(qStem))) {
          bestTokenScore = Math.max(bestTokenScore, 55);
        } else if (stemWord(cw) === qStem && qStem.length >= 3) {
          bestTokenScore = Math.max(bestTokenScore, 55);
        } else if (qt.length >= 5 && levenshtein(qt, cw) === 1) {
          bestTokenScore = Math.max(bestTokenScore, 40);
        }
      }
    }

    if (bestTokenScore > 0) {
      matchedTokens++;
      score += bestTokenScore;
    }
  }

  // Require at least 60% of query words to match (forgiving for multi-word phrases!)
  const ratio = matchedTokens / qTokens.length;
  if (ratio < 0.6) return 0;

  return Math.round(score * ratio);
}

/**
 * Forgiving Bible reference parser:
 * Supports "jn 3 16", "john 3:16", "1cor 13", "mathew 5 3", "ps 23", "rev21", etc.
 */
export interface QuickRefMatch {
  bookId: string;
  bookName: string;
  chapter: number;
  verse?: number;
  maxChapters: number;
  score: number;
}

export function suggestBibleRefs(
  input: string,
  books: { id: string; name: string; chapters: number }[]
): QuickRefMatch[] {
  const cleaned = input.trim();
  if (!cleaned) return [];

  // Split leading book name and optional chapter / verse numbers: e.g. "1 cor 13 4" or "jn3:16"
  const match = cleaned.match(/^([1-3]?\s*[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\s*(\d+)?(?:[:.\s]+(\d+))?/i);
  if (!match) return [];

  const bookQuery = match[1].trim();
  const chNum = match[2] ? parseInt(match[2], 10) : 1;
  const vNum = match[3] ? parseInt(match[3], 10) : undefined;

  const results: QuickRefMatch[] = [];
  for (const b of books) {
    const sc = Math.max(
      fuzzyScore(bookQuery, b.name, b.id),
      b.id.toLowerCase().startsWith(bookQuery.toLowerCase().replace(/\s+/g, '')) ? 750 : 0
    );
    if (sc > 0) {
      const safeChapter = Math.min(Math.max(1, chNum), b.chapters);
      results.push({
        bookId: b.id,
        bookName: b.name,
        chapter: safeChapter,
        verse: vNum,
        maxChapters: b.chapters,
        score: sc,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 6);
}
