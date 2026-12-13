export type MovieStatus = 'To Watch' | 'Watched';

export type Movie = {
  movieId: number;
  title: string;
  genre: string;
  director: string;
  releaseYear: number;
  status: MovieStatus;
};

export type MoviePayload = {
  title: string;
  genre: string;
  director: string;
  releaseYear: number;
  status: MovieStatus;
};

export type RootStackParamList = {
  MoviesList: undefined;
  AddMovie: undefined;
  MovieDetails: { movieId: number };
  EditMovie: { movie: Movie };
};
