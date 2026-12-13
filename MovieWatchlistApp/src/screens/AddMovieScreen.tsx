import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Movie';
import { addMovie } from '../services/movieApi';

type Props = NativeStackScreenProps<RootStackParamList, 'AddMovie'>;

export default function AddMovieScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [director, setDirector] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [status, setStatus] = useState<'To Watch' | 'Watched'>('To Watch');
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !genre.trim() || !director.trim() || !releaseYear.trim()) {
      Alert.alert('Validation Error', 'Please fill in all fields.');
      return;
    }

    const parsedYear = parseInt(releaseYear, 10);
    if (isNaN(parsedYear) || parsedYear < 1888 || parsedYear > 2100) {
      Alert.alert('Validation Error', 'Please enter a valid 4-digit release year.');
      return;
    }

    try {
      setSubmitting(true);
      await addMovie({
        title: title.trim(),
        genre: genre.trim(),
        director: director.trim(),
        releaseYear: parsedYear,
        status,
      });

      Alert.alert('Success', 'Movie added successfully.');
      navigation.goBack();
    } catch (error) {
      console.error('Error adding movie:', error);
      Alert.alert('Error', 'Failed to add movie. Please check your API connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>NEW WATCHLIST ENTRY</Text>

        <Text style={styles.label}>Movie Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Oppenheimer"
          placeholderTextColor="#94A3B8"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Genre *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Sci-Fi, Drama, Thriller"
          placeholderTextColor="#94A3B8"
          value={genre}
          onChangeText={setGenre}
        />

        <Text style={styles.label}>Director *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Christopher Nolan"
          placeholderTextColor="#94A3B8"
          value={director}
          onChangeText={setDirector}
        />

        <Text style={styles.label}>Release Year *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 2024"
          placeholderTextColor="#94A3B8"
          keyboardType="numeric"
          maxLength={4}
          value={releaseYear}
          onChangeText={setReleaseYear}
        />

        <Text style={styles.label}>Watch Status *</Text>
        <View style={styles.statusRow}>
          {(['To Watch', 'Watched'] as const).map((option) => {
            const active = status === option;
            return (
              <TouchableOpacity
                key={option}
                activeOpacity={0.8}
                style={[styles.statusOption, active && styles.statusOptionActive]}
                onPress={() => setStatus(option)}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    active && styles.statusOptionTextActive,
                  ]}
                >
                  {active ? `✓  ${option}` : option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.cancelButton}
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
          disabled={submitting}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={submitting}
        >
          <Text style={styles.saveButtonText}>
            {submitting ? 'Saving...' : 'Save Movie'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 32 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: '#94A3B8', marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#0F172A',
  },
  statusRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  statusOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  statusOptionActive: { backgroundColor: '#EFF6FF', borderColor: '#1D4ED8' },
  statusOptionText: { color: '#475569', fontWeight: '600', fontSize: 14 },
  statusOptionTextActive: { color: '#1D4ED8', fontWeight: '700' },
  buttonRow: { flexDirection: 'row', gap: 12 },
  saveButton: {
    flex: 1.3,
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
  saveButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: { color: '#475569', fontSize: 15, fontWeight: '600' },
});
