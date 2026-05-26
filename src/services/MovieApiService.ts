import { Movie } from '../types/cinema';

const API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;

export async function getPopularMovies(): Promise<Movie[]> {
  try {
    const url = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=pl-PL`;
    const response = await fetch(url);
    const data = await response.json();

    return data.results.map((item: any) => {
      return {
        id: item.id.toString(),
        title: item.title,
        durationMinutes: 120,
        genre: 'Film',
        format: '2D',
        poster: { uri: `https://image.tmdb.org/t/p/w500${item.poster_path}` },
        description: item.overview,
        baseTicketPrice: 25,
        cast: [],
      };
    });
  } catch (error) {
    console.error('Błąd pobierania popularnych filmów:', error);
    return [];
  }
}

export async function getMovieDetails(movieId: string): Promise<Movie | null> {
  try {
    const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}&language=pl-PL&append_to_response=credits`;
    const response = await fetch(url);
    const data = await response.json();

    const cast = data.credits?.cast?.slice(0, 5).map((actor: any) => {
      return {
        name: actor.name,
        role: actor.character,
        image: actor.profile_path ? { uri: `https://image.tmdb.org/t/p/w185${actor.profile_path}` } : null,
      };
    }) || [];

    return {
      id: data.id.toString(),
      title: data.title,
      durationMinutes: data.runtime || 120,
      genre: data.genres?.[0]?.name || 'Dramat',
      format: '2D',
      poster: { uri: `https://image.tmdb.org/t/p/w500${data.poster_path}` },
      description: data.overview || 'Brak opisu w języku polskim.',
      baseTicketPrice: 25,
      cast: cast,
    };
  } catch (error) {
    console.error('Błąd pobierania szczegółów filmu:', error);
    return null;
  }
}
