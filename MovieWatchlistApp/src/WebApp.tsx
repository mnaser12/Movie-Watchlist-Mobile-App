import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import MoviesListScreen from './screens/MoviesListScreen';
import AddMovieScreen from './screens/AddMovieScreen';
import MovieDetailsScreen from './screens/MovieDetailsScreen';
import EditMovieScreen from './screens/EditMovieScreen';
import { Movie } from './types/Movie';

Alert.alert = (title: string, message?: string, buttons?: any[]) => {
  const fullText = message ? `${title}\n\n${message}` : title;
  if (buttons && buttons.length > 1) {
    const confirmed = window.confirm(fullText);
    if (confirmed) {
      const actionBtn = buttons.find((b) => b.style === 'destructive') || buttons[buttons.length - 1];
      actionBtn?.onPress?.();
    } else {
      const cancelBtn = buttons.find((b) => b.style === 'cancel');
      cancelBtn?.onPress?.();
    }
  } else {
    window.alert(fullText);
    buttons?.[0]?.onPress?.();
  }
};

type RouteState =
  | { name: 'MoviesList' }
  | { name: 'AddMovie' }
  | { name: 'MovieDetails'; params: { movieId: number } }
  | { name: 'EditMovie'; params: { movie: Movie } };

export default function WebApp() {
  const [history, setHistory] = useState<RouteState[]>([{ name: 'MoviesList' }]);
  const current = history[history.length - 1];

  const navigation: any = {
    navigate: (name: any, params?: any) => {
      if (name === 'MoviesList') {
        setHistory([{ name: 'MoviesList' }]);
      } else {
        setHistory((prev) => [...prev, { name, params }]);
      }
    },
    goBack: () => {
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    },
  };

  const titles: Record<RouteState['name'], string> = {
    MoviesList: 'Movie Watchlist',
    AddMovie: 'Add New Movie',
    MovieDetails: 'Movie Details',
    EditMovie: 'Edit Movie',
  };

  return (
    <NavigationContainer>
      <View style={styles.shell}>
        <View style={styles.header}>
          {history.length > 1 ? (
            <TouchableOpacity onPress={navigation.goBack} style={styles.backBtn}>
              <Text style={styles.backText}>{'< Back'}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.backPlaceholder} />
          )}
          <Text style={styles.headerTitle}>{titles[current.name]}</Text>
          <View style={styles.backPlaceholder} />
        </View>

        <View style={styles.body}>
          {current.name === 'MoviesList' && (
            <MoviesListScreen navigation={navigation} route={{ key: 'MoviesList', name: 'MoviesList' } as any} />
          )}
          {current.name === 'AddMovie' && (
            <AddMovieScreen navigation={navigation} route={{ key: 'AddMovie', name: 'AddMovie' } as any} />
          )}
          {current.name === 'MovieDetails' && (
            <MovieDetailsScreen
              navigation={navigation}
              route={{ key: 'MovieDetails', name: 'MovieDetails', params: current.params } as any}
            />
          )}
          {current.name === 'EditMovie' && (
            <EditMovieScreen
              navigation={navigation}
              route={{ key: 'EditMovie', name: 'EditMovie', params: current.params } as any}
            />
          )}
        </View>
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: '#F8FAFC', minHeight: '100vh' as any },
  header: {
    height: 56,
    backgroundColor: '#1E3A8A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  backBtn: { width: 70 },
  backText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  backPlaceholder: { width: 70 },
  body: { flex: 1 },
});
