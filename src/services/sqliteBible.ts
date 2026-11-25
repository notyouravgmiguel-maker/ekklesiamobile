import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_BIBLE_BOOKS, BookInfo, BibleVerse, getChapterVerses, MOCK_BIBLE_CHAPTERS } from '../mock/bible';

export interface VerseRecord {
  id: number;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  translation: string;
}

const BIBLE_CACHE_PREFIX = '@ekklesia_bible_ch_';

class SQLiteBibleService {
  private db: any = null;
  private isInitialized = false;

  async initDatabase(): Promise<void> {
    if (this.isInitialized) return;

    if (Platform.OS === 'web') {
      this.isInitialized = true;
      return;
    }

    try {
      const SQLite = await import('expo-sqlite');
      this.db = await SQLite.openDatabaseAsync('ekklesia_bible.db');

      // Create indexed tables
      await this.db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS verses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          book TEXT NOT NULL,
          chapter INTEGER NOT NULL,
          verse INTEGER NOT NULL,
          text TEXT NOT NULL,
          translation TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_book_chapter ON verses (book, chapter, translation);
        CREATE TABLE IF NOT EXISTS reading_streaks (
          date TEXT PRIMARY KEY,
          chapters_read INTEGER DEFAULT 1
        );
      `);

      // Check if seeded
      const countRes: any = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM verses');
      if (!countRes || countRes.count === 0) {
        await this.seedInitialCoreChapters();
      }

      this.isInitialized = true;
    } catch (e) {
      console.warn('SQLite Bible init warning, falling back to local memory store', e);
      this.isInitialized = true;
    }
  }

  private async seedInitialCoreChapters(): Promise<void> {
    if (!this.db) return;

    // Seed John 1, Romans 8, and Psalm 23 for instant offline access
    const corePassages = [
      { book: 'John', chapter: 1 },
      { book: 'Romans', chapter: 8 },
      { book: 'Psalms', chapter: 23 },
    ];

    for (const passage of corePassages) {
      const verses = getChapterVerses(passage.book, passage.chapter);
      for (let i = 0; i < verses.length; i++) {
        await this.db.runAsync(
          'INSERT INTO verses (book, chapter, verse, text, translation) VALUES (?, ?, ?, ?, ?)',
          passage.book,
          passage.chapter,
          verses[i].verseNumber,
          verses[i].text,
          'KJV'
        );
      }
    }
  }

  async getVerses(book: string, chapter: number, translation = 'KJV'): Promise<BibleVerse[]> {
    await this.initDatabase();

    const normalizedTrans = (translation || 'KJV').toUpperCase();
    const transForApi = normalizedTrans === 'KJV' ? 'kjv' : normalizedTrans === 'BBE' ? 'bbe' : 'web';
    const cacheKey = `${BIBLE_CACHE_PREFIX}${normalizedTrans}_${book}_${chapter}`;

    // 1. Try SQLite Database first on native platforms
    if (this.db && Platform.OS !== 'web') {
      try {
        const rows: any[] = await this.db.getAllAsync(
          'SELECT verse, text FROM verses WHERE book = ? AND chapter = ? AND translation = ? ORDER BY verse ASC',
          book,
          chapter,
          normalizedTrans
        );
        if (rows && rows.length > 0) {
          return rows.map((r) => ({
            verseNumber: r.verse,
            text: r.text,
          }));
        }
      } catch (e) {
        console.warn('SQLite fetch error', e);
      }
    }

    // 2. Try AsyncStorage cache (Web & backup)
    try {
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached) {
        const parsed: BibleVerse[] = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Continue to fetch
    }

    // 3. Try bundled mock chapters
    const mockKey = `${book}-${chapter}`;
    if (MOCK_BIBLE_CHAPTERS[mockKey] && MOCK_BIBLE_CHAPTERS[mockKey].length > 0) {
      const verses = MOCK_BIBLE_CHAPTERS[mockKey];
      this.cacheVerses(book, chapter, normalizedTrans, verses).catch(() => {});
      return verses;
    }

    // 4. Fetch real chapter from public Bible API (bible-api.com)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const formattedBook = encodeURIComponent(book.trim()).replace(/%20/g, '+');
      const url = `https://bible-api.com/${formattedBook}+${chapter}?translation=${transForApi}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.verses) && data.verses.length > 0) {
          const fetchedVerses: BibleVerse[] = data.verses.map((v: any) => ({
            verseNumber: v.verse,
            text: (v.text || '').replace(/\s+/g, ' ').trim(),
          }));

          // Cache asynchronously in SQLite and AsyncStorage
          this.cacheVerses(book, chapter, normalizedTrans, fetchedVerses).catch(() => {});
          return fetchedVerses;
        }
      }
    } catch (err) {
      console.warn(`Could not fetch live verses for ${book} ${chapter} (${normalizedTrans})`, err);
    }

    // 5. Fallback if offline and not in cache
    return getChapterVerses(book, chapter);
  }

  private async cacheVerses(book: string, chapter: number, translation: string, verses: BibleVerse[]): Promise<void> {
    const cacheKey = `${BIBLE_CACHE_PREFIX}${translation}_${book}_${chapter}`;
    try {
      await AsyncStorage.setItem(cacheKey, JSON.stringify(verses));
    } catch {
      // Ignore
    }

    if (this.db && Platform.OS !== 'web') {
      try {
        for (const v of verses) {
          await this.db.runAsync(
            'INSERT OR REPLACE INTO verses (book, chapter, verse, text, translation) VALUES (?, ?, ?, ?, ?)',
            book,
            chapter,
            v.verseNumber,
            v.text,
            translation
          );
        }
      } catch (e) {
        console.warn('Failed to insert into SQLite cache', e);
      }
    }
  }

  async searchScripture(query: string, limit = 25): Promise<{ book: string; chapter: number; verse: number; text: string }[]> {
    await this.initDatabase();
    const cleanQ = query.trim().toLowerCase();
    if (!cleanQ || cleanQ.length < 2) return [];

    const hits: { book: string; chapter: number; verse: number; text: string }[] = [];
    const seen = new Set<string>();

    // 1. Search native SQLite if available
    if (this.db && Platform.OS !== 'web') {
      try {
        const results: any[] = await this.db.getAllAsync(
          'SELECT book, chapter, verse, text FROM verses WHERE text LIKE ? LIMIT ?',
          `%${cleanQ}%`,
          limit
        );
        if (results && results.length > 0) {
          for (const r of results) {
            const key = `${r.book}-${r.chapter}-${r.verse}`;
            seen.add(key);
            hits.push({
              book: r.book,
              chapter: r.chapter,
              verse: r.verse,
              text: r.text,
            });
          }
        }
      } catch {
        // Fallback to bundled chapters
      }
    }

    // 2. Search bundled chapters in memory
    for (const [key, verses] of Object.entries(MOCK_BIBLE_CHAPTERS)) {
      const parts = key.split('-');
      const book = parts.slice(0, parts.length - 1).join('-');
      const chapter = parseInt(parts[parts.length - 1], 10);

      for (const v of verses) {
        if (v.text.toLowerCase().includes(cleanQ)) {
          const hitKey = `${book}-${chapter}-${v.verseNumber}`;
          if (!seen.has(hitKey)) {
            seen.add(hitKey);
            hits.push({
              book,
              chapter,
              verse: v.verseNumber,
              text: v.text,
            });
            if (hits.length >= limit) return hits;
          }
        }
      }
    }

    return hits;
  }

  async recordChapterRead(dateStr: string): Promise<number> {
    await this.initDatabase();
    if (this.db && Platform.OS !== 'web') {
      try {
        await this.db.runAsync(
          'INSERT INTO reading_streaks (date, chapters_read) VALUES (?, 1) ON CONFLICT(date) DO UPDATE SET chapters_read = chapters_read + 1',
          dateStr
        );
        const total: any = await this.db.getFirstAsync('SELECT COUNT(*) as streak FROM reading_streaks');
        return total?.streak || 1;
      } catch {
        return 1;
      }
    }
    return 1;
  }
}

export const sqliteBible = new SQLiteBibleService();
