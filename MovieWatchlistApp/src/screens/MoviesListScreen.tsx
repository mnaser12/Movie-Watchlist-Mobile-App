import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Movie';
import { getAllMovies } from '../services/movieApi';
import { Movie } from '../types/Movie';

type Props = NativeStackScreenProps<RootStackParamList, 'MoviesList'>;
type FilterOption = 'All' | 'To Watch' | 'Watched';

export default function MoviesListScreen({ navigation }: Props) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<FilterOption>('All');

  const loadMovies = async () => {
    try {
      setLoading(true);
      const data = await getAllMovies();
      setMovies(data);
    } catch (error) {
      console.error('Error loading movies:', error);
      Alert.alert(
        'Connection Error',
        'Could not load movies from the API. Ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMovies();
    }, [])
  );

  const watchedCount = movies.filter((m) => m.status === 'Watched').length;
  const toWatchCount = movies.length - watchedCount;

  const filteredMovies = movies.filter((m) => {
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const renderMovieItem = ({ item }: { item: Movie }) => {
    const isWatched = item.status === 'Watched';
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.75}
        onPress={() => navigation.navigate('MovieDetails', { movieId: item.movieId })}
      >
        <View
          style={[
            styles.accentBar,
            isWatched ? styles.accentWatched : styles.accentToWatch,
          ]}
        />
        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Text style={styles.movieTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <View
              style={[
                styles.badge,
                isWatched ? styles.badgeWatched : styles.badgeToWatch,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  isWatched ? styles.badgeTextWatched : styles.badgeTextToWatch,
                ]}
              >
                {item.status}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.genre}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.releaseYear}</Text>
            </View>
          </View>

          <View style={styles.cardBottomRow}>
            <Text style={styles.directorText} numberOfLines={1}>
              Directed by <Text style={styles.directorName}>{item.director}</Text>
            </Text>
            <Text style={styles.chevron}>›</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Summary Stats Strip */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{movies.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#059669' }]}>{watchedCount}</Text>
          <Text style={styles.statLabel}>Watched</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#D97706' }]}>{toWatchCount}</Text>
          <Text style={styles.statLabel}>To Watch</Text>
        </View>
      </View>

      {/* Search & Filter Controls */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search by title, genre, or director..."
        placeholderTextColor="#94A3B8"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.filterRow}>
        {(['All', 'To Watch', 'Watched'] as FilterOption[]).map((tab) => {
          const active = statusFilter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, active && styles.filterTabActive]}
              onPress={() => setStatusFilter(tab)}
            >
              <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Primary CTA Button */}
      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddMovie')}
      >
        <Text style={styles.addButtonText}>+ Add Movie</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1D4ED8" />
          <Text style={styles.loadingText}>Syncing watchlist...</Text>
        </View>
      ) : filteredMovies.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No Matching Movies</Text>
          <Text style={styles.emptySubtitle}>
            {movies.length === 0
              ? 'Tap "+ Add Movie" above to save your first title to Oracle.'
              : 'Adjust your search or status filter to view more movies.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredMovies}
          keyExtractor={(item) => item.movieId.toString()}
          renderItem={renderMovieItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingHorizontal: 16, paddingTop: 14 },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 19, fontWeight: '800', color: '#0F172A' },
  statLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#E2E8F0', marginVertical: 4 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filterTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  filterTabActive: { backgroundColor: '#EFF6FF', borderColor: '#1D4ED8' },
  filterTabText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  filterTabTextActive: { color: '#1D4ED8', fontWeight: '700' },
  addButton: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  listContent: { paddingBottom: 28 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  accentBar: { width: 5 },
  accentWatched: { backgroundColor: '#10B981' },
  accentToWatch: { backgroundColor: '#F59E0B' },
  cardBody: { flex: 1, padding: 14 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  movieTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeWatched: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0' },
  badgeToWatch: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  badgeTextWatched: { color: '#059669' },
  badgeTextToWatch: { color: '#D97706' },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  chip: { backgroundColor: '#F1F5F9', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 6 },
  chipText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  directorText: { fontSize: 13, color: '#64748B', flex: 1 },
  directorName: { color: '#334155', fontWeight: '600' },
  chevron: { fontSize: 20, fontWeight: '600', color: '#94A3B8', marginLeft: 8 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 14, color: '#64748B', fontWeight: '500' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 20,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
});
