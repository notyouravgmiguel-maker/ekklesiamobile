import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type JournalCategory = 'sermon' | 'devotional' | 'prayer' | 'gratitude';

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  category: JournalCategory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  sermonId?: string;
  sermonTitle?: string;
  preacher?: string;
  scriptureReference?: string;
  isAnsweredPrayer?: boolean;
  prayerAnsweredDate?: string;
  isSynced: boolean;
}

export const JOURNAL_TEMPLATES: Record<JournalCategory, { title: string; defaultContent: string; tags: string[] }> = {
  sermon: {
    title: 'Sunday Sermon Notes',
    defaultContent: `**Speaker:** Pastor Emmanuel
**Sermon Theme:** Walking in God's Unshakeable Purpose
**Key Scriptures:** Romans 8:28, Jeremiah 29:11

**Core Takeaways:**
1. God orchestrates even confusing seasons for our ultimate spiritual good.
2. Faith is obedience before seeing the full picture.
3. Keep an altar of thanksgiving in every trial.

**My Personal Life Application:**
What will I do differently starting tomorrow morning?`,
    tags: ['#SermonNote', '#SundayService', '#Faith'],
  },
  prayer: {
    title: 'Prayer Request & Intercession',
    defaultContent: `**What I Am Entrusting to God:**
Laying this specific burden at the cross...

**Scripture Promises I Am Standing On:**
Philippians 4:6-7 — "Be anxious for nothing..."
1 Peter 5:7 — "Casting all your anxiety on Him..."

**My Spiritual Stance:**
Remaining steadfast in faith, confident that the Father hears and answers in His perfect timing.`,
    tags: ['#PrayerPetition', '#StandingInFaith'],
  },
  devotional: {
    title: 'Morning Quiet Time with God',
    defaultContent: `**Passage Read Today:**
Psalm 23:1-6 & John 14:27

**What the Holy Spirit Whispered to My Heart:**
The Shepherd provides rest, not exhaustion. True peace is His presence inside the valley.

**My Heart's Response:**
Lord, lead me beside still waters today and grant me wisdom in my family and workplace.`,
    tags: ['#MorningDevotion', '#QuietTime', '#WordAndSpiritt'],
  },
  gratitude: {
    title: 'Daily Thanksgiving & God’s Faithfulness',
    defaultContent: `**3 Specific Blessings Today:**
1. God's breath of life and health this morning.
2. A breakthrough in my work and peace in our home.
3. The fellowship of the church family.

**Memory Verse for Today:**
"Give thanks to the Lord, for He is good; His love endures forever." — Psalm 107:1`,
    tags: ['#Thanksgiving', '#CountYourBlessings'],
  },
};

interface JournalState {
  entries: JournalEntry[];
  selectedCategory: JournalCategory | 'all';
  searchQuery: string;
  isSyncing: boolean;

  // Actions
  loadEntries: () => Promise<void>;
  saveEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt' | 'isSynced'> & { id?: string }) => Promise<JournalEntry>;
  toggleAnsweredPrayer: (id: string) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  setSelectedCategory: (cat: JournalCategory | 'all') => void;
  setSearchQuery: (query: string) => void;
  syncWithCloud: () => Promise<void>;
}

const STORAGE_KEY = '@ekklesia_journal_entries';

