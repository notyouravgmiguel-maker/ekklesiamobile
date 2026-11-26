import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Share,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Bookmark,
  Share2,
  Copy,
  Sparkles,
  Type,
  X,
  Check,
  Search,
  Volume2,
  Play,
  Pause,
  RotateCw,
  Edit3,
  Calendar,
  Layers,
  Heart,
  Sliders,
  CheckCircle2,
  Circle,
  Flame,
  Trophy,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { sqliteBible } from '../../services/sqliteBible';
import { useAppTheme } from '../../theme/ThemeContext';
import {
  ALL_BIBLE_BOOKS,
  BIBLE_TRANSLATIONS,
  READING_PLANS,
  HIGHLIGHT_PALETTES,
  TOPICAL_SCRIPTURES,
  getChapterVerses,
  BookInfo,
} from '../../mock/bible';
import { BrandFooter } from '../../components/common/BrandFooter';
import { AiAssistantModal } from '../../components/ai/AiAssistantModal';
import { BibleVersesSkeleton } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';

const SETTINGS_STORAGE_KEY = '@ekklesia_bible_reader_settings';
const STREAK_STORAGE_KEY = '@ekklesia_bible_streak';
const COMPLETED_CHAPTERS_KEY = '@ekklesia_bible_completed_chapters';
const LAST_READ_DATE_KEY = '@ekklesia_bible_last_read_date';
const HIGHLIGHTS_KEY = '@ekklesia_bible_highlights';
const BOOKMARKS_KEY = '@ekklesia_bible_bookmarks';
const NOTES_KEY = '@ekklesia_bible_notes';
const PLANS_STORAGE_KEY = '@ekklesia_bible_reading_plans';

type BibleTab = 'read' | 'plans' | 'bookmarks' | 'search';
type ReaderFont = 'serif' | 'sans' | 'fraunces' | 'dmsans' | 'mono';
type ReaderTheme = 'ivory' | 'white' | 'sepia' | 'amber' | 'dark' | 'oled';

