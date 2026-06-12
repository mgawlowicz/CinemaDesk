import { Movie, Screening, DashboardStats } from '../types/cinema';
import { getPopularMovies, getMovieDetails } from './MovieApiService';

let MOCK_MOVIES: Movie[] = [];

const MOCK_SCREENINGS: Screening[] = [
  { id: 's1', movieId: '1', startTime: '15:00', date: '2026-03-30', room: 'Sala 1', availableSeats: 45, totalSeats: 120 },
  { id: 's2', movieId: '1', startTime: '20:00', date: '2026-03-30', room: 'Sala 2', availableSeats: 12, totalSeats: 80 },
  { id: 's3', movieId: '2', startTime: '16:30', date: '2026-03-30', room: 'Sala 3', availableSeats: 100, totalSeats: 150 },
  { id: 's4', movieId: '2', startTime: '21:15', date: '2026-03-30', room: 'Sala 1', availableSeats: 30, totalSeats: 120 },
  { id: 's5', movieId: '3', startTime: '14:00', date: '2026-03-30', room: 'Sala 2', availableSeats: 5, totalSeats: 80 },
  { id: 's6', movieId: '3', startTime: '19:30', date: '2026-03-30', room: 'Sala 3', availableSeats: 80, totalSeats: 120 },
  { id: 's6_1', movieId: '4', startTime: '17:00', date: '2026-03-30', room: 'Sala 1', availableSeats: 55, totalSeats: 120 },
  { id: 's6_2', movieId: '4', startTime: '22:30', date: '2026-03-30', room: 'Sala 2', availableSeats: 64, totalSeats: 80 },
  { id: 's6_3', movieId: '5', startTime: '18:00', date: '2026-03-30', room: 'Sala 3', availableSeats: 92, totalSeats: 150 },
  { id: 's6_4', movieId: '5', startTime: '23:00', date: '2026-03-30', room: 'Sala 1', availableSeats: 10, totalSeats: 120 },
  
  { id: 's7', movieId: '1', startTime: '14:30', date: '2026-03-31', room: 'Sala 1', availableSeats: 80, totalSeats: 120 },
  { id: 's7_2', movieId: '1', startTime: '19:00', date: '2026-03-31', room: 'Sala 2', availableSeats: 40, totalSeats: 80 },
  { id: 's8', movieId: '3', startTime: '16:00', date: '2026-03-31', room: 'Sala 3', availableSeats: 25, totalSeats: 150 },
  { id: 's8_2', movieId: '3', startTime: '21:30', date: '2026-03-31', room: 'Sala 1', availableSeats: 70, totalSeats: 120 },
  { id: 's9', movieId: '5', startTime: '17:30', date: '2026-03-31', room: 'Sala 2', availableSeats: 110, totalSeats: 80 },
  { id: 's9_2', movieId: '5', startTime: '22:45', date: '2026-03-31', room: 'Sala 3', availableSeats: 15, totalSeats: 150 },
  
  { id: 's10', movieId: '2', startTime: '15:00', date: '2026-04-01', room: 'Sala 1', availableSeats: 90, totalSeats: 120 },
  { id: 's10_2', movieId: '2', startTime: '20:30', date: '2026-04-01', room: 'Sala 2', availableSeats: 5, totalSeats: 80 },
  { id: 's11', movieId: '3', startTime: '16:30', date: '2026-04-01', room: 'Sala 3', availableSeats: 40, totalSeats: 150 },
  { id: 's11_2', movieId: '3', startTime: '21:15', date: '2026-04-01', room: 'Sala 1', availableSeats: 85, totalSeats: 120 },
  { id: 's12', movieId: '4', startTime: '13:30', date: '2026-04-01', room: 'Sala 2', availableSeats: 70, totalSeats: 80 },
  { id: 's12_2', movieId: '4', startTime: '18:45', date: '2026-04-01', room: 'Sala 3', availableSeats: 105, totalSeats: 150 },
  { id: 's13', movieId: '5', startTime: '17:45', date: '2026-04-01', room: 'Sala 1', availableSeats: 62, totalSeats: 120 },
  { id: 's13_2', movieId: '5', startTime: '22:30', date: '2026-04-01', room: 'Sala 2', availableSeats: 33, totalSeats: 80 },
];

let reportedIssues: any[] = [];
const bookedSeatsCache: Record<string, string[]> = {};

