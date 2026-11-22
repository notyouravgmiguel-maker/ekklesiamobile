import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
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
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { mockCellGroups } from '../../mock/cellGroups';
import { fetchCellGroups } from '../../services/endpoints';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function CellGroupsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [groups, setGroups] = useState(mockCellGroups);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const liveGroups = await fetchCellGroups();
        if (isMounted && Array.isArray(liveGroups) && liveGroups.length > 0) {
          setGroups(liveGroups);
        }
      } catch (err) {
        console.warn('Using mock cell groups fallback:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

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
          onPress={() => (router.canGoBack() ? router.back() : router.push('/(tabs)'))}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Cell Groups</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.heroCard, { backgroundColor: colors.burgundy }]}>
          <Users size={28} color="#E5B25D" />
          <Text style={styles.heroTitle}>Fellowship in the Neighborhood</Text>
          <Text style={styles.heroSub}>
            Find a warm, intimate church family near your home for weekly prayer, food, and life sharing.
          </Text>
        </View>

        <View style={styles.listSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Active Home Fellowships ({groups.length})
            </Text>
            {loading && <ActivityIndicator size="small" color={colors.burgundy} />}
          </View>

          <View style={styles.groupsList}>
            {groups.map((group) => (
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
    paddingTop: 10,
    paddingBottom: 40,
  },
  heroCard: {
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 10,
    marginBottom: 6,
    textAlign: 'center',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  listSection: {
    marginBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  groupsList: {
    gap: 14,
  },
  groupCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '700',
  },
  memberBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  memberBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  leaderName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  metaText: {
    fontSize: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