const INITIAL_ENTRIES: JournalEntry[] = [
  {
    id: 'entry-1',
    title: 'Divine Purpose & Trusting God in Transitions',
    content: `**Speaker:** Pastor Emmanuel
**Key Scriptures:** Romans 8:28

**Core Takeaways:**
1. God’s sovereignty operates in every valley.
2. Do not interpret God’s silence as His absence.
3. Thanksgiving shifts our perspective from fear to worship.

**My Personal Life Application:**
Spend 10 minutes every morning in stillness thanking God before checking my email.`,
    category: 'sermon',
    tags: ['#SermonNote', '#DivinePurpose', '#Faith'],
    createdAt: new Date(Date.now() - 86400000 * 2).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    updatedAt: '09:45 AM',
    sermonTitle: 'Walking in Divine Purpose',
    preacher: 'Pastor Emmanuel',
    scriptureReference: 'Romans 8:28',
    isSynced: true,
  },
  {
    id: 'entry-2',
    title: 'Family Health Breakthrough',
    content: `**What I Entrusted to God:**
Praying for complete healing and restored health for my mother after her medical tests.

**Scripture Stood Upon:**
Jeremiah 30:17 — "For I will restore health to you and heal you of your wounds, says the Lord."

**Testimony & Answered Date:**
The doctor confirmed the tests came back completely clear! God answered faithfully!`,
    category: 'prayer',
    tags: ['#AnsweredPrayer', '#Testimony', '#GodIsFaithful'],
    createdAt: new Date(Date.now() - 86400000 * 5).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    updatedAt: '07:15 PM',
    scriptureReference: 'Jeremiah 30:17',
    isAnsweredPrayer: true,
    prayerAnsweredDate: 'Answered on Nov 3',
    isSynced: true,
  },
  {
    id: 'entry-3',
    title: 'Peace Over Rising Anxiety',
    content: `**Passage Read Today:**
Philippians 4:6-7

**What God Spoke to Me:**
Peace is not the absence of storms; it is the presence of Jesus standing in the boat.

**My Prayer:**
Lord Jesus, guard my thoughts and fill my heart with Your unshakeable shalom today.`,
    category: 'devotional',
    tags: ['#MorningDevotion', '#Shalom', '#Peace'],
    createdAt: new Date(Date.now() - 86400000).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    updatedAt: '06:30 AM',
    scriptureReference: 'Philippians 4:6-7',
    isSynced: true,
  },
];

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entries: INITIAL_ENTRIES,
      selectedCategory: 'all',
      searchQuery: '',
      isSyncing: false,

      loadEntries: async () => {
        try {
          const stored = await AsyncStorage.getItem(STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              set({ entries: parsed });
            } else if (parsed && parsed.state && Array.isArray(parsed.state.entries)) {
              set({ entries: parsed.state.entries });
            } else if (parsed && Array.isArray(parsed.entries)) {
              set({ entries: parsed.entries });
            }
          }
        } catch (e) {
          console.warn('Failed to load journal entries', e);
        }
      },

      saveEntry: async (entryInput) => {
        const rawEntries = get().entries;
        const entries = Array.isArray(rawEntries) ? rawEntries : INITIAL_ENTRIES;
        const now = new Date();
        const dateStr = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let updatedEntries: JournalEntry[];
        let savedEntry: JournalEntry;

        if (entryInput.id) {
          const existing = entries.find((e) => e.id === entryInput.id);
          savedEntry = {
            ...(existing || { id: entryInput.id, createdAt: dateStr, isSynced: true }),
            ...entryInput,
            updatedAt: timeStr,
            isSynced: true,
          };
          updatedEntries = entries.map((e) => (e.id === entryInput.id ? savedEntry : e));
        } else {
          savedEntry = {
            ...entryInput,
            id: `entry-${Date.now()}`,
            createdAt: dateStr,
            updatedAt: timeStr,
            isSynced: true,
          };
          updatedEntries = [savedEntry, ...entries];
        }

        set({ entries: updatedEntries });
        return savedEntry;
      },

      toggleAnsweredPrayer: async (id: string) => {
        const rawEntries = get().entries;
        const entries = Array.isArray(rawEntries) ? rawEntries : INITIAL_ENTRIES;
        const nowStr = new Date().toLocaleDateString([], { month: 'short', day: 'numeric' });
        const updated = entries.map((e) => {
          if (e.id === id) {
            const nextAnswered = !e.isAnsweredPrayer;
            return {
              ...e,
              isAnsweredPrayer: nextAnswered,
              prayerAnsweredDate: nextAnswered ? `Answered on ${nowStr}` : undefined,
              tags: nextAnswered
                ? Array.from(new Set([...(e.tags || []), '#AnsweredPrayer', '#Testimony']))
                : (e.tags || []).filter((t) => t !== '#AnsweredPrayer' && t !== '#Testimony'),
            };
          }
          return e;
        });

        set({ entries: updated });
      },

      deleteEntry: async (id: string) => {
        const rawEntries = get().entries;
        const entries = Array.isArray(rawEntries) ? rawEntries : INITIAL_ENTRIES;
        set({ entries: entries.filter((e) => e.id !== id) });
      },

      setSelectedCategory: (cat) => set({ selectedCategory: cat }),
      setSearchQuery: (query) => set({ searchQuery: query }),

      syncWithCloud: async () => {
        set({ isSyncing: true });
        await new Promise((res) => setTimeout(res, 900));
        set((state) => ({
          isSyncing: false,
          entries: state.entries.map((e) => ({ ...e, isSynced: true })),
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ entries: state.entries } as any),
    }
  )
);
