import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  QrCode,
  KeyRound,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  AlertCircle,
  Scan,
  Camera as CameraIcon,
  RefreshCw,
} from 'lucide-react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/ThemeContext';
import { useCheckInStore } from '../../store/useCheckInStore';
import { useAuthStore } from '../../store/useAuthStore';
import { MemberIdCard } from '../../components/cards/MemberIdCard';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function CheckInScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuthStore();
  const {
    isCheckedInToday,
    activeService,
    checkInWithCode,
    checkInWithQrScan,
    checkInHistory,
  } = useCheckInStore();

  const [mode, setMode] = useState<'qr' | 'manual' | 'my-qr'>('qr');
  const [manualCode, setManualCode] = useState('EKK-SUN-08');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);

  const handleBarcodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (hasScanned || isProcessing) return;
    setHasScanned(true);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Haptics fallback on unsupported platforms
    }
    setIsProcessing(true);
    setFeedback(null);
    const result = await checkInWithQrScan(data);
    setIsProcessing(false);
    setFeedback(result);
    setIsCameraActive(false);
    setTimeout(() => setHasScanned(false), 2500);
  };

  const handleStartCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setFeedback({
          success: false,
          message: 'Camera permission is required to scan QR codes with your device camera.',
        });
        return;
      }
    }
    setHasScanned(false);
    setIsCameraActive(true);
  };

  const handleManualCheckIn = async () => {
    setIsProcessing(true);
    setFeedback(null);
    const result = await checkInWithCode(manualCode);
    setIsProcessing(false);
    setFeedback(result);
  };

  const handleSimulateQrScan = async () => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore
    }
    const result = await checkInWithQrScan();
    setIsProcessing(false);
    setFeedback(result);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Service Check-in</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Active Service Banner */}
        <View style={[styles.serviceBanner, { backgroundColor: colors.burgundy }]}>
          <View style={styles.bannerHeader}>
            <Text style={styles.bannerBadge}>LIVE SERVICE TODAY</Text>
            {isCheckedInToday && (
              <View style={styles.checkedInPill}>
                <CheckCircle2 size={12} color="#FFFFFF" />
                <Text style={styles.checkedInPillText}>Checked in</Text>
              </View>
            )}
          </View>

          <Text style={styles.serviceTitle}>{activeService.title}</Text>

          <View style={styles.metaRow}>
            <Clock size={13} color="rgba(255, 255, 255, 0.85)" />
            <Text style={styles.metaText}>{activeService.time}</Text>
          </View>
          <View style={styles.metaRow}>
            <MapPin size={13} color="rgba(255, 255, 255, 0.85)" />
            <Text style={styles.metaText}>{activeService.venue}</Text>
          </View>
        </View>

        {/* Mode Selector Tabs */}
        <View style={[styles.modeTabs, { backgroundColor: colors.cardSecondary }]}>
          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'qr' && { backgroundColor: colors.card, shadowColor: '#000', elevation: 2 },
            ]}
            onPress={() => setMode('qr')}
          >
            <Scan size={15} color={mode === 'qr' ? colors.burgundy : colors.textSecondary} />
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'qr' ? colors.burgundy : colors.textSecondary },
              ]}
            >
              Scan Church QR
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'manual' && { backgroundColor: colors.card, shadowColor: '#000', elevation: 2 },
            ]}
            onPress={() => setMode('manual')}
          >
            <KeyRound size={15} color={mode === 'manual' ? colors.burgundy : colors.textSecondary} />
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'manual' ? colors.burgundy : colors.textSecondary },
              ]}
            >
              Enter Code
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              mode === 'my-qr' && { backgroundColor: colors.card, shadowColor: '#000', elevation: 2 },
            ]}
            onPress={() => setMode('my-qr')}
          >
            <QrCode size={15} color={mode === 'my-qr' ? colors.burgundy : colors.textSecondary} />
            <Text
              style={[
                styles.modeTabText,
                { color: mode === 'my-qr' ? colors.burgundy : colors.textSecondary },
              ]}
            >
              My Member ID
            </Text>
          </TouchableOpacity>
        </View>

        {/* Feedback Message */}
        {feedback && (
          <View
            style={[
              styles.feedbackCard,
              {
                backgroundColor: feedback.success ? '#E8F5E9' : '#FFEBEE',
                borderColor: feedback.success ? '#4CAF50' : '#EF5350',
              },
            ]}
          >
            {feedback.success ? (
              <CheckCircle2 size={18} color="#2E7D32" />
            ) : (
              <AlertCircle size={18} color="#C62828" />
            )}
            <Text
              style={[
                styles.feedbackText,
                { color: feedback.success ? '#2E7D32' : '#C62828' },
              ]}
            >
              {feedback.message}
            </Text>
          </View>
        )}

        {/* Tab 1: Live QR Scanner & Fallback */}
        {mode === 'qr' && (
          <View style={[styles.scannerCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            {isCameraActive ? (
              <View style={styles.cameraContainer}>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                  }}
                  onBarcodeScanned={hasScanned ? undefined : handleBarcodeScanned}
                />
                <View style={styles.cameraOverlay}>
                  <View style={styles.cameraReticle}>
                    <Scan size={180} color="#FFFFFF" strokeWidth={1.8} />
                  </View>
                  <Text style={styles.cameraLivePrompt}>
                    Point your camera at the church QR code
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeCameraBtn}
                  onPress={() => setIsCameraActive(false)}
                >
                  <Text style={styles.closeCameraText}>Close Camera</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.scannerTargetBox}>
                  <Scan size={140} color={colors.burgundy} strokeWidth={1.5} />
                  <Text style={[styles.scannerHint, { color: colors.textSecondary }]}>
                    Align the church screen or entrance banner QR code inside the frame
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    { backgroundColor: colors.burgundy, marginBottom: 12 },
                  ]}
                  onPress={handleStartCamera}
                  disabled={isProcessing}
                >
                  <View style={styles.btnRow}>
                    <CameraIcon size={18} color="#FFFFFF" />
                    <Text style={styles.actionBtnText}>
                      Open Camera Scanner
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.secondaryActionBtn,
                    { borderColor: colors.borderSubdued, backgroundColor: colors.cardSecondary },
                  ]}
                  onPress={handleSimulateQrScan}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator color={colors.burgundy} size="small" />
                  ) : (
                    <View style={styles.btnRow}>
                      <RefreshCw size={15} color={colors.burgundy} />
                      <Text style={[styles.secondaryActionBtnText, { color: colors.burgundy }]}>
                        {isCheckedInToday ? 'Re-verify with Demo Code' : 'Simulate Scan (Demo Mode)'}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        {/* Tab 2: Manual Code Entry */}
        {mode === 'manual' && (
          <View style={[styles.manualCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Text style={[styles.manualTitle, { color: colors.textPrimary }]}>
              Enter Today's Service Code
            </Text>
            <Text style={[styles.manualSubtitle, { color: colors.textSecondary }]}>
              Displayed on auditorium projection screens (Default: EKK-SUN-08)
            </Text>

            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="EKK-SUN-08"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="characters"
              style={[
                styles.codeInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.background,
                  borderColor: colors.borderSubdued,
                },
              ]}
            />

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.burgundy }]}
              onPress={handleManualCheckIn}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.actionBtnText}>Submit Service Code</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Tab 3: My Member ID QR Code */}
        {mode === 'my-qr' && (
          <View style={styles.myQrContainer}>
            <MemberIdCard
              name={user.fullName}
              memberCode={user.memberCode}
              qrValue={`EKKLESIA:CHECKIN:${user.memberCode}`}
            />
            <Text style={[styles.myQrHint, { color: colors.textSecondary }]}>
              Present this QR badge at the entrance for protocol ushers to scan.
            </Text>
          </View>
        )}

        {/* Attendance History Section */}
        <View style={styles.historySection}>
          <Text style={[styles.historyHeader, { color: colors.textPrimary }]}>
            Attendance History ({checkInHistory.length})
          </Text>

          <View style={styles.historyList}>
            {checkInHistory.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.historyCard,
                  { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                ]}
              >
                <View style={[styles.historyIconWrapper, { backgroundColor: colors.burgundyLight }]}>
                  <CheckCircle2 size={16} color={colors.burgundy} />
                </View>

                <View style={styles.historyInfo}>
                  <Text style={[styles.historyTitle, { color: colors.textPrimary }]}>
                    {item.serviceName}
                  </Text>
                  <Text style={[styles.historySub, { color: colors.textSecondary }]}>
                    {item.date} • {item.time} ({item.venue})
                  </Text>
                </View>

                <View style={[styles.codeBadge, { backgroundColor: colors.cardSecondary }]}>
                  <Text style={[styles.codeBadgeText, { color: colors.textSecondary }]}>
                    {item.codeUsed}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <BrandFooter style={{ marginTop: 10 }} />
      </ScrollView>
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
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },
  serviceBanner: {
    borderRadius: 22,
    padding: 20,
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bannerBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E5B25D',
    letterSpacing: 1,
  },
  checkedInPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 4,
  },
  checkedInPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  serviceTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  metaText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  modeTabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  scannerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  scannerTargetBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  scannerHint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 18,
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  manualCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  manualTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  manualSubtitle: {
    fontSize: 12,
    marginTop: 3,
    marginBottom: 18,
  },
  codeInput: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 20,
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryActionBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cameraContainer: {
    width: '100%',
    height: 280,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  cameraReticle: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraLivePrompt: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  closeCameraBtn: {
    position: 'absolute',
    bottom: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeCameraText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  myQrContainer: {
    gap: 10,
  },
  myQrHint: {
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  historySection: {
    gap: 12,
  },
  historyHeader: {
    fontSize: 16,
    fontWeight: '700',
  },
  historyList: {
    gap: 10,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  historyIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  historySub: {
    fontSize: 11,
    marginTop: 2,
  },
  codeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  codeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});