export class CinemaDataService {
  static async loadMoviesFromApi() {
    try {
      const apiMovies = await getPopularMovies();
      if (apiMovies && apiMovies.length > 0) {
        MOCK_MOVIES = apiMovies;

        const idMapping: Record<string, string> = {
          '1': apiMovies[0]?.id || '',
          '2': apiMovies[1]?.id || '',
          '3': apiMovies[2]?.id || '',
          '4': apiMovies[3]?.id || '',
          '5': apiMovies[4]?.id || '',
        };

        for (let i = 0; i < MOCK_SCREENINGS.length; i++) {
          const screening = MOCK_SCREENINGS[i];
          if (idMapping[screening.movieId]) {
            screening.movieId = idMapping[screening.movieId];
          }
        }

        for (let i = 0; i < apiMovies.length; i++) {
          const movie = apiMovies[i];
          const index = i;
          getMovieDetails(movie.id).then(detail => {
            if (detail) {
              MOCK_MOVIES[index].durationMinutes = detail.durationMinutes;
              MOCK_MOVIES[index].genre = detail.genre;
              MOCK_MOVIES[index].cast = detail.cast;
            }
          }).catch(err => console.error(err));
        }

        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  }

  static getDashboardStats(): DashboardStats {
    let openIssues = 0;
    for (let i = 0; i < reportedIssues.length; i++) {
      if (reportedIssues[i].status === 'open') {
        openIssues++;
      }
    }
    return {
      ticketsSoldToday: 342,
      revenueToday: 8550.00,
      activeScreenings: 5,
      issuesReported: openIssues,
    };
  }

  static reportIssue(issue: { category: string, categoryLabel: string, room: string, description: string, isUrgent: boolean }) {
    const newIssue = {
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      status: 'open',
      category: issue.category,
      categoryLabel: issue.categoryLabel,
      room: issue.room,
      description: issue.description,
      isUrgent: issue.isUrgent
    };
    reportedIssues.push(newIssue);
    return newIssue;
  }

  static getAllIssues() {
    let list = [];
    for (let i = reportedIssues.length - 1; i >= 0; i--) {
      list.push(reportedIssues[i]);
    }
    return list;
  }

  static resolveIssue(id: string) {
    for (let i = 0; i < reportedIssues.length; i++) {
      if (reportedIssues[i].id === id) {
        reportedIssues[i].status = 'resolved';
        return true;
      }
    }
    return false;
  }

  static getTodayScreenings(): Screening[] {
    let list = [];
    for (let i = 0; i < MOCK_SCREENINGS.length; i++) {
      if (MOCK_SCREENINGS[i].date === '2026-03-30') {
        list.push(MOCK_SCREENINGS[i]);
      }
    }
    return list;
  }

  static getScreeningsByDate(date: string): Screening[] {
    let list = [];
    for (let i = 0; i < MOCK_SCREENINGS.length; i++) {
      if (MOCK_SCREENINGS[i].date === date) {
        list.push(MOCK_SCREENINGS[i]);
      }
    }
    return list;
  }

  static getMovieById(id: string): Movie | undefined {
    for (let i = 0; i < MOCK_MOVIES.length; i++) {
      if (MOCK_MOVIES[i].id === id) {
        return MOCK_MOVIES[i];
      }
    }
    return undefined;
  }

  static getAllMovies(): Movie[] {
    return MOCK_MOVIES;
  }

  static getScreeningsByMovieId(movieId: string): Screening[] {
    let list = [];
    for (let i = 0; i < MOCK_SCREENINGS.length; i++) {
      if (MOCK_SCREENINGS[i].movieId === movieId) {
        list.push(MOCK_SCREENINGS[i]);
      }
    }
    return list;
  }

  static getScreeningById(id: string): Screening | undefined {
    for (let i = 0; i < MOCK_SCREENINGS.length; i++) {
      if (MOCK_SCREENINGS[i].id === id) {
        return MOCK_SCREENINGS[i];
      }
    }
    return undefined;
  }

  static getBookedSeats(screeningId: string): string[] {
    return bookedSeatsCache[screeningId] || [];
  }

  static bookSeats(screeningId: string, seats: string[]) {
    if (!bookedSeatsCache[screeningId]) {
      bookedSeatsCache[screeningId] = [];
    }
    bookedSeatsCache[screeningId].push(...seats);

    // Aktualizujemy wolne miejsca na seansie
    const screening = MOCK_SCREENINGS.find(s => s.id === screeningId);
    if (screening) {
      screening.availableSeats = Math.max(0, screening.availableSeats - seats.length);
    }
  }

  static getMovieStats(movieId: string) {
    let index = -1;
    for (let i = 0; i < MOCK_MOVIES.length; i++) {
      if (MOCK_MOVIES[i].id === movieId) {
        index = i;
        break;
      }
    }
    const statsList = [
      { sold: 120, revenue: 3000, occupancy: '85%' },
      { sold: 45, revenue: 1125, occupancy: '40%' },
      { sold: 88, revenue: 2200, occupancy: '65%' },
      { sold: 60, revenue: 1500, occupancy: '50%' },
      { sold: 110, revenue: 2750, occupancy: '80%' },
    ];
    if (index >= 0 && index < statsList.length) {
      return statsList[index];
    }
    return { sold: 0, revenue: 0, occupancy: '0%' };
  }
}
