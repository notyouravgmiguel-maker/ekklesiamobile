import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Play, Check } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAudioPlayerStore } from '../../store/useAudioPlayerStore';
import { useLiveSermonsStore } from '../../store/liveStores';

const SERIES_TABS = ['All', 'Saved / Offline', 'Divine Alignment', 'Unshakable', 'Faith Over Fear', 'Covenant Life'];

export default function SermonsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { playSermon, currentSermon, isDownloaded } = useAudioPlayerStore();
  const { sermons, fetchSermons } = useLiveSermonsStore();

  useEffect(() => {
    fetchSermons();
  }, [fetchSermons]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeries, setSelectedSeries] = useState('All');

  const filteredSermons = useMemo(() => {
    return sermons.filter((s) => {
      const matchesSearch =
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.preacher.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.series.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSeries =
        selectedSeries === 'All'
          ? true
          : selectedSeries === 'Saved / Offline'
          ? isDownloaded(s.id)
          : s.series.toLowerCase() === selectedSeries.toLowerCase();
      return matchesSearch && matchesSeries;
    });
  }, [sermons, searchQuery, selectedSeries, isDownloaded]);

  const featured = sermons[0] || null;

  const handleOpenPlayer = (sermon: typeof featured) => {
    playSermon(sermon);
    router.push(`/sermon/${sermon.id}`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Sermons</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Listen, meditate, and grow in the Word
          </Text>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Search size={18} color={colors.textTertiary} />
          <TextInput
            placeholder="Search by topic, speaker, or scripture..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={{ color: colors.textTertiary, fontSize: 13 }}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Series Pill Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.seriesTabs}
        >
          {SERIES_TABS.map((tab) => {
            const isSelected = selectedSeries === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setSelectedSeries(tab)}
                style={[
                  styles.seriesTab,
                  {
                    backgroundColor: isSelected ? colors.burgundy : colors.card,
                    borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.seriesTabText,
                    { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Featured Sermon Hero */}
        {selectedSeries === 'All' && searchQuery.trim() === '' && featured && (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => handleOpenPlayer(featured)}
            activeOpacity={0.9}
          >
            <Image source={{ uri: featured.thumbnailUrl }} style={styles.featuredImage} />
            <View style={styles.featuredOverlay} />

            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>FEATURED SERMON</Text>
            </View>

            <View style={styles.featuredBottom}>
              <Text style={styles.featuredTitle}>{featured.title}</Text>
              <Text style={styles.featuredPreacher}>
                {featured.preacher}{featured.durationMinutes > 0 ? ` • ${featured.durationMinutes} min` : ''}
              </Text>
              <View style={styles.featuredPlayRow}>
                <View style={styles.featuredPlayCircle}>
                  <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
                </View>
                <Text style={styles.featuredPlayText}>Play Sermon</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* All Sermons List */}
        <View style={styles.listSection}>
          <Text style={[styles.listHeader, { color: colors.textPrimary }]}>
            {selectedSeries === 'All' ? 'Recent Messages' : `${selectedSeries} Messages`} ({filteredSermons.length})
          </Text>

          {filteredSermons.length === 0 ? (
            <View style={[styles.emptyContainer, { backgroundColor: colors.card }]}>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No sermons found</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Try adjusting your search keywords or filter.
              </Text>
            </View>
          ) : (
            filteredSermons.map((sermon) => {
              const isCurrent = currentSermon?.id === sermon.id;
              return (
                <TouchableOpacity
                  key={sermon.id}
                  style={[
                    styles.sermonItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: isCurrent ? colors.burgundy : colors.borderSubdued,
                    },
                  ]}
                  onPress={() => handleOpenPlayer(sermon)}
                  activeOpacity={0.88}
                >
                  <Image source={{ uri: sermon.thumbnailUrl }} style={styles.sermonThumb} />

                  <View style={styles.sermonInfo}>
                    <Text style={[styles.sermonTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                      {sermon.title}
                    </Text>
                    <Text style={[styles.sermonPreacher, { color: colors.textSecondary }]} numberOfLines={1}>
                      {sermon.preacher}
                    </Text>
                    <Text style={[styles.sermonMeta, { color: colors.textTertiary }]}>
                      {sermon.date}{sermon.durationMinutes > 0 ? ` • ${sermon.durationMinutes} min` : ''}
                    </Text>
                  </View>

                  <View style={styles.sermonActions}>
                    {sermon.isDownloaded && (
                      <Check size={16} color={colors.goldDark} style={{ marginRight: 6 }} />
                    )}
                    <View style={[styles.playCircle, { backgroundColor: colors.burgundyLight }]}>
                      <Play size={14} color={colors.burgundy} fill={colors.burgundy} style={{ marginLeft: 2 }} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  seriesTabs: {
    gap: 8,
    paddingBottom: 16,
  },
  seriesTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  seriesTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  featuredCard: {
    height: 190,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 24,
    justifyContent: 'space-between',
    padding: 18,
  },
  featuredImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  featuredOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(28, 14, 18, 0.55)',
  },
  featuredBadge: {
    backgroundColor: '#C59B27',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  featuredBottom: {},
  featuredTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  featuredPreacher: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
    marginBottom: 12,
  },
  featuredPlayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featuredPlayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6A1324',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredPlayText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  listSection: {
    gap: 12,
  },
  listHeader: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  emptyContainer: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  sermonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  sermonThumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#EAE5DD',
  },
  sermonInfo: {
    flex: 1,
  },
  sermonTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sermonPreacher: {
    fontSize: 12,
    marginTop: 2,
  },
  sermonMeta: {
    fontSize: 11,
    marginTop: 4,
  },
  sermonActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
