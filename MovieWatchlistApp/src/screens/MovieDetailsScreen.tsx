import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Movie';
import { getMovieById, deleteMovie } from '../services/movieApi';
import { Movie } from '../types/Movie';

type Props = NativeStackScreenProps<RootStackParamList, 'MovieDetails'>;

export default function MovieDetailsScreen({ route, navigation }: Props) {
  const { movieId } = route.params;
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleting, setDeleting] = useState<boolean>(false);

  const loadMovie = async () => {
    try {
      setLoading(true);
      const data = await getMovieById(movieId);
      setMovie(data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      Alert.alert('Error', 'Could not load movie details.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMovie();
    }, [movieId])
  );

  const handleDelete = () => {
    if (!movie) return;

    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${movie.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteMovie(movie.movieId);
              Alert.alert('Deleted', 'Movie removed from watchlist.');
              navigation.navigate('MoviesList');
            } catch (error) {
              console.error('Error deleting movie:', error);
              Alert.alert('Error', 'Failed to delete movie.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (!movie) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Movie not found.</Text>
      </View>
    );
  }

  const isWatched = movie.status === 'Watched';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.idPill}>
            <Text style={styles.idPillText}>ID #{movie.movieId}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isWatched ? styles.badgeWatched : styles.badgeToWatch,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isWatched ? styles.textWatched : styles.textToWatch,
              ]}
            >
              {movie.status}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{movie.title}</Text>
        <Text style={styles.subtitle}>
          {movie.genre} • {movie.releaseYear}
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionHeading}>MOVIE INFORMATION</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Genre</Text>
          <Text style={styles.detailValue}>{movie.genre}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Director</Text>
          <Text style={styles.detailValue}>{movie.director}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Release Year</Text>
          <Text style={styles.detailValue}>{movie.releaseYear}</Text>
        </View>

        <View style={[styles.detailRow, styles.lastRow]}>
          <Text style={styles.detailLabel}>Watch Status</Text>
          <Text
            style={[
              styles.detailValue,
              { color: isWatched ? '#059669' : '#D97706', fontWeight: '700' },
            ]}
          >
            {movie.status}
          </Text>
        </View>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.editButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('EditMovie', { movie })}
          disabled={deleting}
        >
          <Text style={styles.buttonText}>Edit Movie</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          activeOpacity={0.85}
          onPress={handleDelete}
          disabled={deleting}
        >
          <Text style={styles.buttonText}>
            {deleting ? 'Deleting...' : 'Delete Movie'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 32 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  errorText: { fontSize: 16, color: '#64748B', fontWeight: '600' },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  idPill: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  idPillText: { fontSize: 12, fontWeight: '700', color: '#1D4ED8' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeWatched: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0' },
  badgeToWatch: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  textWatched: { color: '#059669' },
  textToWatch: { color: '#D97706' },
  title: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  subtitle: { fontSize: 14, fontWeight: '500', color: '#64748B' },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeading: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: '#94A3B8', marginBottom: 10 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  lastRow: { borderBottomWidth: 0, paddingBottom: 2 },
  detailLabel: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  detailValue: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  buttonRow: { flexDirection: 'row', gap: 12 },
  editButton: {
    flex: 1,
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
