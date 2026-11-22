import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Plus,
  Search,
  CloudCheck,
  BookOpen,
  Tag,
  Calendar,
  Trash2,
  Share2,
  X,
  Check,
  Bookmark,
  Sparkles,
  FileEdit,
  HandHeart,
  Sun,
  Flame,
  CheckCircle2,
  Award,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/ThemeContext';
import {
  useJournalStore,
  JournalEntry,
  JournalCategory,
  JOURNAL_TEMPLATES,
} from '../../store/useJournalStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const CATEGORIES: { id: JournalCategory | 'all'; label: string; icon: any }[] = [
  { id: 'all', label: 'All Notes', icon: FileEdit },
  { id: 'sermon', label: 'Sermon Notes', icon: BookOpen },
  { id: 'prayer', label: 'Prayer & Testimonies', icon: HandHeart },
  { id: 'devotional', label: 'Quiet Time', icon: Sun },
  { id: 'gratitude', label: 'Thanksgiving', icon: Flame },
];

export default function JournalScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 20) + 8;

  const {
    entries,
    selectedCategory,
    searchQuery,
    isSyncing,
    loadEntries,
    saveEntry,
    deleteEntry,
    toggleAnsweredPrayer,
    setSelectedCategory,
    setSearchQuery,
    syncWithCloud,
  } = useJournalStore();

  const [activeEditorEntry, setActiveEditorEntry] = useState<Partial<JournalEntry> | null>(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editorCategory, setEditorCategory] = useState<JournalCategory>('sermon');
  const [editorScripture, setEditorScripture] = useState('');
  const [editorPreacher, setEditorPreacher] = useState('');
  const [editorTagInput, setEditorTagInput] = useState('');
  const [editorTags, setEditorTags] = useState<string[]>([]);
  const [saveSuccessToast, setSaveSuccessToast] = useState(false);

  useEffect(() => {
    loadEntries();
  }, []);

  const openNewEntryWithTemplate = (cat: JournalCategory) => {
    const tmpl = JOURNAL_TEMPLATES[cat];
    setActiveEditorEntry({});
    setEditorTitle(tmpl.title);
    setEditorContent(tmpl.defaultContent);
    setEditorCategory(cat);
    setEditorScripture('');
    setEditorPreacher(cat === 'sermon' ? 'Pastor Emmanuel' : '');
    setEditorTags(tmpl.tags);
  };

  const openEditEntryModal = (entry: JournalEntry) => {
    setActiveEditorEntry(entry);
    setEditorTitle(entry.title);
    setEditorContent(entry.content);
    setEditorCategory(entry.category);
    setEditorScripture(entry.scriptureReference || '');
    setEditorPreacher(entry.preacher || '');
    setEditorTags(entry.tags || []);
  };

  const handleAddTag = () => {
    if (!editorTagInput.trim()) return;
    const tag = editorTagInput.trim().startsWith('#')
      ? editorTagInput.trim()
      : `#${editorTagInput.trim()}`;
    if (!editorTags.includes(tag)) {
      setEditorTags([...editorTags, tag]);
    }
    setEditorTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditorTags(editorTags.filter((t) => t !== tagToRemove));
  };

  const handleSave = async () => {
    if (!editorTitle.trim() && !editorContent.trim()) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }

    await saveEntry({
      id: activeEditorEntry?.id,
      title: editorTitle.trim() || 'Untitled Reflection',
      content: editorContent.trim(),
      category: editorCategory,
      scriptureReference: editorScripture.trim() || undefined,
      preacher: editorPreacher.trim() || undefined,
      tags: editorTags,
      isAnsweredPrayer: activeEditorEntry?.isAnsweredPrayer,
      prayerAnsweredDate: activeEditorEntry?.prayerAnsweredDate,
    });

    setSaveSuccessToast(true);
    setTimeout(() => {
      setSaveSuccessToast(false);
      setActiveEditorEntry(null);
    }, 700);
  };

  const handleToggleAnswered = async (entry: JournalEntry) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    await toggleAnsweredPrayer(entry.id);
  };

  const entryList = Array.isArray(entries) ? entries : [];
  const filteredEntries = entryList.filter((item) => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.content && item.content.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (Array.isArray(item.tags) && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCat && matchesSearch;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header - moved down to clear status bar/notch/dynamic island */}
      <View style={[styles.header, { borderBottomColor: colors.borderSubdued, paddingTop: topPadding }]}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Journal</Text>

        <TouchableOpacity
          onPress={() => openNewEntryWithTemplate('sermon')}
          style={[styles.newBtn, { backgroundColor: colors.burgundy }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Plus size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Quick Templates */}
      <View style={styles.templatesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.templatesScrollView}
          contentContainerStyle={styles.templatesRow}
        >
          {[
            { id: 'sermon', label: 'Sermon', icon: BookOpen },
            { id: 'prayer', label: 'Prayer', icon: HandHeart },
            { id: 'devotional', label: 'Quiet Time', icon: Sun },
            { id: 'gratitude', label: 'Thanks', icon: Flame },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.templateCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
                onPress={() => openNewEntryWithTemplate(t.id as JournalCategory)}
              >
                <View style={[styles.templateIconBox, { backgroundColor: colors.goldLight }]}>
                  <Icon size={18} color={colors.goldDark} />
                </View>
                <Text style={[styles.templateCardText, { color: colors.textPrimary }]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Search size={16} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search entries..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Journal Entries Feed */}
      <ScrollView
        style={styles.entriesList}
        contentContainerStyle={[
          styles.entriesContainer,
          { maxWidth: isTablet ? 760 : '100%', alignSelf: 'center', width: '100%' },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredEntries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FileEdit size={44} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Journal Entries Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Tap one of the quick templates above to begin capturing what God is speaking to you.
            </Text>
          </View>
        ) : (
          filteredEntries.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              style={[
                styles.entryCard,
                {
                  backgroundColor: colors.card,
                  borderColor: entry.isAnsweredPrayer ? '#C59B27' : colors.borderSubdued,
                },
              ]}
              onPress={() => openEditEntryModal(entry)}
              activeOpacity={0.8}
            >
              {/* Card Header Meta */}
              <View style={styles.entryTopRow}>
                <View style={styles.entryMetaLeft}>
                  <Text style={[styles.entryCategoryBadge, { color: colors.goldDark }]}>
                    {entry.category.toUpperCase()}
                  </Text>
                  {entry.scriptureReference && (
                    <Text style={[styles.entryScripture, { color: colors.burgundy }]}>
                      • {entry.scriptureReference}
                    </Text>
                  )}
                  {entry.preacher && (
                    <Text style={[styles.entryScripture, { color: colors.textSecondary }]}>
                      • {entry.preacher}
                    </Text>
                  )}
                </View>

                <View style={styles.entryMetaRight}>
                  {entry.isAnsweredPrayer ? (
                    <View style={styles.answeredBadge}>
                      <Award size={13} color="#C59B27" />
                      <Text style={styles.answeredBadgeText}>ANSWERED</Text>
                    </View>
                  ) : null}
                  <Text style={[styles.entryDate, { color: colors.textTertiary }]}>
                    {entry.createdAt}
                  </Text>
                </View>
              </View>

              <Text style={[styles.entryTitle, { color: colors.textPrimary }]}>{entry.title}</Text>
              
              <Text style={[styles.entryContentPreview, { color: colors.textSecondary }]} numberOfLines={4}>
                {entry.content.replace(/\*\*/g, '')}
              </Text>

              {/* Bottom Row: Tags + Answered Button for Prayer */}
              <View style={styles.cardBottomRow}>
                <View style={styles.entryTagsRow}>
                  {entry.tags.map((t, idx) => (
                    <View
                      key={idx}
                      style={[styles.tagChip, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
                    >
                      <Text style={[styles.tagText, { color: colors.textSecondary }]}>{t}</Text>
                    </View>
                  ))}
                </View>

                {entry.category === 'prayer' && (
                  <TouchableOpacity
                    style={[
                      styles.toggleAnsweredBtn,
                      {
                        backgroundColor: entry.isAnsweredPrayer ? colors.goldLight : colors.surface,
                        borderColor: entry.isAnsweredPrayer ? colors.gold : colors.borderSubdued,
                      },
                    ]}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleToggleAnswered(entry);
                    }}
                  >
                    <CheckCircle2
                      size={13}
                      color={entry.isAnsweredPrayer ? colors.goldDark : colors.textTertiary}
                    />
                    <Text
                      style={[
                        styles.toggleAnsweredBtnText,
                        { color: entry.isAnsweredPrayer ? colors.goldDark : colors.textSecondary },
                      ]}
                    >
                      {entry.isAnsweredPrayer ? 'God Answered ✓' : 'Mark Answered'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Editor Modal */}
      <Modal visible={activeEditorEntry !== null} animationType="slide">
        <SafeAreaView style={[styles.editorContainer, { backgroundColor: colors.background }]}>
          {/* Editor Header - moved down to clear topbar/notch */}
          <View style={[styles.editorHeader, { borderBottomColor: colors.borderSubdued, paddingTop: topPadding }]}>
            <TouchableOpacity
              onPress={() => setActiveEditorEntry(null)}
              style={[styles.backBtn, { backgroundColor: colors.surface }]}
            >
              <X size={20} color={colors.textPrimary} />
            </TouchableOpacity>

            <Text style={[styles.editorHeaderTitle, { color: colors.textPrimary }]}>
              {activeEditorEntry?.id ? 'Edit Journal Note' : 'New Journal Note'}
            </Text>

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveNoteBtn, { backgroundColor: colors.burgundy }]}
            >
              {saveSuccessToast ? (
                <Check size={16} color="#FFFFFF" />
              ) : (
                <Text style={styles.saveNoteBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.editorScroll} contentContainerStyle={styles.editorContentWrap}>
            {/* Title Input */}
            <TextInput
              style={[styles.editorTitleInput, { color: colors.textPrimary }]}
              placeholder="Title or Topic..."
              placeholderTextColor={colors.textTertiary}
              value={editorTitle}
              onChangeText={setEditorTitle}
            />

            {/* Scripture & Preacher Meta Inputs */}
            <View style={styles.metaFieldsRow}>
              <View style={[styles.metaFieldBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                <BookOpen size={14} color={colors.goldDark} />
                <TextInput
                  style={[styles.metaFieldInput, { color: colors.textPrimary }]}
                  placeholder="Scripture reference..."
                  placeholderTextColor={colors.textTertiary}
                  value={editorScripture}
                  onChangeText={setEditorScripture}
                />
              </View>

              {editorCategory === 'sermon' && (
                <View style={[styles.metaFieldBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                  <TextInput
                    style={[styles.metaFieldInput, { color: colors.textPrimary }]}
                    placeholder="Speaker / Preacher..."
                    placeholderTextColor={colors.textTertiary}
                    value={editorPreacher}
                    onChangeText={setEditorPreacher}
                  />
                </View>
              )}
            </View>

            {/* Category Selector */}
            <View style={styles.editorCategoryRow}>
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                const isSelected = editorCategory === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.editorCategoryPill,
                      {
                        backgroundColor: isSelected ? colors.goldLight : colors.surface,
                        borderColor: isSelected ? colors.gold : colors.borderSubdued,
                      },
                    ]}
                    onPress={() => setEditorCategory(cat.id as JournalCategory)}
                  >
                    <Text
                      style={[
                        styles.editorCategoryPillText,
                        { color: isSelected ? colors.goldDark : colors.textSecondary },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Main Content Body */}
            <TextInput
              style={[
                styles.editorContentInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.card,
                  borderColor: colors.borderSubdued,
                },
              ]}
              placeholder="Record your revelations, sermon points, or personal prayers..."
              placeholderTextColor={colors.textTertiary}
              value={editorContent}
              onChangeText={setEditorContent}
              multiline
              textAlignVertical="top"
            />

            {/* Tags Input & Chips */}
            <View style={styles.tagsManagerWrap}>
              <View style={styles.tagsInputRow}>
                <Tag size={16} color={colors.textTertiary} />
                <TextInput
                  style={[styles.tagInputField, { color: colors.textPrimary }]}
                  placeholder="Add a #tag..."
                  placeholderTextColor={colors.textTertiary}
                  value={editorTagInput}
                  onChangeText={setEditorTagInput}
                  onSubmitEditing={handleAddTag}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={[styles.addTagBtn, { backgroundColor: colors.surface }]}
                  onPress={handleAddTag}
                >
                  <Text style={[styles.addTagBtnText, { color: colors.textPrimary }]}>Add</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.editorTagsList}>
                {editorTags.map((tag, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.editorTagChip, { backgroundColor: colors.surface }]}
                    onPress={() => handleRemoveTag(tag)}
                  >
                    <Text style={[styles.editorTagChipText, { color: colors.textSecondary }]}>
                      {tag} ✕
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Delete Option */}
            {activeEditorEntry?.id && (
              <TouchableOpacity
                style={styles.deleteNoteBtn}
                onPress={async () => {
                  await deleteEntry(activeEditorEntry.id!);
                  setActiveEditorEntry(null);
                }}
              >
                <Trash2 size={16} color="#D32F2F" />
                <Text style={styles.deleteNoteText}>Delete Note</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    marginLeft: 12,
  },
  newBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templatesWrapper: {
    height: 64,
    maxHeight: 64,
    minHeight: 64,
    flexShrink: 0,
    flexGrow: 0,
    marginBottom: 6,
    overflow: 'hidden',
  },
  templatesScrollView: {
    flexGrow: 0,
    flexShrink: 0,
    height: 64,
    maxHeight: 64,
  },
  templatesRow: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 10,
    alignItems: 'center',
    flexDirection: 'row',
    height: 64,
  },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    height: 48,
    maxHeight: 48,
    gap: 8,
    flexShrink: 0,
  },
  templateIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateCardText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchBarWrap: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  entriesList: {
    flex: 1,
  },
  entriesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 12,
  },
  entryCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  entryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryMetaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  entryCategoryBadge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  entryScripture: {
    fontSize: 11,
    fontWeight: '700',
  },
  entryMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  answeredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(197, 155, 39, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  answeredBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#9E7714',
    letterSpacing: 0.5,
  },
  entryDate: {
    fontSize: 11,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  entryContentPreview: {
    fontSize: 13,
    lineHeight: 20,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  entryTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  toggleAnsweredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    marginLeft: 8,
  },
  toggleAnsweredBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  editorContainer: {
    flex: 1,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  editorHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  saveNoteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNoteBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  editorScroll: {
    flex: 1,
  },
  editorContentWrap: {
    padding: 16,
    gap: 14,
  },
  editorTitleInput: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  metaFieldsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metaFieldBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    gap: 6,
  },
  metaFieldInput: {
    flex: 1,
    fontSize: 12,
  },
  editorCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  editorCategoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  editorCategoryPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  editorContentInput: {
    minHeight: 240,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    lineHeight: 22,
  },
  tagsManagerWrap: {
    gap: 8,
  },
  tagsInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagInputField: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: 12,
    fontSize: 12,
  },
  addTagBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addTagBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  editorTagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  editorTagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editorTagChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  deleteNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    marginTop: 20,
  },
  deleteNoteText: {
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '700',
  },
});
