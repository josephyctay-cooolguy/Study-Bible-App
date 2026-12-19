import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const bibleDir = path.join(rootDir, 'public', 'data', 'bible');
const dataDir = path.join(rootDir, 'public', 'data');
fs.mkdirSync(bibleDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

function extractText(content) {
  if (!Array.isArray(content)) return '';
  let out = '';
  for (const part of content) {
    if (typeof part === 'string') {
      out += part;
    } else if (part && typeof part === 'object') {
      if (typeof part.text === 'string') {
        out += part.text;
      } else if (part.lineBreak) {
        out += '\n';
      }
      // skip footnote markers { noteId: ... }
    }
  }
  return out.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

async function fetchBSB() {
  console.log('Fetching BSB complete.json from bible.helloao.org...');
  const res = await fetch('https://bible.helloao.org/api/BSB/complete.json');
  if (!res.ok) throw new Error(`Failed BSB complete.json: ${res.status}`);
  const data = await res.json();

  const booksIndex = [];
  const books = data.books || [];
  console.log(`Processing ${books.length} books...`);

  for (const book of books) {
    const bookId = book.id;
    const chaptersOut = [];

    for (const ch of book.chapters || []) {
      const chNum = ch.chapter?.number ?? ch.number;
      const items = ch.chapter?.content ?? ch.content ?? [];
      const verses = [];
      let pendingHeading = null;

      for (const item of items) {
        if (item.type === 'heading') {
          const hText = extractText(item.content);
          if (hText) pendingHeading = hText;
        } else if (item.type === 'verse') {
          const vText = extractText(item.content);
          const vObj = { v: item.number, t: vText };
          if (pendingHeading) {
            vObj.h = pendingHeading;
            pendingHeading = null;
          }
          verses.push(vObj);
        }
      }
      chaptersOut.push({ c: chNum, verses });
    }

    booksIndex.push({
      id: bookId,
      name: book.name,
      commonName: book.commonName || book.name,
      order: book.order,
      chapters: chaptersOut.length,
      testament: book.order <= 39 ? 'OT' : 'NT',
    });

    fs.writeFileSync(
      path.join(bibleDir, `${bookId}.json`),
      JSON.stringify({ id: bookId, name: book.name, chapters: chaptersOut })
    );
  }

  fs.writeFileSync(path.join(bibleDir, 'books.json'), JSON.stringify(booksIndex, null, 2));
  console.log(`Saved ${booksIndex.length} BSB book JSON files.`);
}

async function fetchEaston() {
  console.log('Fetching public-domain Easton Bible Dictionary...');
  const urls = [
    'https://raw.githubusercontent.com/theographic/theographic-bible-metadata/master/json/easton.json',
    'https://raw.githubusercontent.com/solancer/bible-dictionary-scraper/master/Bible_Dict_json_dump.json',
  ];

  let entries = [];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        console.log(`URL ${url} returned ${res.status}, trying next...`);
        continue;
      }
      const raw = await res.json();
      if (Array.isArray(raw) && raw.length > 500) {
        entries = raw
          .map((item) => {
            const fields = item.fields || item;
            const term = (fields.termLabel || fields.term || fields.word || fields.title || '').toString().trim();
            const def = (fields.def_id ? fields.dictText : fields.dictText || fields.definition || fields.def || fields.description || '').toString().trim();
            return term && def ? { w: term, d: def } : null;
          })
          .filter(Boolean);
        if (entries.length > 500) {
          console.log(`Loaded ${entries.length} entries from ${url}`);
          break;
        }
      } else if (raw && typeof raw === 'object') {
        entries = Object.entries(raw)
          .map(([w, d]) => ({ w: w.trim(), d: String(d).trim() }))
          .filter((e) => e.w && e.d);
        if (entries.length > 500) {
          console.log(`Loaded ${entries.length} entries from ${url}`);
          break;
        }
      }
    } catch (err) {
      console.log(`Error fetching ${url}:`, err.message);
    }
  }

  if (entries.length < 500) {
    throw new Error('Could not fetch Easton dictionary from known sources');
  }

  // Deduplicate and sort alphabetically
  const map = new Map();
  for (const e of entries) {
    const key = e.w.toLowerCase();
    if (!map.has(key)) {
      map.set(key, e);
    } else {
      const prev = map.get(key);
      if (e.d.length > prev.d.length) map.set(key, e);
    }
  }
  const sorted = Array.from(map.values()).sort((a, b) => a.w.localeCompare(b.w));
  fs.writeFileSync(path.join(dataDir, 'dictionary.json'), JSON.stringify(sorted));
  console.log(`Saved ${sorted.length} Easton Bible Dictionary entries.`);
}

await fetchBSB();
await fetchEaston();
console.log('All public-domain datasets downloaded successfully!');