export default function BibleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ book?: string; chapter?: string; verse?: string }>();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Active View State
  const [activeTab, setActiveTab] = useState<BibleTab>('read');
  const [selectedBook, setSelectedBook] = useState('Romans');
  const [selectedChapter, setSelectedChapter] = useState(8);
  const [focusVerseNum, setFocusVerseNum] = useState<number | null>(null);
  const readerScrollRef = useRef<any>(null);
  const versesBlockYRef = useRef(0);
  const verseOffsetsRef = useRef<Record<number, number>>({});
  const [selectedTranslation, setSelectedTranslation] = useState('WEB');
  const [selectedTestament, setSelectedTestament] = useState<'Old' | 'New'>('New');

  // Display Settings
  const [fontSize, setFontSize] = useState(17);
  const [fontFamily, setFontFamily] = useState<ReaderFont>('serif');
  const [readingTheme, setReadingTheme] = useState<ReaderTheme>('ivory');
  const [lineSpacing, setLineSpacing] = useState<number>(26);

  // Modals
  const [bookModalVisible, setBookModalVisible] = useState(false);
  const [chapterModalVisible, setChapterModalVisible] = useState(false);
  const [translationModalVisible, setTranslationModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [verseActionsModalVisible, setVerseActionsModalVisible] = useState(false);
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);

  // Selected Verse for Action Sheet
  const [activeVerse, setActiveVerse] = useState<{ number: number; text: string } | null>(null);
  const [activeNoteText, setActiveNoteText] = useState('');

  // Persistent User Data
  const [highlights, setHighlights] = useState<Record<string, string>>({
    'Romans-8-1': '#F7DF94',
    'Romans-8-28': '#F7DF94',
    'Romans-8-37': '#D1FAE5',
  });
  const [bookmarks, setBookmarks] = useState<string[]>([
    'Romans-8-28',
    'Psalms-23-1',
    'Philippians-4-6',
  ]);
  const [verseNotes, setVerseNotes] = useState<Record<string, string>>({
    'Romans-8-28': 'The divine convergence: all things work for good according to His purpose.',
  });

  // Audio Bible State
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [readingVerseNum, setReadingVerseNum] = useState<number | null>(null);
  const [audioSpeed, setAudioSpeed] = useState(1.0);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Reading Plans & Gamified Streaks
  const [plans, setPlans] = useState(READING_PLANS);
  const [streakDays, setStreakDays] = useState(7);
  const [completedChapters, setCompletedChapters] = useState<Set<string>>(
    new Set(['Romans-7', 'Psalms-22', 'John-1'])
  );
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);

  // Social Scripture Quote Card Generator
  const [showSocialQuoteModal, setShowSocialQuoteModal] = useState(false);
  const [quoteCardTheme, setQuoteCardTheme] = useState<'burgundy' | 'gold' | 'midnight'>('burgundy');

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoadingContent, setIsLoadingContent] = useState(false);

  // Get current book info
  const currentBookInfo = ALL_BIBLE_BOOKS.find((b) => b.name === selectedBook) || ALL_BIBLE_BOOKS[44];
  const [verses, setVerses] = useState(() => getChapterVerses(selectedBook, selectedChapter));

  // Dynamically load real scripture verses with offline caching
  useEffect(() => {
    let isCancelled = false;
    setIsLoadingContent(true);
    sqliteBible
      .getVerses(selectedBook, selectedChapter, selectedTranslation)
      .then((loadedVerses) => {
        if (!isCancelled && loadedVerses && loadedVerses.length > 0) {
          setVerses(loadedVerses);
          setIsLoadingContent(false);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setVerses(getChapterVerses(selectedBook, selectedChapter));
          setIsLoadingContent(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedBook, selectedChapter, selectedTranslation]);

  // Deep-link from sermon player: /bible?book=..&chapter=..&verse=..
  const lastDeepLinkRef = useRef('');
  useEffect(() => {
    if (!params.book) return;
    const key = `${params.book}-${params.chapter}-${params.verse || ''}`;
    if (lastDeepLinkRef.current === key) return;
    lastDeepLinkRef.current = key;

    const bookInfo = ALL_BIBLE_BOOKS.find(
      (b) => b.name.toLowerCase() === String(params.book).toLowerCase()
    );
    if (!bookInfo) return;

    const chapter = Math.min(
      Math.max(parseInt(String(params.chapter || '1'), 10) || 1, 1),
      bookInfo.chapters
    );
    const verseNum = params.verse ? parseInt(String(params.verse), 10) : NaN;

    setActiveTab('read');
    setSelectedBook(bookInfo.name);
    setSelectedChapter(chapter);
    setFocusVerseNum(!isNaN(verseNum) ? verseNum : null);
  }, [params.book, params.chapter, params.verse]);

  // Scroll to the deep-linked verse once the chapter has rendered
  useEffect(() => {
    if (focusVerseNum === null) return;
    const timer = setTimeout(() => {
      const offset = verseOffsetsRef.current[focusVerseNum];
      if (offset !== undefined) {
        readerScrollRef.current?.scrollTo({
          y: Math.max(0, versesBlockYRef.current + offset - 120),
          animated: true,
        });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [focusVerseNum, selectedBook, selectedChapter, isLoadingContent]);

  // Load persisted reader settings & streak from local storage
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const [
          savedSettings,
          savedStreak,
          savedChapters,
          savedHighlights,
          savedBookmarks,
          savedNotes,
          savedPlans,
        ] = await Promise.all([
          AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
          AsyncStorage.getItem(STREAK_STORAGE_KEY),
          AsyncStorage.getItem(COMPLETED_CHAPTERS_KEY),
          AsyncStorage.getItem(HIGHLIGHTS_KEY),
          AsyncStorage.getItem(BOOKMARKS_KEY),
          AsyncStorage.getItem(NOTES_KEY),
          AsyncStorage.getItem(PLANS_STORAGE_KEY),
        ]);

        if (savedSettings) {
          const s = JSON.parse(savedSettings);
          if (s.fontSize) setFontSize(s.fontSize);
          if (s.fontFamily) setFontFamily(s.fontFamily);
          if (s.readingTheme) setReadingTheme(s.readingTheme);
          if (s.lineSpacing) setLineSpacing(s.lineSpacing);
          if (s.selectedTranslation) setSelectedTranslation(s.selectedTranslation);
          // Restore last read position if not opened from a specific deep link
          if (!params.book && s.lastReadBook) {
            setSelectedBook(s.lastReadBook);
            if (s.lastReadChapter) setSelectedChapter(s.lastReadChapter);
          }
        }

        if (savedStreak) setStreakDays(parseInt(savedStreak, 10));
        if (savedChapters) setCompletedChapters(new Set(JSON.parse(savedChapters)));
        if (savedHighlights) setHighlights(JSON.parse(savedHighlights));
        if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
        if (savedNotes) setVerseNotes(JSON.parse(savedNotes));
        if (savedPlans) setPlans(JSON.parse(savedPlans));
      } catch (e) {
        console.warn('Error loading persisted Bible data', e);
      }
    };

    loadPersistedData();
  }, []);

  const saveReaderSettings = (updates: Partial<{
    fontSize: number;
    fontFamily: ReaderFont;
    readingTheme: ReaderTheme;
    lineSpacing: number;
    selectedTranslation: string;
    lastReadBook: string;
    lastReadChapter: number;
  }>) => {
    const nextSettings = {
      fontSize,
      fontFamily,
      readingTheme,
      lineSpacing,
      selectedTranslation,
      lastReadBook: selectedBook,
      lastReadChapter: selectedChapter,
      ...updates,
    };
    AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings)).catch(() => { });
  };

  // Real Audio Narration via expo-speech
  const stopNarration = () => {
    Speech.stop();
    setIsAudioPlaying(false);
  };

  const speakVerse = (verseNum: number) => {
    const target = verses.find((v) => v.verseNumber === verseNum);
    if (!target) {
      stopNarration();
      setReadingVerseNum(null);
      return;
    }

    setReadingVerseNum(verseNum);
    Speech.stop();

    Speech.speak(`${target.verseNumber}. ${target.text}`, {
      rate: audioSpeed,
      language: 'en-US',
      onDone: () => {
        const nextIdx = verses.findIndex((v) => v.verseNumber === verseNum) + 1;
        if (nextIdx < verses.length) {
          speakVerse(verses[nextIdx].verseNumber);
        } else {
          stopNarration();
          setReadingVerseNum(null);
          showToast('Completed chapter narration');
        }
      },
      onError: () => {
        stopNarration();
      },
    });
  };

  const handleToggleAudio = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });
    }
    if (isAudioPlaying) {
      stopNarration();
    } else {
      setIsAudioPlaying(true);
      const startVerse = readingVerseNum || verses[0]?.verseNumber || 1;
      speakVerse(startVerse);
    }
  };

  const handleChangeSpeed = (newSpeed: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    }
    setAudioSpeed(newSpeed);
    if (isAudioPlaying && readingVerseNum) {
      Speech.stop();
      setTimeout(() => speakVerse(readingVerseNum), 100);
    }
  };

  // Stop narration on unmount
  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  // Stop narration on book or chapter change
  useEffect(() => {
    if (isAudioPlaying) {
      stopNarration();
      setReadingVerseNum(null);
    }
  }, [selectedBook, selectedChapter]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSelectBook = (book: BookInfo) => {
    setSelectedBook(book.name);
    setBookModalVisible(false);
    setSelectedChapter(1);
    setChapterModalVisible(true);
    saveReaderSettings({ lastReadBook: book.name, lastReadChapter: 1 });
  };

  const handleSelectChapter = (ch: number) => {
    setIsLoadingContent(true);
    setSelectedChapter(ch);
    setChapterModalVisible(false);
    saveReaderSettings({ lastReadBook: selectedBook, lastReadChapter: ch });
  };

  const handleVerseTap = (v: { verseNumber: number; text: string }) => {
    setActiveVerse({ number: v.verseNumber, text: v.text });
    const key = `${selectedBook}-${selectedChapter}-${v.verseNumber}`;
    setActiveNoteText(verseNotes[key] || '');
    setVerseActionsModalVisible(true);
  };

  const handleApplyHighlight = (color: string) => {
    if (!activeVerse) return;
    const key = `${selectedBook}-${selectedChapter}-${activeVerse.number}`;
    let next: Record<string, string>;
    if (highlights[key] === color) {
      next = { ...highlights };
      delete next[key];
      setHighlights(next);
      showToast('Highlight removed');
    } else {
      next = { ...highlights, [key]: color };
      setHighlights(next);
      showToast('Verse highlighted');
    }
    AsyncStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next)).catch(() => { });
    setVerseActionsModalVisible(false);
  };

  const handleToggleBookmark = () => {
    if (!activeVerse) return;
    const key = `${selectedBook}-${selectedChapter}-${activeVerse.number}`;
    let nextBookmarks: string[];
    if (bookmarks.includes(key)) {
      nextBookmarks = bookmarks.filter((b) => b !== key);
      setBookmarks(nextBookmarks);
      showToast('Bookmark removed');
    } else {
      nextBookmarks = [...bookmarks, key];
      setBookmarks(nextBookmarks);
      showToast('Verse bookmarked');
    }
    AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(nextBookmarks)).catch(() => { });
    setVerseActionsModalVisible(false);
  };

  const handleSaveVerseNote = () => {
    if (!activeVerse) return;
    const key = `${selectedBook}-${selectedChapter}-${activeVerse.number}`;
    let nextNotes: Record<string, string>;
    if (activeNoteText.trim()) {
      nextNotes = { ...verseNotes, [key]: activeNoteText.trim() };
      setVerseNotes(nextNotes);
      showToast('Study note saved!');
    } else {
      nextNotes = { ...verseNotes };
      delete nextNotes[key];
      setVerseNotes(nextNotes);
    }
    AsyncStorage.setItem(NOTES_KEY, JSON.stringify(nextNotes)).catch(() => { });
    setNoteModalVisible(false);
    setVerseActionsModalVisible(false);
  };

  const handleShareVerse = async () => {
    if (!activeVerse) return;
    try {
      await Share.share({
        message: `"${activeVerse.text}" — ${selectedBook} ${selectedChapter}:${activeVerse.number} (${selectedTranslation}) • via Ekklesia`,
      });
    } catch { }
    setVerseActionsModalVisible(false);
  };

  const recordStreak = async () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const lastDate = await AsyncStorage.getItem(LAST_READ_DATE_KEY);

    let nextStreak = streakDays;
    if (lastDate === yesterday) {
      nextStreak = streakDays + 1;
    } else if (lastDate !== today) {
      nextStreak = Math.max(1, streakDays === 0 ? 1 : streakDays);
    }

    setStreakDays(nextStreak);
    await AsyncStorage.setItem(STREAK_STORAGE_KEY, nextStreak.toString());
    await AsyncStorage.setItem(LAST_READ_DATE_KEY, today);
    return nextStreak;
  };

  const handleTogglePlanReading = async (planId: string, dayIndex: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    }
    let wasMarkedDone = false;
    const updatedPlans = plans.map((p) => {
      if (p.id === planId) {
        const updated = [...p.readings];
        const doneState = !updated[dayIndex].done;
        updated[dayIndex] = { ...updated[dayIndex], done: doneState };
        if (doneState) wasMarkedDone = true;
        return { ...p, readings: updated };
      }
      return p;
    });
    setPlans(updatedPlans);
    await AsyncStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(updatedPlans));
    if (wasMarkedDone) {
      await recordStreak();
      setShowCelebrationModal(true);
    }
    showToast('Plan reading updated!');
  };

  const handleToggleChapterComplete = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });
    }
    const key = `${selectedBook}-${selectedChapter}`;
    const nextSet = new Set(completedChapters);
    if (nextSet.has(key)) {
      nextSet.delete(key);
      setCompletedChapters(nextSet);
      await AsyncStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(Array.from(nextSet)));
      showToast('Chapter marked as unread');
    } else {
      nextSet.add(key);
      setCompletedChapters(nextSet);
      await AsyncStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(Array.from(nextSet)));
      await recordStreak();
      setShowCelebrationModal(true);
    }
  };

  const handleShareQuoteCard = async () => {
    if (!activeVerse) return;
    try {
      await Share.share({
        message: `"${activeVerse.text}" — ${selectedBook} ${selectedChapter}:${activeVerse.number} (${selectedTranslation})\n\nDaily Scripture from Ekklesia Church App`,
        title: `${selectedBook} ${selectedChapter}:${activeVerse.number}`,
      });
      showToast('Verse quote shared!');
    } catch { }
  };

  // Instant Scripture Search
  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (!q.trim() || q.length < 2) {
      setSearchResults([]);
      return;
    }
    const query = q.toLowerCase().trim();
    const hits: any[] = [];
    const seen = new Set<string>();

    // 1. Direct Book Match (e.g. typing "genesis", "romans", "john")
    const matchedBook = ALL_BIBLE_BOOKS.find(
      (b) => b.name.toLowerCase().startsWith(query) || b.name.toLowerCase() === query
    );
    if (matchedBook) {
      hits.push({
        ref: `${matchedBook.name} (Entire Book)`,
        text: `Open the book of ${matchedBook.name} (${matchedBook.chapters} chapters) in the ${matchedBook.testament} Testament.`,
        book: matchedBook.name,
        ch: 1,
        verse: 1,
        isBookJump: true,
      });
      seen.add(`${matchedBook.name}-1-1`);
    }

    // 2. Search Topics (e.g. "peace", "faith", "love", "healing", "strength", "grace")
    for (const [topic, versesList] of Object.entries(TOPICAL_SCRIPTURES)) {
      if (topic.toLowerCase().includes(query) || query.includes(topic.toLowerCase())) {
        for (const v of versesList) {
          const key = `${v.book}-${v.ch}-${v.verse}`;
          if (!seen.has(key)) {
            seen.add(key);
            hits.push({
              ref: v.ref,
              text: v.text,
              book: v.book,
              ch: v.ch,
              verse: v.verse,
            });
          }
        }
      }
    }

    // 3. Search common passages and memory verses
    const sampleSearchPool = [
      { ref: 'John 3:16', text: 'For God so loved the world that He gave His one and only Son, that whoever believes in Him should not perish but have eternal life.', book: 'John', ch: 3, verse: 16 },
      { ref: 'Romans 8:28', text: 'We know that all things work together for good for those who love God, to those who are called according to His purpose.', book: 'Romans', ch: 8, verse: 28 },
      { ref: 'Romans 8:1', text: 'There is therefore now no condemnation to those who are in Christ Jesus.', book: 'Romans', ch: 8, verse: 1 },
      { ref: 'Romans 8:31', text: 'What then shall we say about these things? If God is for us, who can be against us?', book: 'Romans', ch: 8, verse: 31 },
      { ref: 'Romans 8:37', text: 'No, in all these things we are more than conquerors through him who loved us.', book: 'Romans', ch: 8, verse: 37 },
      { ref: 'Psalms 23:1', text: 'Yahweh is my shepherd: I shall lack nothing. He makes me lie down in green pastures.', book: 'Psalms', ch: 23, verse: 1 },
      { ref: 'Psalms 91:1-2', text: 'He who dwells in the secret place of the Most High will rest in the shadow of the Almighty.', book: 'Psalms', ch: 91, verse: 1 },
      { ref: 'Psalms 121:1-2', text: 'I will lift up my eyes to the hills. Where does my help come from? My help comes from Yahweh, who made heaven and earth.', book: 'Psalms', ch: 121, verse: 1 },
      { ref: 'Proverbs 3:5-6', text: 'Trust in Yahweh with all your heart, and don’t lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight.', book: 'Proverbs', ch: 3, verse: 5 },
      { ref: 'Philippians 4:6-7', text: 'Don’t be anxious about anything, but in everything by prayer and petition with thanksgiving, let your requests be made known to God.', book: 'Philippians', ch: 4, verse: 6 },
      { ref: 'Philippians 4:13', text: 'I can do all things through Christ who strengthens me.', book: 'Philippians', ch: 4, verse: 13 },
      { ref: 'Philippians 4:19', text: 'My God will supply every need of yours according to his riches in glory in Christ Jesus.', book: 'Philippians', ch: 4, verse: 19 },
      { ref: 'Isaiah 40:31', text: 'Those who wait for Yahweh will renew their strength; they will mount up with wings like eagles.', book: 'Isaiah', ch: 40, verse: 31 },
      { ref: 'Isaiah 53:5', text: 'He was pierced for our transgressions. He was crushed for our iniquities. The punishment that brought our peace was on him; and by his wounds we are healed.', book: 'Isaiah', ch: 53, verse: 5 },
      { ref: '1 Corinthians 13:4', text: 'Love is patient and is kind; love doesn’t envy. Love doesn’t brag, is not proud.', book: '1 Corinthians', ch: 13, verse: 4 },
      { ref: '1 Corinthians 13:13', text: 'Now faith, hope, and love remain—these three. The greatest of these is love.', book: '1 Corinthians', ch: 13, verse: 13 },
      { ref: 'Matthew 5:14', text: 'You are the light of the world. A city located on a hill cannot be hidden.', book: 'Matthew', ch: 5, verse: 14 },
      { ref: 'Matthew 6:33', text: 'Seek first God’s Kingdom and his righteousness; and all these things will be given to you as well.', book: 'Matthew', ch: 6, verse: 33 },
      { ref: 'Matthew 7:7', text: 'Ask, and it will be given you. Seek, and you will find. Knock, and it will be opened for you.', book: 'Matthew', ch: 7, verse: 7 },
      { ref: 'Hebrews 11:1', text: 'Now faith is assurance of things hoped for, proof of things not seen.', book: 'Hebrews', ch: 11, verse: 1 },
      { ref: 'John 14:6', text: 'Jesus said to him, "I am the way, the truth, and the life. No one comes to the Father, except through me."', book: 'John', ch: 14, verse: 6 },
      { ref: 'John 14:27', text: 'Peace I leave with you. My peace I give to you; not as the world gives, give I to you. Don’t let your heart be troubled.', book: 'John', ch: 14, verse: 27 },
      { ref: 'Galatians 5:22-23', text: 'The fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.', book: 'Galatians', ch: 5, verse: 22 },
      { ref: 'Ephesians 6:10-11', text: 'Be strong in the Lord, and in the strength of his might. Put on the whole armor of God.', book: 'Ephesians', ch: 6, verse: 10 },
      { ref: 'James 1:5', text: 'If any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach.', book: 'James', ch: 1, verse: 5 },
      { ref: 'Revelation 21:4', text: 'He will wipe away every tear from their eyes. Death will be no more; neither will there be mourning, nor crying, nor pain, any more.', book: 'Revelation', ch: 21, verse: 4 },
    ];

    sampleSearchPool.forEach((item) => {
      const key = `${item.book}-${item.ch}-${item.verse}`;
      if (!seen.has(key) && (item.text.toLowerCase().includes(query) || item.ref.toLowerCase().includes(query))) {
        seen.add(key);
        hits.push(item);
      }
    });

    // 4. Search SQLite / cached indexed verses
    try {
      const extraHits = await sqliteBible.searchScripture(query, 12);
      extraHits.forEach((eh) => {
        const key = `${eh.book}-${eh.chapter}-${eh.verse}`;
        if (!seen.has(key)) {
          seen.add(key);
          hits.push({
            ref: `${eh.book} ${eh.chapter}:${eh.verse}`,
            text: eh.text,
            book: eh.book,
            ch: eh.chapter,
            verse: eh.verse,
          });
        }
      });
    } catch { }

    setSearchResults(hits);
  };

  // Determine reader theme colors & typography
  const getThemeBackground = () => {
    switch (readingTheme) {
      case 'white':
        return '#FFFFFF';
      case 'sepia':
        return '#F4ECD8';
      case 'amber':
        return '#241E1A';
      case 'dark':
        return '#171315';
      case 'oled':
        return '#000000';
      case 'ivory':
      default:
        return isDark ? '#1C1317' : '#FAF8F4';
    }
  };

  const getThemeTextColor = () => {
    switch (readingTheme) {
      case 'sepia':
        return '#433422';
      case 'white':
        return '#111827';
      case 'amber':
        return '#F3E8DB';
      case 'dark':
        return '#E8DFE3';
      case 'oled':
        return '#E0DCD6';
      case 'ivory':
      default:
        return colors.textPrimary;
    }
  };

  const getReaderFontFamily = (family: ReaderFont) => {
    switch (family) {
      case 'serif':
        return Platform.OS === 'ios' ? 'Georgia' : 'serif';
      case 'fraunces':
        return 'Fraunces_700Bold';
      case 'dmsans':
        return 'DMSans_400Regular';
      case 'mono':
        return Platform.OS === 'ios' ? 'Menlo' : 'monospace';
      case 'sans':
      default:
        return undefined;
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: getThemeBackground() }]} edges={['top', 'left', 'right']}>
      {/* Toast Alert */}
      {toastMessage && (
        <View style={[styles.toast, { backgroundColor: colors.burgundy }]}>
          <Check size={14} color="#FFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* Main App Bar */}
      <View style={[styles.appBar, { borderBottomColor: colors.borderSubdued }]}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')} style={styles.backButton}>
          <ArrowLeft size={22} color={getThemeTextColor()} />
        </TouchableOpacity>

        {/* Book & Chapter Dropdown */}
        <TouchableOpacity
          style={[styles.bookPickerButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
          onPress={() => setBookModalVisible(true)}
          activeOpacity={0.7}
        >
          <BookOpen size={16} color={colors.burgundy} />
          <Text style={[styles.bookPickerText, { color: getThemeTextColor() }]}>
            {selectedBook} {selectedChapter}
          </Text>
          <ChevronDown size={14} color={getThemeTextColor()} />
        </TouchableOpacity>

        {/* Translation Pill */}
        <TouchableOpacity
          style={[styles.transPill, { borderColor: colors.borderSubdued }]}
          onPress={() => setTranslationModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.transPillText, { color: colors.burgundy }]}>{selectedTranslation}</Text>
        </TouchableOpacity>

        {/* Action Icons */}
        <View style={styles.appBarIcons}>
          {/* AI Spiritual Companion Trigger */}
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: isDark ? 'rgba(197,155,39,0.15)' : 'rgba(197,155,39,0.12)' }]}
            onPress={() => setAiModalVisible(true)}
            activeOpacity={0.7}
          >
            <Sparkles size={18} color={colors.accent} />
          </TouchableOpacity>

          {/* Display Settings */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setSettingsModalVisible(true)}
            activeOpacity={0.7}
          >
            <Type size={18} color={getThemeTextColor()} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Secondary Navigation Segment Tabs */}
      <View style={[styles.segmentContainer, { borderBottomColor: colors.borderSubdued }]}>
        <TouchableOpacity
          style={[styles.segmentTab, activeTab === 'read' && [styles.segmentTabActive, { borderColor: colors.burgundy }]]}
          onPress={() => setActiveTab('read')}
        >
          <Text style={[styles.segmentText, { color: activeTab === 'read' ? colors.burgundy : colors.textSecondary }]}>
            Scripture
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentTab, activeTab === 'search' && [styles.segmentTabActive, { borderColor: colors.burgundy }]]}
          onPress={() => setActiveTab('search')}
        >
          <Search size={14} color={activeTab === 'search' ? colors.burgundy : colors.textSecondary} style={{ marginRight: 4 }} />
          <Text style={[styles.segmentText, { color: activeTab === 'search' ? colors.burgundy : colors.textSecondary }]}>
            Search
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentTab, activeTab === 'plans' && [styles.segmentTabActive, { borderColor: colors.burgundy }]]}
          onPress={() => setActiveTab('plans')}
        >
          <Text style={[styles.segmentText, { color: activeTab === 'plans' ? colors.burgundy : colors.textSecondary }]}>
            Plans
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentTab, activeTab === 'bookmarks' && [styles.segmentTabActive, { borderColor: colors.burgundy }]]}
          onPress={() => setActiveTab('bookmarks')}
        >
          <Text style={[styles.segmentText, { color: activeTab === 'bookmarks' ? colors.burgundy : colors.textSecondary }]}>
            Notes & Saved
          </Text>
        </TouchableOpacity>
      </View>

      {/* TAB 1: SCRIPTURE READER */}
      {activeTab === 'read' && (
        <ScrollView
          ref={readerScrollRef}
          style={[styles.readerScroll, { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' }]}
          contentContainerStyle={styles.readerContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Reading Streak */}
          <View
            style={[
              styles.streakContainer,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubdued,
              },
            ]}
          >
            <View style={styles.streakRow}>
              <View style={[styles.streakIconBox, { backgroundColor: colors.goldLight }]}>
                <Flame size={18} color={colors.goldDark} fill={colors.goldDark} />
              </View>
              <View style={styles.streakInfo}>
                <Text style={[styles.streakTitle, { color: colors.textPrimary }]}>
                  {streakDays} Day Streak
                </Text>
                <Text style={[styles.streakSubtitle, { color: colors.textSecondary }]}>
                  Daily reading habit
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.streakButton,
                {
                  backgroundColor: completedChapters.has(`${selectedBook}-${selectedChapter}`)
                    ? colors.gold
                    : colors.burgundy,
                },
              ]}
              onPress={handleToggleChapterComplete}
              activeOpacity={0.8}
            >
              <CheckCircle2 size={14} color="#FFFFFF" />
              <Text style={styles.streakButtonText}>
                {completedChapters.has(`${selectedBook}-${selectedChapter}`) ? 'Done' : 'Mark Done'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Chapter Heading */}
          <View style={styles.chapterHeading}>
            <Text style={[styles.chapterTitle, { color: getThemeTextColor() }]}>
              {selectedBook} {selectedChapter}
            </Text>
            <Text style={[styles.translationTag, { color: colors.textSecondary }]}>
              {BIBLE_TRANSLATIONS.find((t) => t.id === selectedTranslation)?.name}
            </Text>
          </View>

          {isLoadingContent ? (
            <BibleVersesSkeleton />
          ) : (
            /* Verses Flow */
            <View
              style={styles.versesBlock}
              onLayout={(e) => { versesBlockYRef.current = e.nativeEvent.layout.y; }}
            >
              {verses.map((v, idx) => {
                const verseKey = `${selectedBook}-${selectedChapter}-${v.verseNumber}`;
                const highlightColor = highlights[verseKey];
                const isSaved = bookmarks.includes(verseKey);
                const hasNote = !!verseNotes[verseKey];
                const isCurrentlyReading = readingVerseNum === v.verseNumber;
                const isFocusedVerse = focusVerseNum === v.verseNumber;

                return (
                  <TouchableOpacity
                    key={`${selectedBook}-${selectedChapter}-${v.verseNumber}-${idx}`}
                    activeOpacity={0.7}
                    onPress={() => handleVerseTap(v)}
                    onLayout={(e) => {
                      if (verseOffsetsRef && verseOffsetsRef.current) {
                        verseOffsetsRef.current[v.verseNumber] = e.nativeEvent.layout.y;
                      }
                    }}
                    style={[
                      styles.verseRow,
                      highlightColor && { backgroundColor: highlightColor, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
                      (isCurrentlyReading || isFocusedVerse) && { backgroundColor: 'rgba(197, 155, 39, 0.25)', borderRadius: 6 },
                    ]}
                  >
                    <Text style={[styles.verseNumber, { color: colors.accent }]}>{v.verseNumber}</Text>
                    <Text
                      style={[
                        styles.verseText,
                        {
                          fontSize,
                          lineHeight: lineSpacing,
                          fontFamily: getReaderFontFamily(fontFamily),
                          color: getThemeTextColor(),
                        },
                      ]}
                    >
                      {v.text}
                    </Text>

                    {/* Indicator tags */}
                    <View style={styles.verseIndicators}>
                      {isSaved && <Bookmark size={12} color={colors.burgundy} fill={colors.burgundy} />}
                      {hasNote && <Edit3 size={12} color={colors.accent} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Devotional Journal Link */}
          <TouchableOpacity
            style={[styles.journalNoteButton, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
            onPress={() => router.push('/journal')}
          >
            <Edit3 size={15} color={colors.burgundy} />
            <Text style={[styles.journalNoteButtonText, { color: colors.burgundy }]}>
              Record Reflections on {selectedBook} {selectedChapter} in Journal &gt;
            </Text>
          </TouchableOpacity>

          {/* Chapter Paging Buttons */}
          <View style={styles.chapterPagingRow}>
            <TouchableOpacity
              style={[
                styles.chapterPageBtn,
                { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                selectedChapter <= 1 && { opacity: 0.4 },
              ]}
              disabled={selectedChapter <= 1}
              onPress={() => handleSelectChapter(selectedChapter - 1)}
            >
              <Text style={[styles.chapterPageText, { color: colors.textPrimary }]}>← Previous Chapter</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.chapterPageBtn,
                { backgroundColor: colors.burgundy },
                selectedChapter >= currentBookInfo.chapters && { opacity: 0.4 },
              ]}
              disabled={selectedChapter >= currentBookInfo.chapters}
              onPress={() => handleSelectChapter(selectedChapter + 1)}
            >
              <Text style={[styles.chapterPageText, { color: '#FFF' }]}>Next Chapter →</Text>
            </TouchableOpacity>
          </View>

          <BrandFooter />
        </ScrollView>
      )}

      {/* TAB 2: INSTANT SEARCH */}
      {activeTab === 'search' && (
        <View style={[styles.tabContentContainer, { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' }]}>
          <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}>
            <Search size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search words, peace, love, faith, anxiety..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={handleSearch}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <X size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Suggestions */}
          {searchQuery.length === 0 && (
            <View style={styles.suggestChipsRow}>
              {['Love', 'Grace', 'Faith', 'Peace', 'Strength', 'Light', 'Shepherd'].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={[styles.suggestChip, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
                  onPress={() => handleSearch(chip)}
                >
                  <Text style={[styles.suggestChipText, { color: colors.textPrimary }]}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Devotional Journal Link */}
          <TouchableOpacity
            style={[styles.journalNoteButton, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
            onPress={() => router.push('/journal')}
          >
            <Edit3 size={15} color={colors.burgundy} />
            <Text style={[styles.journalNoteButtonText, { color: colors.burgundy }]}>
              Record Reflections on {selectedBook} {selectedChapter} in Journal &gt;
            </Text>
          </TouchableOpacity>

          {/* Search Hits */}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
            {searchResults.length > 0 ? (
              searchResults.map((item, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.searchHitCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
                  onPress={() => {
                    setSelectedBook(item.book);
                    setSelectedChapter(item.ch);
                    if (item.verse) {
                      setFocusVerseNum(item.verse);
                    }
                    setActiveTab('read');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.searchHitRef, { color: colors.burgundy }]}>{item.ref}</Text>
                  <Text style={[styles.searchHitText, { color: colors.textPrimary }]}>{item.text}</Text>
                </TouchableOpacity>
              ))
            ) : searchQuery.length > 1 ? (
              <EmptyState
                icon={Search}
                title="No Scriptures Found"
                description={`Try searching for different keywords like 'grace', 'hope', or 'walk'.`}
              />
            ) : null}
          </ScrollView>
        </View>
      )}

      {/* TAB 3: READING PLANS */}
      {activeTab === 'plans' && (
        <ScrollView
          style={[styles.tabContentContainer, { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' }]}
          contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
        >
          {plans.map((plan) => {
            const completedDays = plan.readings.filter((r) => r.done).length;
            const progress = Math.round((completedDays / plan.readings.length) * 100);

            return (
              <View key={plan.id} style={[styles.planCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                <View style={styles.planHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.planCategory, { color: colors.accent }]}>{plan.category}</Text>
                    <Text style={[styles.planTitle, { color: colors.textPrimary }]}>{plan.title}</Text>
                  </View>
                  <View style={[styles.planBadge, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.planBadgeText, { color: colors.burgundy }]}>{progress}%</Text>
                  </View>
                </View>

                <Text style={[styles.planDesc, { color: colors.textSecondary }]}>{plan.description}</Text>

                {/* Progress Bar */}
                <View style={[styles.progressBarTrack, { backgroundColor: colors.surface }]}>
                  <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: colors.burgundy }]} />
                </View>

                {/* Daily Checklist */}
                <View style={styles.readingsList}>
                  {plan.readings.map((reading, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.readingItem}
                      onPress={() => handleTogglePlanReading(plan.id, idx)}
                    >
                      {reading.done ? (
                        <CheckCircle2 size={18} color={colors.burgundy} />
                      ) : (
                        <Circle size={18} color={colors.textTertiary} />
                      )}
                      <Text style={[styles.readingDay, { color: colors.textSecondary }]}>Day {reading.day}:</Text>
                      <Text
                        style={[
                          styles.readingPassage,
                          { color: colors.textPrimary },
                          reading.done && { textDecorationLine: 'line-through', opacity: 0.5 },
                        ]}
                      >
                        {reading.passage}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* TAB 4: BOOKMARKS & STUDY NOTES */}
      {activeTab === 'bookmarks' && (
        <ScrollView
          style={[styles.tabContentContainer, { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' }]}
          contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
        >
          <Text style={[styles.sectionHeading, { color: colors.textSecondary }]}>Personal Study Notes ({Object.keys(verseNotes).length})</Text>
          {Object.keys(verseNotes).length > 0 ? (
            Object.entries(verseNotes).map(([key, note]) => (
              <View key={key} style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                <View style={styles.noteCardHeader}>
                  <Text style={[styles.noteCardRef, { color: colors.burgundy }]}>{key.replace(/-/g, ' ')}</Text>
                  <Edit3 size={14} color={colors.accent} />
                </View>
                <Text style={[styles.noteCardText, { color: colors.textPrimary }]}>{note}</Text>
              </View>
            ))
          ) : (
            <EmptyState
              icon={Edit3}
              title="No Study Notes Yet"
              description="Tap any scripture verse while reading and select 'Add Study Note' to record reflections."
            />
          )}

          <Text style={[styles.sectionHeading, { color: colors.textSecondary, marginTop: 24 }]}>Bookmarked Scriptures ({bookmarks.length})</Text>
          {bookmarks.length > 0 ? (
            bookmarks.map((bKey) => (
              <TouchableOpacity
                key={bKey}
                style={[styles.bookmarkRow, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
                onPress={() => {
                  const parts = bKey.split('-');
                  setSelectedBook(parts[0]);
                  setSelectedChapter(parseInt(parts[1], 10));
                  setActiveTab('read');
                }}
              >
                <Bookmark size={16} color={colors.burgundy} fill={colors.burgundy} />
                <Text style={[styles.bookmarkText, { color: colors.textPrimary }]}>
                  {bKey.replace(/-/g, ' ')}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <EmptyState
              icon={Bookmark}
              title="No Bookmarks"
              description="Keep your favorite Bible passages handy by tapping a verse and bookmarking it."
            />
          )}
        </ScrollView>
      )}

      {/* FLOATING AUDIO BIBLE BAR */}
      <View style={[styles.audioBar, { backgroundColor: colors.card, borderTopColor: colors.borderSubdued }]}>
        <TouchableOpacity
          style={[styles.audioPlayBtn, { backgroundColor: colors.burgundy }]}
          onPress={handleToggleAudio}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {isAudioPlaying ? <Pause size={18} color="#FFF" /> : <Play size={18} color="#FFF" style={{ marginLeft: 2 }} />}
        </TouchableOpacity>

        <View style={styles.audioMeta}>
          <Text style={[styles.audioTitle, { color: colors.textPrimary }]}>
            {selectedBook} {selectedChapter} • Audio Narration
          </Text>
          <Text style={[styles.audioStatus, { color: colors.textSecondary }]}>
            {isAudioPlaying ? `Narrating verse ${readingVerseNum || 1}...` : 'Tap play to listen to audio narration'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.audioSpeedBtn, { borderColor: colors.borderSubdued }]}
          onPress={() => {
            const nextSpeed =
              audioSpeed === 1.0 ? 1.25 : audioSpeed === 1.25 ? 1.5 : audioSpeed === 1.5 ? 0.75 : 1.0;
            handleChangeSpeed(nextSpeed);
          }}
        >
          <Text style={[styles.audioSpeedText, { color: colors.burgundy }]}>{audioSpeed}x</Text>
        </TouchableOpacity>
      </View>

      {/* MODAL 1: BOOK SELECTOR (ALL 66 BOOKS) */}
      <Modal visible={bookModalVisible} animationType="slide" transparent onRequestClose={() => setBookModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Select Book</Text>
              <TouchableOpacity onPress={() => setBookModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Old vs New Testament Tabs */}
            <View style={styles.modalTestamentTabs}>
              <TouchableOpacity
                style={[styles.testamentTab, selectedTestament === 'Old' && [styles.testamentTabActive, { backgroundColor: colors.burgundy }]]}
                onPress={() => setSelectedTestament('Old')}
              >
                <Text style={[styles.testamentTabText, { color: selectedTestament === 'Old' ? '#FFF' : colors.textSecondary }]}>
                  Old Testament (39)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.testamentTab, selectedTestament === 'New' && [styles.testamentTabActive, { backgroundColor: colors.burgundy }]]}
                onPress={() => setSelectedTestament('New')}
              >
                <Text style={[styles.testamentTabText, { color: selectedTestament === 'New' ? '#FFF' : colors.textSecondary }]}>
                  New Testament (27)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Books Grid */}
            <ScrollView style={styles.booksScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.booksGrid}>
                {ALL_BIBLE_BOOKS.filter((b) => b.testament === selectedTestament).map((book) => (
                  <TouchableOpacity
                    key={book.name}
                    style={[
                      styles.bookGridItem,
                      { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                      selectedBook === book.name && { borderColor: colors.burgundy, borderWidth: 2 },
                    ]}
                    onPress={() => handleSelectBook(book)}
                  >
                    <Text style={[styles.bookGridName, { color: colors.textPrimary }]}>{book.name}</Text>
                    <Text style={[styles.bookGridChapters, { color: colors.textSecondary }]}>{book.chapters} ch</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: CHAPTER SELECTOR */}
      <Modal visible={chapterModalVisible} animationType="fade" transparent onRequestClose={() => setChapterModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxHeight: '60%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>{selectedBook} Chapters</Text>
              <TouchableOpacity onPress={() => setChapterModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.chaptersGrid}>
              {Array.from({ length: currentBookInfo.chapters }, (_, i) => i + 1).map((ch) => (
                <TouchableOpacity
                  key={ch}
                  style={[
                    styles.chapterGridItem,
                    { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                    selectedChapter === ch && { backgroundColor: colors.burgundy, borderColor: colors.burgundy },
                  ]}
                  onPress={() => handleSelectChapter(ch)}
                >
                  <Text style={[styles.chapterGridNum, { color: selectedChapter === ch ? '#FFF' : colors.textPrimary }]}>
                    {ch}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL 3: TRANSLATION SELECTOR */}
      <Modal visible={translationModalVisible} animationType="fade" transparent onRequestClose={() => setTranslationModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Bible Translations</Text>
              <TouchableOpacity onPress={() => setTranslationModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {BIBLE_TRANSLATIONS.map((trans) => (
              <TouchableOpacity
                key={trans.id}
                style={[
                  styles.translationRow,
                  { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                  selectedTranslation === trans.id && { borderColor: colors.burgundy },
                ]}
                onPress={() => {
                  setSelectedTranslation(trans.id);
                  saveReaderSettings({ selectedTranslation: trans.id });
                  setTranslationModalVisible(false);
                  showToast(`Switched to ${trans.name}`);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.translationName, { color: colors.textPrimary }]}>{trans.name}</Text>
                  <Text style={[styles.translationTagSub, { color: colors.accent }]}>{trans.tag}</Text>
                </View>
                {selectedTranslation === trans.id && <Check size={18} color={colors.burgundy} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* MODAL 4: DISPLAY SETTINGS (Font size, Serif/Sans, Themes) */}
      <Modal visible={settingsModalVisible} animationType="slide" transparent onRequestClose={() => setSettingsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Reader Settings</Text>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Font Size Stepper */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary }]}>FONT SIZE: {fontSize}pt</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={[styles.stepperBtn, { backgroundColor: colors.surface }]}
                onPress={() => {
                  const next = Math.max(13, fontSize - 1);
                  setFontSize(next);
                  saveReaderSettings({ fontSize: next });
                }}
              >
                <Text style={[styles.stepperBtnText, { color: colors.textPrimary }]}>A-</Text>
              </TouchableOpacity>
              <Text style={[styles.stepperVal, { color: colors.textPrimary }]}>{fontSize}</Text>
              <TouchableOpacity
                style={[styles.stepperBtn, { backgroundColor: colors.surface }]}
                onPress={() => {
                  const next = Math.min(26, fontSize + 1);
                  setFontSize(next);
                  saveReaderSettings({ fontSize: next });
                }}
              >
                <Text style={[styles.stepperBtnText, { color: colors.textPrimary }]}>A+</Text>
              </TouchableOpacity>
            </View>

            {/* Line Spacing */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary, marginTop: 14 }]}>LINE SPACING</Text>
            <View style={styles.lineSpacingRow}>
              {[
                { val: 22, label: 'Compact' },
                { val: 26, label: 'Standard' },
                { val: 30, label: 'Relaxed' },
                { val: 34, label: 'Spacious' },
              ].map((spacing) => {
                const isSelected = lineSpacing === spacing.val;
                return (
                  <TouchableOpacity
                    key={spacing.val}
                    style={[
                      styles.spacingOptionBtn,
                      {
                        backgroundColor: isSelected ? colors.burgundy : colors.surface,
                        borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                      },
                    ]}
                    onPress={() => {
                      setLineSpacing(spacing.val);
                      saveReaderSettings({ lineSpacing: spacing.val });
                    }}
                  >
                    <Text
                      style={[
                        styles.spacingOptionText,
                        { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {spacing.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Typography Style */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary, marginTop: 16 }]}>TYPOGRAPHY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeScrollRow}>
              {[
                { id: 'serif', label: 'Literary Serif', sub: 'Georgia' },
                { id: 'sans', label: 'Clean Sans', sub: 'System' },
                { id: 'fraunces', label: 'Display Serif', sub: 'Fraunces' },
                { id: 'dmsans', label: 'Contemporary', sub: 'DM Sans' },
                { id: 'mono', label: 'Study Mono', sub: 'Menlo' },
              ].map((font) => {
                const isSel = fontFamily === font.id;
                return (
                  <TouchableOpacity
                    key={font.id}
                    style={[
                      styles.typeChipBtn,
                      {
                        backgroundColor: isSel ? colors.burgundyLight : colors.surface,
                        borderColor: isSel ? colors.burgundy : colors.borderSubdued,
                      },
                    ]}
                    onPress={() => {
                      setFontFamily(font.id as ReaderFont);
                      saveReaderSettings({ fontFamily: font.id as ReaderFont });
                    }}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        {
                          color: isSel ? colors.burgundy : colors.textPrimary,
                          fontFamily: getReaderFontFamily(font.id as ReaderFont),
                        },
                      ]}
                    >
                      {font.label}
                    </Text>
                    <Text style={[styles.typeChipSub, { color: colors.textTertiary }]}>{font.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Reading Themes */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary, marginTop: 16 }]}>BACKGROUND</Text>
            <View style={styles.themeOptionsGrid}>
              {[
                { id: 'ivory', name: 'Warm Ivory', bg: '#FAF8F4', border: '#DCD4C4', text: '#211B17' },
                { id: 'white', name: 'Crisp White', bg: '#FFFFFF', border: '#E5E5E5', text: '#111827' },
                { id: 'sepia', name: 'Vintage Sepia', bg: '#F4ECD8', border: '#D9CAAE', text: '#433422' },
                { id: 'amber', name: 'Candlelight', bg: '#241E1A', border: '#4E3A32', text: '#F3E8DB' },
                { id: 'dark', name: 'Midnight', bg: '#171315', border: '#4A323B', text: '#E8DFE3' },
                { id: 'oled', name: 'Pitch Black', bg: '#000000', border: '#333333', text: '#E0DCD6' },
              ].map((thm) => {
                const isSel = readingTheme === thm.id;
                return (
                  <TouchableOpacity
                    key={thm.id}
                    style={[
                      styles.themeGridCard,
                      { backgroundColor: thm.bg, borderColor: isSel ? colors.burgundy : thm.border },
                      isSel && { borderWidth: 2.5 },
                    ]}
                    onPress={() => {
                      setReadingTheme(thm.id as ReaderTheme);
                      saveReaderSettings({ readingTheme: thm.id as ReaderTheme });
                    }}
                  >
                    <Text style={[styles.themeGridCardText, { color: thm.text }]}>
                      {thm.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 5: VERSE ACTION SHEET (HIGHLIGHT, NOTE, BOOKMARK, SHARE) */}
      <Modal visible={verseActionsModalVisible} animationType="slide" transparent onRequestClose={() => setVerseActionsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.burgundy }]}>
                {selectedBook} {selectedChapter}:{activeVerse?.number}
              </Text>
              <TouchableOpacity onPress={() => setVerseActionsModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalVerseSnippet, { color: colors.textPrimary }]}>"{activeVerse?.text}"</Text>

            {/* Highlight Palettes */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary }]}>HIGHLIGHT COLOR</Text>
            <View style={styles.paletteRow}>
              {HIGHLIGHT_PALETTES.map((pal) => (
                <TouchableOpacity
                  key={pal.id}
                  style={[styles.paletteCircle, { backgroundColor: pal.color, borderColor: pal.border }]}
                  onPress={() => handleApplyHighlight(pal.color)}
                />
              ))}
            </View>

            {/* Actions Grid */}
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={[styles.actionGridBtn, { backgroundColor: colors.surface }]}
                onPress={() => {
                  setVerseActionsModalVisible(false);
                  setNoteModalVisible(true);
                }}
              >
                <Edit3 size={18} color={colors.burgundy} />
                <Text style={[styles.actionGridText, { color: colors.textPrimary }]}>Study Note</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionGridBtn, { backgroundColor: colors.surface }]} onPress={handleToggleBookmark}>
                <Bookmark size={18} color={colors.burgundy} />
                <Text style={[styles.actionGridText, { color: colors.textPrimary }]}>Bookmark</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionGridBtn, { backgroundColor: colors.goldLight }]}
                onPress={() => {
                  setVerseActionsModalVisible(false);
                  setShowSocialQuoteModal(true);
                }}
              >
                <Sparkles size={18} color={colors.goldDark} />
                <Text style={[styles.actionGridText, { color: colors.goldDark, fontWeight: '700' }]}>Story Card</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionGridBtn, { backgroundColor: colors.surface }]} onPress={handleShareVerse}>
                <Share2 size={18} color={colors.burgundy} />
                <Text style={[styles.actionGridText, { color: colors.textPrimary }]}>Share Verse</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 6: STUDY NOTE EDITOR */}
      <Modal visible={noteModalVisible} animationType="slide" transparent onRequestClose={() => setNoteModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Study Note: {selectedBook} {selectedChapter}:{activeVerse?.number}
              </Text>
              <TouchableOpacity onPress={() => setNoteModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.noteInput, { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: colors.borderSubdued }]}
              placeholder="Write your study notes, prayers, or cross references here..."
              placeholderTextColor={colors.textTertiary}
              value={activeNoteText}
              onChangeText={setActiveNoteText}
              multiline
              autoFocus
            />

            <TouchableOpacity style={[styles.saveNoteBtn, { backgroundColor: colors.burgundy }]} onPress={handleSaveVerseNote}>
              <Text style={styles.saveNoteBtnText}>Save Reflection</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL 8: SOCIAL SCRIPTURE QUOTE CARD GENERATOR (WhatsApp & Instagram) */}
      <Modal visible={showSocialQuoteModal} animationType="slide" transparent onRequestClose={() => setShowSocialQuoteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Sparkles size={18} color={colors.accent} />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Story Scripture Card</Text>
              </View>
              <TouchableOpacity onPress={() => setShowSocialQuoteModal(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Theme Picker */}
            <Text style={[styles.settingLabel, { color: colors.textSecondary }]}>CARD PALETTE</Text>
            <View style={styles.quoteThemeRow}>
              {[
                { id: 'burgundy', label: 'Imperial Wine', bg: '#6A1324', accent: '#C59B27' },
                { id: 'gold', label: 'Golden Glory', bg: '#9E7714', accent: '#FFFFFF' },
                { id: 'midnight', label: 'Midnight Cathedral', bg: '#161014', accent: '#D4AA3A' },
              ].map((thm) => (
                <TouchableOpacity
                  key={thm.id}
                  style={[
                    styles.quoteThemeBtn,
                    { backgroundColor: thm.bg },
                    quoteCardTheme === thm.id && { borderWidth: 2, borderColor: colors.accent },
                  ]}
                  onPress={() => setQuoteCardTheme(thm.id as any)}
                >
                  <Text style={styles.quoteThemeText}>{thm.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Rendered Quote Card Preview */}
            <View
              style={[
                styles.storyQuoteCard,
                {
                  backgroundColor:
                    quoteCardTheme === 'burgundy'
                      ? '#6A1324'
                      : quoteCardTheme === 'gold'
                        ? '#9E7714'
                        : '#161014',
                },
              ]}
            >
              <Text style={styles.quoteCardWatermark}>✝</Text>
              <Text style={styles.quoteMarks}>“</Text>
              <Text style={styles.quoteBodyText}>
                {activeVerse?.text}
              </Text>
              <View style={styles.quoteCardFooter}>
                <View style={styles.quoteBadge}>
                  <Text style={styles.quoteBadgeText}>
                    {selectedBook} {selectedChapter}:{activeVerse?.number} • {selectedTranslation}
                  </Text>
                </View>
                <Text style={styles.quoteBrandText}>EKKLESIA CHURCH</Text>
              </View>
            </View>

            {/* Share Action Buttons */}
            <View style={styles.quoteActionsRow}>
              <TouchableOpacity
                style={[styles.quoteShareBtn, { backgroundColor: '#25D366' }]}
                onPress={handleShareQuoteCard}
              >
                <Share2 size={16} color="#FFFFFF" />
                <Text style={styles.quoteShareBtnText}>Share to WhatsApp / Stories</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 9: CHAPTER COMPLETED CELEBRATION */}
      <Modal visible={showCelebrationModal} transparent animationType="fade">
        <View style={styles.celebrationOverlay}>
          <View style={[styles.celebrationCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <View style={styles.celebrationTrophyBadge}>
              <Trophy size={36} color={colors.gold} />
            </View>
            <Text style={[styles.celebrationTitle, { color: colors.textPrimary }]}>
              Chapter Completed!
            </Text>
            <Text style={[styles.celebrationSubtitle, { color: colors.textSecondary }]}>
              You finished reading {selectedBook} {selectedChapter}. Great job!
            </Text>
            <TouchableOpacity
              style={[styles.celebrationBtn, { backgroundColor: colors.burgundy }]}
              onPress={() => setShowCelebrationModal(false)}
            >
              <Text style={styles.celebrationBtnText}>Continue in Grace</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL 7: AI SCRIPTURE & PRAYER COMPANION */}
      <AiAssistantModal visible={aiModalVisible} onClose={() => setAiModalVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  toast: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 6,
    marginRight: 6,
  },
  bookPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  bookPickerText: {
    fontSize: 15,
    fontWeight: '700',
  },
  transPill: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  transPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  appBarIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 12,
  },
  segmentTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  segmentTabActive: {
    borderBottomWidth: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  readerScroll: {
    flex: 1,
  },
  readerContent: {
    padding: 20,
    paddingBottom: 100,
  },
  dailyVerseCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  dailyVerseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  dailyVerseLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dailyVerseText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 22,
    marginBottom: 6,
  },
  dailyVerseRef: {
    fontSize: 12,
    fontWeight: '700',
  },
  chapterHeading: {
    alignItems: 'center',
    marginBottom: 20,
  },
  chapterTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  translationTag: {
    fontSize: 12,
  },
  versesBlock: {
    marginBottom: 30,
  },
  verseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  verseNumber: {
    fontSize: 11,
    fontWeight: '700',
    marginRight: 8,
    marginTop: 2,
  },
  verseText: {
    flex: 1,
  },
  verseIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 6,
    marginTop: 4,
  },
  chapterPagingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 16,
    marginBottom: 30,
  },
  chapterPageBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  chapterPageText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tabContentContainer: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  suggestChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  suggestChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  suggestChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  searchHitCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  searchHitRef: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  searchHitText: {
    fontSize: 13,
    lineHeight: 20,
  },
  planCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  planCategory: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  planTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  planBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  planBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  planDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  readingsList: {
    gap: 10,
  },
  readingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readingDay: {
    fontSize: 12,
    fontWeight: '600',
  },
  readingPassage: {
    fontSize: 13,
    fontWeight: '500',
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  noteCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  noteCardRef: {
    fontSize: 13,
    fontWeight: '700',
  },
  noteCardText: {
    fontSize: 13,
    lineHeight: 20,
  },
  bookmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  bookmarkText: {
    fontSize: 14,
    fontWeight: '600',
  },
  audioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 12,
  },
  audioPlayBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioMeta: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  audioStatus: {
    fontSize: 11,
    marginTop: 2,
  },
  audioSpeedBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  audioSpeedText: {
    fontSize: 11,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalTestamentTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  testamentTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  testamentTabActive: {},
  testamentTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  booksScroll: {
    maxHeight: 360,
  },
  booksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bookGridItem: {
    width: '31%',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  bookGridName: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  bookGridChapters: {
    fontSize: 10,
    marginTop: 2,
  },
  chaptersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 20,
  },
  chapterGridItem: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  chapterGridNum: {
    fontSize: 14,
    fontWeight: '700',
  },
  translationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  translationName: {
    fontSize: 14,
    fontWeight: '600',
  },
  translationTagSub: {
    fontSize: 11,
    marginTop: 2,
  },
  settingLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  stepperVal: {
    fontSize: 18,
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'center',
  },
  typeToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  lineSpacingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  spacingOptionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacingOptionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  typeScrollRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  typeChipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  typeChipSub: {
    fontSize: 10,
    marginTop: 2,
  },
  themeOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeGridCard: {
    width: '31%',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeGridCardText: {
    fontSize: 11,
    fontWeight: '700',
  },
  themeOptionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOptionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeOptionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  modalVerseSnippet: {
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  paletteRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  paletteCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  actionGridBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    gap: 6,
  },
  actionGridText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noteInput: {
    height: 120,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  saveNoteBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveNoteBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  streakContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 20,
    gap: 12,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakInfo: {
    flex: 1,
  },
  streakTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  streakSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  streakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  streakButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  journalNoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  journalNoteButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quoteThemeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  quoteThemeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  quoteThemeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  storyQuoteCard: {
    borderRadius: 16,
    padding: 24,
    minHeight: 220,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 16,
  },
  quoteCardWatermark: {
    position: 'absolute',
    right: 10,
    bottom: -10,
    fontSize: 100,
    color: 'rgba(255,255,255,0.06)',
    fontWeight: '900',
  },
  quoteMarks: {
    fontSize: 36,
    color: '#C59B27',
    fontWeight: '900',
    lineHeight: 36,
  },
  quoteBodyText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontStyle: 'italic',
    lineHeight: 26,
    marginVertical: 12,
  },
  quoteCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quoteBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  quoteBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  quoteBrandText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  quoteActionsRow: {
    marginTop: 4,
  },
  quoteShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  quoteShareBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  celebrationOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  celebrationCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  celebrationTrophyBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(197, 155, 39, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  celebrationTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  celebrationSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  celebrationBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  celebrationBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
