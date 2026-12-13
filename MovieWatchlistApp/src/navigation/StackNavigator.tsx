import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/Movie';
import MoviesListScreen from '../screens/MoviesListScreen';
import AddMovieScreen from '../screens/AddMovieScreen';
import MovieDetailsScreen from '../screens/MovieDetailsScreen';
import EditMovieScreen from '../screens/EditMovieScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const StackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="MoviesList"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1E3A8A',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="MoviesList"
        component={MoviesListScreen}
        options={{ title: 'Movie Watchlist' }}
      />
      <Stack.Screen
        name="AddMovie"
        component={AddMovieScreen}
        options={{ title: 'Add New Movie' }}
      />
      <Stack.Screen
        name="MovieDetails"
        component={MovieDetailsScreen}
        options={{ title: 'Movie Details' }}
      />
      <Stack.Screen
        name="EditMovie"
        component={EditMovieScreen}
        options={{ title: 'Edit Movie' }}
      />
    </Stack.Navigator>
  );
};

export default StackNavigator;
