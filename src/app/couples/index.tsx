import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Heart,
  Calendar,
  Clock,
  MapPin,
  Check,
  Shield,
  Utensils,
  Baby,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function CouplesScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [rsvpRegistered, setRsvpRegistered] = useState(true);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Couples Fellowship</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.coverCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=80',
            }}
            style={styles.coverImage}
          />
          <View style={styles.coverOverlay} />
          <View style={styles.coverContent}>
            <View style={styles.coverBadge}>
              <Heart size={12} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.coverBadgeText}>MARRIAGE MINISTRY</Text>
            </View>
            <Text style={styles.coverTitle}>Couples Dinner Fellowship</Text>
            <Text style={styles.coverSub}>"Cultivating Intimacy in High-Demand Seasons"</Text>
          </View>
        </View>

        {/* Meeting Information */}
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.infoRow}>
            <Calendar size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Date</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>Friday, 13 November 2026</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Clock size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Time</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>7:00 PM - 9:30 PM</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MapPin size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Host Residence</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
                The Adeyemi Residence, Lekki Phase 1, Lagos
              </Text>
            </View>
          </View>
        </View>

        {/* Features / Highlights */}
        <View style={styles.perksRow}>
          <View style={[styles.perkBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Utensils size={18} color={colors.goldDark} />
            <Text style={[styles.perkTitle, { color: colors.textPrimary }]}>Buffet Dinner</Text>
            <Text style={[styles.perkSub, { color: colors.textSecondary }]}>Complimentary 3-course dinner</Text>
          </View>

          <View style={[styles.perkBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Baby size={18} color={colors.burgundy} />
            <Text style={[styles.perkTitle, { color: colors.textPrimary }]}>Childcare Available</Text>
            <Text style={[styles.perkSub, { color: colors.textSecondary }]}>Vetted church minders on site</Text>
          </View>
        </View>

        {/* RSVP Status Button */}
        <TouchableOpacity
          style={[
            styles.rsvpButton,
            { backgroundColor: rsvpRegistered ? colors.burgundy : colors.card, borderColor: colors.burgundy },
          ]}
          onPress={() => setRsvpRegistered(!rsvpRegistered)}
        >
          {rsvpRegistered && <Check size={16} color="#FFFFFF" style={{ marginRight: 6 }} />}
          <Text
            style={[
              styles.rsvpButtonText,
              { color: rsvpRegistered ? '#FFFFFF' : colors.burgundy },
            ]}
          >
            {rsvpRegistered ? 'Table Reserved for Grace & Femi Adeyemi ✓' : 'Reserve Our Couple Table'}
          </Text>
        </TouchableOpacity>

        <BrandFooter style={{ marginTop: 16 }} />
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
    gap: 16,
  },
  coverCard: {
    height: 180,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    padding: 18,
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(28, 12, 16, 0.55)',
  },
  coverContent: {},
  coverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6A1324',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  coverBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  coverTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  coverSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    marginTop: 2,
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  perksRow: {
    flexDirection: 'row',
    gap: 12,
  },
  perkBox: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  perkTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  perkSub: {
    fontSize: 11,
  },
  rsvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    marginTop: 4,
  },
  rsvpButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
