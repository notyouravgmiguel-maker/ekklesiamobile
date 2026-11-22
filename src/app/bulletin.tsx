import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Modal,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Download,
  Share2,
  BookOpen,
  Clock,
  Quote,
  Sparkles,
  FileText,
  Check,
  X,
  Edit3,
} from 'lucide-react-native';
import { useAppTheme } from '../theme/ThemeContext';
import { mockBulletin } from '../mock/bulletin';
import { useLiveBulletinStore } from '../store/liveStores';
import { BrandFooter } from '../components/common/BrandFooter';

export default function BulletinScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const { bulletin, fetchBulletin } = useLiveBulletinStore();

  useEffect(() => {
    fetchBulletin();
  }, [fetchBulletin]);

  const currentBulletin = bulletin || mockBulletin;

  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [personalNotesModal, setPersonalNotesModal] = useState(false);
  const [userNote, setUserNote] = useState('Pastor Tunde emphasized that waiting seasons are not wasted seasons. God is fashioning character for the assignment.');
  const [noteSaved, setNoteSaved] = useState(false);

  const handleDownloadPdf = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    }, 1200);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: `Ekklesia Sunday Bulletin - ${currentBulletin.dateStr}`,
        message: `Ekklesia Sunday Bulletin (${currentBulletin.dateStr}):\nTheme: "${currentBulletin.theme}"\nMemory Verse: ${currentBulletin.memoryVerse.reference}\nRead full bulletin in the app.`,
      });
    } catch {}
  };

  const handleSaveNote = () => {
    setNoteSaved(true);
    setTimeout(() => {
      setNoteSaved(false);
      setPersonalNotesModal(false);
    }, 800);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { maxWidth: isTablet ? 760 : '100%', alignSelf: 'center', width: '100%' }]}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Church Bulletin</Text>

        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={handleDownloadPdf}
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          >
            {downloaded ? (
              <Check size={18} color="#2E7D32" />
            ) : (
              <Download size={18} color={colors.textPrimary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleShare}
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued, marginLeft: 8 }]}
          >
            <Share2 size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {downloaded && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Bulletin PDF &amp; Study Outlines saved to local downloads
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* Cover Card */}
        <View style={[styles.coverCard, { backgroundColor: colors.burgundy }]}>
          <Text style={styles.coverDate}>{currentBulletin.dateStr.toUpperCase()}</Text>
          <Text style={styles.coverTheme}>"{currentBulletin.theme}"</Text>
          <View style={styles.coverPill}>
            <Text style={styles.coverPillText}>OFFICIAL ORDER OF WORSHIP</Text>
          </View>
        </View>

        {/* Memory Verse Box */}
        <View style={[styles.verseCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.verseHeaderRow}>
            <Quote size={20} color={colors.goldDark} />
            <Text style={[styles.verseCardTitle, { color: colors.goldDark }]}>MEMORY VERSE</Text>
          </View>
          <Text style={[styles.verseText, { color: colors.textPrimary }]}>
            "{currentBulletin.memoryVerse.text}"
          </Text>
          <Text style={[styles.verseRef, { color: colors.burgundy }]}>
            — {currentBulletin.memoryVerse.reference}
          </Text>

          {/* Quick open in Bible */}
          <TouchableOpacity
            style={styles.bibleQuickBtn}
            onPress={() => router.push('/bible')}
          >
            <BookOpen size={13} color={colors.goldDark} />
            <Text style={[styles.bibleQuickText, { color: colors.goldDark }]}>
              Read Romans 8 in Ekklesia Bible &gt;
            </Text>
          </TouchableOpacity>
        </View>

        {/* Pastoral Word */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.sectionHeaderRow}>
            <BookOpen size={18} color={colors.burgundy} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>From the Pastor's Heart</Text>
          </View>
          <Text style={[styles.pastoralText, { color: colors.textSecondary }]}>
            {currentBulletin.pastoralWord}
          </Text>
        </View>

        {/* Order of Service */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.sectionHeaderRow}>
            <Clock size={18} color={colors.burgundy} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Order of Service</Text>
          </View>

          <View style={styles.timeline}>
            {currentBulletin.orderOfService.map((item, idx) => (
              <View key={idx} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <Text style={[styles.timelineTime, { color: colors.burgundy }]}>{item.time}</Text>
                  <View style={[styles.timelineDot, { backgroundColor: colors.gold }]} />
                  {idx < currentBulletin.orderOfService.length - 1 && (
                    <View style={[styles.timelineLine, { backgroundColor: colors.borderSubdued }]} />
                  )}
                </View>
                <View style={styles.timelineRight}>
                  <Text style={[styles.activityName, { color: colors.textPrimary }]}>{item.activity}</Text>
                  <Text style={[styles.leaderName, { color: colors.textSecondary }]}>{item.leader}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Sermon Outline & Notes */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.sectionHeaderRow}>
            <FileText size={18} color={colors.burgundy} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Sermon Outline</Text>
          </View>
          <Text style={[styles.outlineTheme, { color: colors.goldDark }]}>
            {currentBulletin.sermonOutline.title}
          </Text>
          <View style={styles.pointsList}>
            {currentBulletin.sermonOutline.points.map((pt, i) => (
              <Text key={i} style={[styles.outlinePoint, { color: colors.textSecondary }]}>
                {pt}
              </Text>
            ))}
          </View>

          {/* User's personal saved notes preview */}
          {userNote ? (
            <View style={[styles.notePreviewBox, { backgroundColor: colors.cardSecondary }]}>
              <Text style={[styles.notePreviewLabel, { color: colors.burgundy }]}>MY PERSONAL NOTES:</Text>
              <Text style={[styles.notePreviewText, { color: colors.textPrimary }]}>{userNote}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.addNoteBtn, { borderColor: colors.borderSubdued }]}
            onPress={() => setPersonalNotesModal(true)}
          >
            <Edit3 size={15} color={colors.burgundy} />
            <Text style={[styles.addNoteBtnText, { color: colors.burgundy }]}>
              {userNote ? 'Edit My Bulletin Notes' : 'Take Personal Notes'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Announcements */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.sectionHeaderRow}>
            <Sparkles size={18} color={colors.goldDark} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Announcements</Text>
          </View>
          {currentBulletin.announcements.map((ann, i) => (
            <View key={i} style={styles.annItem}>
              <View style={[styles.bulletDot, { backgroundColor: colors.burgundy }]} />
              <Text style={[styles.annText, { color: colors.textSecondary }]}>{ann}</Text>
            </View>
          ))}
        </View>

        {/* Prayer Points */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 12 }]}>
            Weekly Intercessory Focus
          </Text>
          {currentBulletin.prayerPoints.map((pp, i) => (
            <View key={i} style={styles.annItem}>
              <View style={[styles.bulletDot, { backgroundColor: colors.gold }]} />
              <Text style={[styles.annText, { color: colors.textSecondary }]}>{pp}</Text>
            </View>
          ))}
        </View>

        <BrandFooter style={{ marginTop: 10 }} />
      </ScrollView>

      {/* Note Modal */}
      <Modal visible={personalNotesModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, maxWidth: isTablet ? 600 : '100%', alignSelf: 'center', width: '100%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Bulletin Notes</Text>
              <TouchableOpacity onPress={() => setPersonalNotesModal(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <TextInput
              multiline
              value={userNote}
              onChangeText={setUserNote}
              placeholder="Record sermon takeaways, scriptures, and divine revelations..."
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.modalInput,
                { color: colors.textPrimary, borderColor: colors.borderSubdued, backgroundColor: colors.background },
              ]}
            />
            <TouchableOpacity
              style={[styles.modalSaveBtn, { backgroundColor: colors.burgundy }]}
              onPress={handleSaveNote}
            >
              {noteSaved ? (
                <Text style={styles.modalSaveBtnText}>✓ Saved to Bulletin!</Text>
              ) : (
                <Text style={styles.modalSaveBtnText}>Save Notes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
  },
  coverCard: {
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  coverDate: {
    color: '#E8C59A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  coverTheme: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  coverPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  coverPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  verseCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  verseHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  verseCardTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  verseText: {
    fontSize: 15,
    lineHeight: 24,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  verseRef: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  bibleQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  bibleQuickText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  pastoralText: {
    fontSize: 14,
    lineHeight: 22,
  },
  timeline: {
    marginTop: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 52,
  },
  timelineLeft: {
    width: 80,
    alignItems: 'flex-start',
    position: 'relative',
  },
  timelineTime: {
    fontSize: 12,
    fontWeight: '700',
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    right: 12,
    top: 4,
  },
  timelineLine: {
    width: 2,
    position: 'absolute',
    right: 15,
    top: 14,
    bottom: 0,
  },
  timelineRight: {
    flex: 1,
    paddingLeft: 6,
    paddingBottom: 16,
  },
  activityName: {
    fontSize: 14,
    fontWeight: '600',
  },
  leaderName: {
    fontSize: 12,
    marginTop: 2,
  },
  outlineTheme: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  pointsList: {
    gap: 6,
    marginBottom: 14,
  },
  outlinePoint: {
    fontSize: 13,
    lineHeight: 20,
  },
  notePreviewBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  notePreviewLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  notePreviewText: {
    fontSize: 13,
    lineHeight: 18,
  },
  addNoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  addNoteBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  annItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  annText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalInput: {
    height: 140,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    textAlignVertical: 'top',
    marginBottom: 18,
  },
  modalSaveBtn: {
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
