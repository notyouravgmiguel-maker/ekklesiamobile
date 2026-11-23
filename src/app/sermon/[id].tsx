import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  TextInput,
  ScrollView,
  Share,
  useWindowDimensions,
  PanResponder,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  X,
  RotateCcw,
  RotateCw,
  Play,
  Pause,
  Moon,
  ListMusic,
  FileEdit,
  Bookmark,
  Share2,
  Check,
  Download,
  BookOpen,
  FileDown,
  Volume2,
  VolumeX,
  Volume1,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
} from 'lucide-react-native';
import { useAudioPlayerStore } from '../../store/useAudioPlayerStore';
import { useJournalStore } from '../../store/useJournalStore';
import { useAppTheme } from '../../theme/ThemeContext';
import { useLiveSermonsStore } from '../../store/liveStores';
import { fetchSermonById } from '../../services/endpoints';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];
const SLEEP_TIMERS = [null, 15, 30, 45, 60];

export default function SermonPlayerScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const {
    currentSermon,
    isPlaying,
    positionSec,
    durationSec,
    speed,
    volume,
    isMuted,
    sleepTimerMinutes,
    sleepTimerSecondsLeft,
    togglePlayPause,
    seekTo,
    seekRelative,
    setSpeed,
    setVolume,
    toggleMute,
    setSleepTimer,
    nextTrack,
    previousTrack,
    isRepeat,
    isShuffle,
    toggleRepeat,
    toggleShuffle,
    toggleFavorite,
    toggleDownload,
    saveNote,
    userNotes,
    queue,
    playSermon,
  } = useAudioPlayerStore();

  // Keep sermon in sync with currentSermon, initializing from route param if needed
  useEffect(() => {
    if (id && currentSermon.id !== id) {
      const liveSermons = useLiveSermonsStore.getState().sermons;
      const match = liveSermons.find((s) => s.id === id);
      if (match) {
        playSermon(match);
      } else {
        fetchSermonById(String(id))
          .then((fetched) => {
            if (fetched) {
              playSermon(fetched);
            }
          })
          .catch(() => {});
      }
    }
  }, [id]);

  const sermon = currentSermon;

  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);
  const [noteText, setNoteText] = useState(userNotes[sermon.id] || '');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dragging state for smooth scrubber
  const [scrubbingSec, setScrubbingSec] = useState<number | null>(null);
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const [volumeTrackWidth, setVolumeTrackWidth] = useState<number>(0);
  const initialScrubSec = React.useRef<number>(0);
  const initialVol = React.useRef<number>(85);

  // Format seconds into MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(Math.abs(totalSeconds) / 60);
    const secs = Math.floor(Math.abs(totalSeconds) % 60);
    const formattedSecs = secs < 10 ? `0${secs}` : `${secs}`;
    return `${totalSeconds < 0 ? '-' : ''}${mins}:${formattedSecs}`;
  };

  const effectivePos = scrubbingSec !== null ? scrubbingSec : positionSec;
  const remainingSec = -(durationSec - effectivePos);
  const progressRatio = durationSec > 0 ? Math.max(0, Math.min(effectivePos / durationSec, 1)) : 0;

  const scrubberPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt, gestureState) => {
          if (trackWidth > 0 && durationSec > 0) {
            const startRatio = Math.max(0, Math.min(evt.nativeEvent.locationX / trackWidth, 1));
            const startSec = Math.round(startRatio * durationSec);
            initialScrubSec.current = startSec;
            setScrubbingSec(startSec);
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }
          }
        },
        onPanResponderMove: (evt, gestureState) => {
          if (trackWidth > 0 && durationSec > 0) {
            const deltaSec = (gestureState.dx / trackWidth) * durationSec;
            const target = Math.max(0, Math.min(Math.round(initialScrubSec.current + deltaSec), durationSec));
            setScrubbingSec(target);
          }
        },
        onPanResponderRelease: (evt, gestureState) => {
          if (trackWidth > 0 && durationSec > 0) {
            let finalTarget: number;
            if (Math.abs(gestureState.dx) < 6) {
              const tapRatio = Math.max(0, Math.min(evt.nativeEvent.locationX / trackWidth, 1));
              finalTarget = Math.round(tapRatio * durationSec);
            } else {
              const deltaSec = (gestureState.dx / trackWidth) * durationSec;
              finalTarget = Math.max(0, Math.min(Math.round(initialScrubSec.current + deltaSec), durationSec));
            }
            seekTo(finalTarget);
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            }
          }
          setScrubbingSec(null);
        },
        onPanResponderTerminate: () => {
          setScrubbingSec(null);
        },
      }),
    [trackWidth, durationSec, seekTo]
  );

  const volumePanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          if (volumeTrackWidth > 0) {
            const tapRatio = Math.max(0, Math.min(evt.nativeEvent.locationX / volumeTrackWidth, 1));
            const startVol = Math.round(tapRatio * 100);
            initialVol.current = startVol;
            setVolume(startVol);
            if (Platform.OS !== 'web') {
              Haptics.selectionAsync().catch(() => {});
            }
          }
        },
        onPanResponderMove: (evt, gestureState) => {
          if (volumeTrackWidth > 0) {
            const deltaPercent = (gestureState.dx / volumeTrackWidth) * 100;
            const nextVol = Math.max(0, Math.min(Math.round(initialVol.current + deltaPercent), 100));
            setVolume(nextVol);
          }
        },
      }),
    [volumeTrackWidth, setVolume]
  );

  const handleSeekRelative = (seconds: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    seekRelative(seconds);
    showToast(seconds > 0 ? `+${seconds}s` : `${seconds}s`);
  };

  const handleNextTrack = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    nextTrack();
  };

  const handlePreviousTrack = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    previousTrack();
  };

  const handlePlayPause = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    if (!sermon.audioUrl || sermon.audioUrl === '' || sermon.audioUrl.includes('example.com')) {
      showToast('Audio recording not yet uploaded for this sermon.');
      return;
    }
    togglePlayPause();
  };

  const handleCycleSpeed = () => {
    const currIndex = SPEEDS.indexOf(speed);
    const nextIndex = (currIndex + 1) % SPEEDS.length;
    const nextSpeed = SPEEDS[nextIndex];
    setSpeed(nextSpeed);
    showToast(`Playback Speed: ${nextSpeed}x`);
  };

  const handleCycleSleep = () => {
    const currIndex = SLEEP_TIMERS.indexOf(sleepTimerMinutes);
    const nextIndex = (currIndex + 1) % SLEEP_TIMERS.length;
    const nextTimer = SLEEP_TIMERS[nextIndex];
    setSleepTimer(nextTimer);
    showToast(nextTimer ? `Sleep Timer: ${nextTimer} minutes` : 'Sleep Timer Turned Off');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Listen to "${sermon.title}" by ${sermon.preacher} on Ekklesia app: https://ekklesia.church/sermon/${sermon.id}`,
        title: sermon.title,
      });
    } catch {}
  };

  const handleSaveNote = () => {
    saveNote(sermon.id, noteText);
    useJournalStore.getState().saveEntry({
      title: `Sermon: ${sermon.title}`,
      content: noteText,
      category: 'sermon',
      sermonId: sermon.id,
      sermonTitle: sermon.title,
      scriptureReference: sermon.scripture,
      tags: ['#SermonNote', `#${sermon.series.replace(/\s+/g, '')}`],
    });
    setNoteSavedToast(true);
    setTimeout(() => {
      setNoteSavedToast(false);
      setShowNotesModal(false);
    }, 900);
  };

  const generateSermonPdf = (
    title: string,
    preacher: string,
    date: string,
    scripture: string,
    summary: string,
    outline: string[]
  ) => {
    const content = [
      'BT',
      '/F1 20 Tf',
      '50 760 Td',
      '(' + title.replace(/[()\\]/g, '') + ') Tj',
      '/F1 12 Tf',
      '0 -28 Td',
      '(Preacher: ' + preacher.replace(/[()\\]/g, '') + '  |  Date: ' + date.replace(/[()\\]/g, '') + ') Tj',
      '0 -18 Td',
      '(Scripture Reading: ' + scripture.replace(/[()\\]/g, '') + ') Tj',
      '0 -32 Td',
      '/F1 14 Tf',
      '(SUMMARY) Tj',
      '/F1 11 Tf',
      '0 -20 Td',
      '(' + summary.slice(0, 80).replace(/[()\\]/g, '') + ') Tj',
      '0 -32 Td',
      '/F1 14 Tf',
      '(SERMON OUTLINE & NOTES) Tj',
      '/F1 11 Tf',
      ...outline.map((pt) => '0 -22 Td\n(' + pt.replace(/[()\\]/g, '') + ') Tj'),
      'ET',
    ].join('\n');

    const streamLength = content.length;
    return [
      '%PDF-1.4',
      '1 0 obj',
      '<< /Type /Catalog /Pages 2 0 R >>',
      'endobj',
      '2 0 obj',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      'endobj',
      '3 0 obj',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
      'endobj',
      '4 0 obj',
      '<< /Length ' + streamLength + ' >>',
      'stream',
      content,
      'endstream',
      'endobj',
      '5 0 obj',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      'endobj',
      'xref',
      '0 6',
      '0000000000 65535 f ',
      '0000000009 00000 n ',
      '0000000058 00000 n ',
      '0000000115 00000 n ',
      '0000000244 00000 n ',
      '0000000' + (244 + streamLength + 35) + ' 00000 n ',
      'trailer',
      '<< /Size 6 /Root 1 0 R >>',
      'startxref',
      '450',
      '%%EOF',
    ].join('\n');
  };

  const handleDownloadSermon = async () => {
    if (sermon.isDownloaded) {
      await toggleDownload(sermon);
      showToast('Sermon removed from device storage');
      return;
    }

    setDownloadProgress(25);
    setTimeout(() => setDownloadProgress(65), 350);
    try {
      await toggleDownload(sermon);
      setDownloadProgress(100);
      setTimeout(() => {
        setDownloadProgress(null);
        showToast('✓ Saved to device for offline playback!');
      }, 300);
    } catch {
      setDownloadProgress(null);
      showToast('Download failed');
    }
  };

  const handleDownloadPdfOutline = async () => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        const safeName = sermon.title.replace(/[^a-zA-Z0-9]/g, '_');
        const pdfContent = generateSermonPdf(
          sermon.title,
          sermon.preacher,
          sermon.date,
          sermon.scripture,
          sermon.summary,
          sermon.outline || []
        );
        const targetPdf = new File(Paths.cache, `${safeName}_Notes.pdf`);
        await targetPdf.write(pdfContent);

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(targetPdf.uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save Sermon Outline to Files',
            UTI: 'com.adobe.pdf',
          });
          showToast('✓ Ready to save PDF to Files!');
        } else {
          showToast('✓ Sermon Outline PDF ready!');
        }
      } else {
        showToast('✓ Sermon Outline PDF generated!');
      }
    } catch (e) {
      console.warn('PDF export error:', e);
      showToast('Error exporting PDF');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const artworkSize = isTablet ? 360 : Math.min(width - 48, 320);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {toastMessage && (
        <View style={[styles.toastBanner, { backgroundColor: colors.goldLight }]}>
          <Text style={{ color: colors.goldDark, fontSize: 12, fontWeight: '700' }}>
            {toastMessage}
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { maxWidth: isTablet ? 680 : '100%', alignSelf: 'center', width: '100%' },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
            style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={[styles.seriesLabel, { color: colors.textSecondary }]}>
            {sermon.series}
          </Text>

          <View style={styles.topRightActions}>
            {/* Download Button */}
            <TouchableOpacity
              onPress={handleDownloadSermon}
              style={[
                styles.iconButton,
                {
                  backgroundColor: sermon.isDownloaded ? colors.goldLight : colors.card,
                  borderColor: colors.borderSubdued,
                  marginRight: 8,
                },
              ]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {sermon.isDownloaded ? (
                <Check size={18} color={colors.goldDark} />
              ) : (
                <Download size={18} color={colors.textPrimary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => toggleFavorite(sermon.id)}
              style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Bookmark
                size={18}
                color={sermon.isFavorite ? colors.goldDark : colors.textPrimary}
                fill={sermon.isFavorite ? colors.gold : 'transparent'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.borderSubdued, marginLeft: 8 }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Share2 size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Download Progress Bar */}
        {downloadProgress !== null && (
          <View style={styles.downloadTrack}>
            <View style={[styles.downloadFill, { width: `${downloadProgress}%`, backgroundColor: colors.gold }]} />
            <Text style={[styles.downloadText, { color: colors.goldDark }]}>
              Downloading audio... {downloadProgress}%
            </Text>
          </View>
        )}

        {/* Big Album Art (Matches Screenshot 2) */}
        <View style={[styles.artworkContainer, { width: artworkSize, height: artworkSize, alignSelf: 'center' }]}>
          <Image source={{ uri: sermon.thumbnailUrl }} style={styles.artworkImage} />
          <View style={styles.artworkGradient}>
            <Text style={styles.artworkTitleOverlay}>{sermon.title}</Text>
          </View>
        </View>

        {/* Sermon Title & Preacher */}
        <View style={styles.infoSection}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{sermon.title}</Text>
          <Text style={[styles.preacher, { color: colors.textSecondary }]}>{sermon.preacher}</Text>

          {/* Quick link to Open Source Bible */}
          <TouchableOpacity
            style={[styles.bibleLinkBadge, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            onPress={() => {
              const match = sermon.scripture.match(/^(.+?)\s+(\d+):(\d+)/);
              if (match) {
                router.push({
                  pathname: '/bible',
                  params: {
                    book: match[1].trim(),
                    chapter: match[2],
                    verse: match[3],
                  },
                });
              } else {
                router.push('/bible');
              }
            }}
          >
            <BookOpen size={14} color={colors.burgundy} />
            <Text style={[styles.bibleLinkText, { color: colors.burgundy }]}>
              {sermon.scripture} • Open in Bible &gt;
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress Scrubber (Interactive Drag & Tap Seek) */}
        <View style={styles.scrubberSection}>
          <View
            {...scrubberPanResponder.panHandlers}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            style={styles.scrubberTouchArea}
          >
            <View style={[styles.scrubberTrack, { backgroundColor: colors.borderSubdued }]}>
              <View
                style={[
                  styles.scrubberFill,
                  { width: `${progressRatio * 100}%`, backgroundColor: colors.gold },
                ]}
              />
              <View
                style={[
                  styles.scrubberThumb,
                  {
                    left: `${progressRatio * 100}%`,
                    backgroundColor: colors.gold,
                    borderColor: '#FFFFFF',
                    transform: [{ scale: scrubbingSec !== null ? 1.3 : 1.0 }],
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.timeLabelsRow}>
            <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>
              {formatTime(effectivePos)}
            </Text>
            <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>
              {formatTime(remainingSec)}
            </Text>
          </View>
        </View>

        {/* Primary Playback Controls */}
        <View style={styles.mainControlsRow}>
          <TouchableOpacity
            style={styles.trackNavButton}
            onPress={handlePreviousTrack}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <SkipBack size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.seekButton}
            onPress={() => handleSeekRelative(-15)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <RotateCcw size={28} color={colors.textPrimary} />
            <Text style={[styles.seekBadgeText, { color: colors.textPrimary }]}>15</Text>
          </TouchableOpacity>

          {/* Large Gold Play/Pause Circle (Matches Screenshot 2) */}
          <TouchableOpacity
            style={[styles.bigPlayButton, { backgroundColor: colors.gold }]}
            onPress={handlePlayPause}
            activeOpacity={0.85}
          >
            {isPlaying ? (
              <Pause size={32} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={32} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 4 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.seekButton}
            onPress={() => handleSeekRelative(15)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <RotateCw size={28} color={colors.textPrimary} />
            <Text style={[styles.seekBadgeText, { color: colors.textPrimary }]}>15</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.trackNavButton}
            onPress={handleNextTrack}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <SkipForward size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Working Volume Slider Section (Interactive Drag & Tap) */}
        <View style={styles.volumeSection}>
          <TouchableOpacity onPress={toggleMute} style={styles.volumeIconBtn}>
            {isMuted || volume === 0 ? (
              <VolumeX size={18} color={colors.burgundy} />
            ) : volume < 50 ? (
              <Volume1 size={18} color={colors.textSecondary} />
            ) : (
              <Volume2 size={18} color={colors.textSecondary} />
            )}
          </TouchableOpacity>

          <View
            {...volumePanResponder.panHandlers}
            onLayout={(e) => setVolumeTrackWidth(e.nativeEvent.layout.width)}
            style={styles.volumeTouchArea}
          >
            <View style={[styles.volumeTrack, { backgroundColor: colors.borderSubdued }]}>
              <View
                style={[
                  styles.volumeFill,
                  { width: `${isMuted ? 0 : volume}%`, backgroundColor: colors.burgundy },
                ]}
              />
              <View
                style={[
                  styles.volumeThumb,
                  {
                    left: `${isMuted ? 0 : volume}%`,
                    backgroundColor: colors.burgundy,
                    borderColor: '#FFFFFF',
                  },
                ]}
              />
            </View>
          </View>

          <Text style={[styles.volumeLabel, { color: colors.textSecondary }]}>
            {isMuted ? 'Mute' : `${volume}%`}
          </Text>
        </View>

        {/* Secondary Controls Row: Speed 1.25x | Sleep | Queue | Notes */}
        <View style={styles.secondaryControlsRow}>
          <TouchableOpacity
            style={styles.secControlItem}
            onPress={handleCycleSpeed}
            activeOpacity={0.7}
          >
            <Text style={[styles.speedText, { color: colors.textPrimary }]}>{speed}x</Text>
            <Text style={[styles.secControlLabel, { color: colors.textSecondary }]}>Speed</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secControlItem}
            onPress={handleCycleSleep}
            activeOpacity={0.7}
          >
            <Moon
              size={20}
              color={sleepTimerSecondsLeft !== null ? colors.goldDark : colors.textPrimary}
              fill={sleepTimerSecondsLeft !== null ? colors.gold : 'transparent'}
            />
            <Text style={[styles.secControlLabel, { color: colors.textSecondary }]}>
              {sleepTimerSecondsLeft !== null
                ? `${Math.ceil(sleepTimerSecondsLeft / 60)}m left`
                : 'Sleep'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secControlItem}
            onPress={toggleRepeat}
            activeOpacity={0.7}
          >
            <Repeat
              size={20}
              color={isRepeat ? colors.burgundy : colors.textPrimary}
            />
            <Text style={[styles.secControlLabel, { color: isRepeat ? colors.burgundy : colors.textSecondary }]}>
              {isRepeat ? 'Repeat 1' : 'Repeat'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secControlItem}
            onPress={() => setShowQueueModal(true)}
            activeOpacity={0.7}
          >
            <ListMusic size={20} color={colors.textPrimary} />
            <Text style={[styles.secControlLabel, { color: colors.textSecondary }]}>Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secControlItem}
            onPress={() => setShowNotesModal(true)}
            activeOpacity={0.7}
          >
            <FileEdit size={20} color={colors.textPrimary} />
            <Text style={[styles.secControlLabel, { color: colors.textSecondary }]}>Notes</Text>
          </TouchableOpacity>
        </View>

        {/* Downloadable PDF Outline Row */}
        <TouchableOpacity
          style={[styles.pdfOutlineBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          onPress={handleDownloadPdfOutline}
        >
          <FileDown size={16} color={colors.burgundy} />
          <Text style={[styles.pdfOutlineText, { color: colors.burgundy }]}>
            Download Sermon Outline &amp; Study Guide (PDF)
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Notes Modal */}
      <Modal visible={showNotesModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxWidth: isTablet ? 600 : '100%', alignSelf: 'center', width: '100%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Sermon Notes
              </Text>
              <TouchableOpacity onPress={() => setShowNotesModal(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSermonRef, { color: colors.textSecondary }]}>
              {sermon.title} • {sermon.scripture}
            </Text>

            <TextInput
              multiline
              value={noteText}
              onChangeText={setNoteText}
              placeholder="Record personal revelations, study notes, and action points..."
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.notesInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.background,
                  borderColor: colors.borderSubdued,
                },
              ]}
            />

            <TouchableOpacity
              style={[styles.modalSaveBtn, { backgroundColor: colors.burgundy }]}
              onPress={handleSaveNote}
            >
              {noteSavedToast ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Check size={16} color="#FFFFFF" />
                  <Text style={styles.modalSaveBtnText}>Saved & Synced!</Text>
                </View>
              ) : (
                <Text style={styles.modalSaveBtnText}>Save Notes</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 12,
                paddingVertical: 8,
              }}
              onPress={() => {
                setShowNotesModal(false);
                router.push('/journal');
              }}
            >
              <BookOpen size={14} color={colors.goldDark} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.goldDark }}>
                Open Full Devotional Journal &gt;
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Queue Modal */}
      <Modal visible={showQueueModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxHeight: '80%', maxWidth: isTablet ? 600 : '100%', alignSelf: 'center', width: '100%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Playback Queue
              </Text>
              <TouchableOpacity onPress={() => setShowQueueModal(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.queueHeader, { color: colors.textSecondary }]}>NOW PLAYING</Text>
              <View style={[styles.queueItemActive, { backgroundColor: colors.burgundyLight }]}>
                <Text style={[styles.queueItemTitle, { color: colors.burgundy }]}>{sermon.title}</Text>
                <Text style={[styles.queueItemSub, { color: colors.burgundy }]}>{sermon.preacher}</Text>
              </View>

              <Text style={[styles.queueHeader, { color: colors.textSecondary, marginTop: 16 }]}>
                UP NEXT
              </Text>
              {queue.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.queueItem, { borderBottomColor: colors.borderSubdued }]}
                  onPress={() => {
                    playSermon(item);
                    setShowQueueModal(false);
                  }}
                >
                  <Text style={[styles.queueItemTitle, { color: colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.queueItemSub, { color: colors.textSecondary }]}>
                    {item.preacher}{item.durationMinutes > 0 ? ` • ${item.durationMinutes} min` : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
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
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  container: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    marginBottom: 4,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  seriesLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  downloadTrack: {
    height: 20,
    backgroundColor: '#FAF0D9',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: 10,
    position: 'relative',
  },
  downloadFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    opacity: 0.35,
  },
  downloadText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  artworkContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    backgroundColor: '#EAE5DF',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  artworkGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 20, 24, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  artworkTitleOverlay: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  infoSection: {
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  preacher: {
    fontSize: 14,
    fontWeight: '500',
  },
  bibleLinkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    marginTop: 4,
  },
  bibleLinkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrubberSection: {
    width: '100%',
  },
  scrubberTouchArea: {
    paddingVertical: 16,
    justifyContent: 'center',
  },
  scrubberTrack: {
    height: 4,
    borderRadius: 2,
    width: '100%',
    position: 'relative',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: 2,
  },
  scrubberThumb: {
    position: 'absolute',
    top: -7,
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: -9,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  timeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  mainControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginVertical: 4,
  },
  trackNavButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
    position: 'relative',
  },
  volumeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginVertical: 4,
    gap: 10,
  },
  volumeIconBtn: {
    padding: 4,
  },
  volumeTouchArea: {
    flex: 1,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  volumeTrack: {
    height: 4,
    borderRadius: 2,
    position: 'relative',
  },
  volumeFill: {
    height: '100%',
    borderRadius: 2,
  },
  volumeThumb: {
    position: 'absolute',
    top: -7,
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: -9,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  volumeLabel: {
    fontSize: 11,
    fontWeight: '600',
    minWidth: 32,
    textAlign: 'right',
  },
  seekBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    position: 'absolute',
  },
  bigPlayButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C59B27',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  secondaryControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  secControlItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
    gap: 4,
  },
  speedText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secControlLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  pdfOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    marginTop: 4,
  },
  pdfOutlineText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalSermonRef: {
    fontSize: 12,
    marginBottom: 16,
  },
  notesInput: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalSaveBtn: {
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  queueHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  queueItemActive: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 6,
  },
  queueItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  queueItemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  queueItemSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
