import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Users,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  Sparkles,
  ChevronRight,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { mockCellGroups } from '../../mock/cellGroups';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function CellGroupsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const handleWhatsApp = (phone: string) => {
    const clean = phone.replace(/[^0-9]/g, '');
    Linking.openURL(`https://wa.me/${clean}`).catch(() => {});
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Cell Groups</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.heroCard, { backgroundColor: colors.burgundy }]}>
          <Users size={28} color="#E5B25D" />
          <Text style={styles.heroTitle}>Fellowship in the Neighborhood</Text>
          <Text style={styles.heroSub}>
            Find a warm, intimate church family near your home for weekly prayer, food, and life sharing.
          </Text>
        </View>

        <View style={styles.listSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Active Home Fellowships ({mockCellGroups.length})
          </Text>

          <View style={styles.groupsList}>
            {mockCellGroups.map((group) => (
              <View
                key={group.id}
                style={[
                  styles.groupCard,
                  { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.groupName, { color: colors.textPrimary }]}>
                    {group.name}
                  </Text>
                  <View style={[styles.memberBadge, { backgroundColor: colors.cardSecondary }]}>
                    <Text style={[styles.memberBadgeText, { color: colors.textSecondary }]}>
                      {group.memberCount} members
                    </Text>
                  </View>
                </View>

                <Text style={[styles.leaderName, { color: colors.goldDark }]}>
                  Hosts: {group.leaderName}
                </Text>

                <View style={styles.metaRow}>
                  <Clock size={14} color={colors.textSecondary} />
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    {group.meetingTime}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <MapPin size={14} color={colors.textSecondary} />
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    {group.address}
                  </Text>
                </View>

                {/* Actions */}
                <View style={[styles.cardActions, { borderTopColor: colors.borderSubdued }]}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { borderColor: colors.borderSubdued }]}
                    onPress={() => handleCall(group.phone)}
                  >
                    <Phone size={14} color={colors.burgundy} />
                    <Text style={[styles.actionBtnText, { color: colors.burgundy }]}>Call Leader</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { borderColor: colors.borderSubdued }]}
                    onPress={() => handleWhatsApp(group.phone)}
                  >
                    <MessageSquare size={14} color="#25D366" />
                    <Text style={[styles.actionBtnText, { color: colors.textPrimary }]}>
                      WhatsApp
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>

        <BrandFooter style={{ marginTop: 12 }} />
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
  heroCard: {
    borderRadius: 22,
    padding: 22,
    gap: 8,
    alignItems: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  listSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  groupsList: {
    gap: 14,
  },
  groupCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groupName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  memberBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  memberBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  leaderName: {
    fontSize: 13,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

