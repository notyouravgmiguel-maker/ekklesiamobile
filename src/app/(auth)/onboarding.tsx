import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import LottieView from 'lottie-react-native';
import {
  Headphones,
  HeartHandshake,
  Users,
  ChevronRight,
  Church,
  MapPin,
  Sparkles,
  Check,
  X,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';
import { fetchChurchSettings } from '../../services/endpoints';

interface OnboardingSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  image: string;
  highlightText: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-1',
    badge: 'ANOINTED WORD',
    title: 'Listen & Meditate',
    subtitle: 'Nourish your spirit wherever you are',
    description:
      'Immerse yourself in anointed sermon audio, download messages for offline journeys, and explore verse-by-verse scripture outlines in real time.',
    icon: Headphones,
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    highlightText: 'Offline High-Fidelity Audio',
  },
  {
    id: 'slide-2',
    badge: 'KINGDOM STEWARDSHIP',
    title: 'Kingdom Generosity',
    subtitle: 'Worship through joyful giving',
    description:
      'Honor God seamlessly with your tithes, offerings, and covenant seeds. Receive immediate digital receipts and track your spiritual stewardship.',
    icon: HeartHandshake,
    image:
      'https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=800&auto=format&fit=crop&q=80',
    highlightText: 'Instant Digital Receipts',
  },
  {
    id: 'slide-3',
    badge: 'ONE BODY',
    title: 'Belong & Connect',
    subtitle: 'You have a home in God’s family',
    description:
      'Fast QR service check-in, personalized digital member IDs, fellowship groups near home, and an interactive Scripture companion for daily prayer.',
    icon: Users,
    image:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=80',
    highlightText: 'Digital Member ID & Daily Devotions',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { setOnboarded } = useAuthStore();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [churchName, setChurchName] = useState('Christ Chapel');
  const [churchLogo, setChurchLogo] = useState<string | null>(null);

  useEffect(() => {
    fetchChurchSettings()
      .then((s) => {
        if (s?.churchName) setChurchName(s.churchName);
        if (s?.logoUrl) setChurchLogo(s.logoUrl);
      })
      .catch(() => {});
  }, []);

  const campuses = [
    { name: `${churchName} Lagos Main Campus (Lekki)`, city: 'Lekki Phase 1, Lagos' },
    { name: `${churchName} Ikeja Campus`, city: 'GRA Ikeja, Lagos' },
    { name: `${churchName} Abuja Central Campus`, city: 'Maitama, Abuja' },
    { name: `${churchName} Online Global Campus`, city: 'Global Livestream & Fellowship' },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCampus, setSelectedCampus] = useState(campuses[0].name);
  const [showCampusModal, setShowCampusModal] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleNext = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    if (currentIndex < SLIDES.length - 1) {
      const nextIdx = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIdx, animated: true });
      setCurrentIndex(nextIdx);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    setOnboarded(true);
    router.replace('/(tabs)');
  };

  const cardWidth = isTablet ? 560 : width - 40;
  const imageHeight = isTablet ? 320 : 260;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {/* Top Bar with Brand */}
      <View
        style={[
          styles.topBar,
          { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        <View style={styles.brandRow}>
          {churchLogo ? (
            <Image
              source={{ uri: churchLogo }}
              style={styles.churchBrandLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.brandIconBox, { backgroundColor: colors.burgundyLight }]}>
              <Church size={18} color={colors.burgundy} />
            </View>
          )}
          <View>
            <Text style={[styles.brandText, { color: colors.burgundy }]}>{churchName.toUpperCase()}</Text>
            <Text style={[styles.brandTagline, { color: colors.textTertiary }]}>CHURCH COMMUNITY</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={finishOnboarding}
          style={[styles.skipButton, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Animated Slides Carousel */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
          if (newIndex !== currentIndex) {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
            setCurrentIndex(newIndex);
          }
        }}
        renderItem={({ item }) => {
          const IconComp = item.icon;
          return (
            <View style={[styles.slide, { width }]}>
              <View style={[styles.cardContainer, { width: cardWidth }]}>
                {/* Hero Visual Card */}
                <View style={[styles.imageWrapper, { height: imageHeight }]}>
                  <Image source={{ uri: item.image }} style={styles.slideImage} resizeMode="cover" />
                  <View style={styles.imageOverlay} />

                  {/* Top Badge */}
                  <View style={styles.badgeContainer}>
                    <View style={styles.glassBadge}>
                      <Sparkles size={11} color="#C59B27" />
                      <Text style={styles.glassBadgeText}>{item.badge}</Text>
                    </View>
                  </View>

                  {/* Floating Action Highlight */}
                  <View style={styles.highlightPill}>
                    <IconComp size={16} color="#FFFFFF" />
                    <Text style={styles.highlightText}>{item.highlightText}</Text>
                  </View>
                </View>

                {/* Text Content */}
                <View style={styles.textContent}>
                  <Text style={[styles.slideTitle, { color: colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.slideSubtitle, { color: colors.burgundy }]}>
                    {item.subtitle}
                  </Text>
                  <Text style={[styles.slideDesc, { color: colors.textSecondary }]}>
                    {item.description}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Campus Selector Pill */}
      <View
        style={[
          styles.campusContainer,
          { maxWidth: isTablet ? 560 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.campusButton,
            { backgroundColor: colors.card, borderColor: colors.borderSubdued },
          ]}
          onPress={() => {
            triggerHaptic();
            setShowCampusModal(true);
          }}
          activeOpacity={0.85}
        >
          <View style={[styles.pinIconBox, { backgroundColor: colors.goldLight }]}>
            <MapPin size={14} color={colors.goldDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.campusLabel, { color: colors.textTertiary }]}>Your Home Campus</Text>
            <Text style={[styles.campusValue, { color: colors.textPrimary }]} numberOfLines={1}>
              {selectedCampus}
            </Text>
          </View>
          <Text style={[styles.changeText, { color: colors.burgundy }]}>Change</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Pagination & Primary Action */}
      <View
        style={[
          styles.bottomSection,
          { maxWidth: isTablet ? 560 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* Animated Expanding Dots Indicator */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <View
                key={idx}
                style={[
                  styles.dot,
                  {
                    backgroundColor: isSelected ? colors.burgundy : colors.border,
                    width: isSelected ? 28 : 8,
                  },
                ]}
              />
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.nextButton, { backgroundColor: colors.burgundy }]}
          onPress={handleNext}
          activeOpacity={0.88}
        >
          <Text style={styles.nextButtonText}>
            {currentIndex === SLIDES.length - 1 ? 'Enter Ekklesia' : 'Continue'}
          </Text>
          <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
        </TouchableOpacity>

        <BrandFooter style={{ marginTop: 10 }} />
      </View>

      {/* Campus Picker Modal */}
      <Modal
        visible={showCampusModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCampusModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubdued },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitle}>
                <MapPin size={18} color={colors.burgundy} />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Select Your Campus
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowCampusModal(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.campusList}>
              {campuses.map((c) => {
                const isSelected = selectedCampus === c.name;
                return (
                  <TouchableOpacity
                    key={c.name}
                    style={[
                      styles.campusCard,
                      {
                        backgroundColor: isSelected ? colors.burgundyLight : colors.surface,
                        borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                      },
                    ]}
                    onPress={() => {
                      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedCampus(c.name);
                      setShowCampusModal(false);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.campusCardName,
                          { color: isSelected ? colors.burgundy : colors.textPrimary },
                        ]}
                      >
                        {c.name}
                      </Text>
                      <Text style={[styles.campusCardCity, { color: colors.textSecondary }]}>
                        {c.city}
                      </Text>
                    </View>
                    {isSelected && <Check size={18} color={colors.burgundy} strokeWidth={2.5} />}
                  </TouchableOpacity>
                );
              })}
            </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  churchBrandLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  brandIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
  brandTagline: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    alignItems: 'center',
  },
  imageWrapper: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(20, 10, 15, 0.35)',
  },
  badgeContainer: {
    position: 'absolute',
    top: 14,
    left: 14,
  },
  glassBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(20, 10, 15, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 39, 0.4)',
  },
  glassBadgeText: {
    color: '#C59B27',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  highlightPill: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(106, 19, 36, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  highlightText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  textContent: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
    textAlign: 'center',
  },
  slideDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },
  campusContainer: {
    paddingHorizontal: 20,
    marginTop: 6,
  },
  campusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  pinIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  campusLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  campusValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  changeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 22,
    gap: 8,
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    gap: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeaderTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  modalCloseBtn: {
    padding: 4,
  },
  campusList: {
    gap: 10,
    marginTop: 4,
  },
  campusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  campusCardName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  campusCardCity: {
    fontSize: 12,
  },
});
