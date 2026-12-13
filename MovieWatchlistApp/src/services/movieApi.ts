import axios from 'axios';
import { Platform } from 'react-native';

export interface Movie {
  movieId: number;
  title: string;
  genre: string;
  director: string;
  releaseYear: number;
  status: 'Watched' | 'To Watch';
}

export type MoviePayload = Omit<Movie, 'movieId'>;

const API_BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api/movies'
    : 'http://10.0.2.2:5000/api/movies';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Server request timed out. Please verify the API is running.'));
    }
    const detail = error.response?.data?.detail || error.response?.data?.title;
    if (detail) {
      return Promise.reject(new Error(detail));
    }
    return Promise.reject(error);
  }
);

export const getAllMovies = async (): Promise<Movie[]> => {
  const response = await apiClient.get<Movie[]>('');
  return response.data;
};

export const getMovieById = async (id: number): Promise<Movie> => {
  const response = await apiClient.get<Movie>(`/${id}`);
  return response.data;
};

export const addMovie = async (movie: MoviePayload): Promise<Movie> => {
  const response = await apiClient.post<Movie>('', movie);
  return response.data;
};

export const updateMovie = async (id: number, movie: MoviePayload): Promise<void> => {
  await apiClient.put(`/${id}`, { ...movie, movieId: id });
};

export const deleteMovie = async (id: number): Promise<void> => {
  await apiClient.delete(`/${id}`);
};
