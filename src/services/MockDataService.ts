import { Movie, Screening, DashboardStats, TicketIssue } from '../types/cinema';

const MOCK_MOVIES: Movie[] = [
  { 
    id: '1', title: 'Diuna: Część Druga', durationMinutes: 166, genre: 'Sci-Fi', 
    format: 'IMAX 2D',
    poster: require('../../assets/images/posters/Dune-Part-Two.webp'),
    description: 'Książę Paul Atryda jednoczy się z Chani i Fremenami, dążąc do zemsty na spiskowcach, którzy zniszczyli jego rodzinę.',
    baseTicketPrice: 35.00,
    cast: [
      { name: 'Timothée Chalamet', role: 'Paul Atryda' },
      { name: 'Zendaya', role: 'Chani' },
      { name: 'Rebecca Ferguson', role: 'Lady Jessica' },
    ]
  },
  { 
    id: '2', title: 'Oppenheimer', durationMinutes: 180, genre: 'Dramat/Biograficzny', 
    format: '2D',
    poster: require('../../assets/images/posters/Oppenheimer.webp'),
    description: 'Historia amerykańskiego naukowca J. Roberta Oppenheimera i jego roli w zbudowaniu bomby atomowej.',
    baseTicketPrice: 25.00,
    cast: [
      { name: 'Cillian Murphy', role: 'J. Robert Oppenheimer' },
      { name: 'Emily Blunt', role: 'Kitty Oppenheimer' },
      { name: 'Robert Downey Jr.', role: 'Lewis Strauss' },
    ]
  },
  { 
    id: '3', title: 'The Batman', durationMinutes: 176, genre: 'Akcja/Kryminał', 
    format: '2D',
    poster: require('../../assets/images/posters/Batman.webp'),
    description: 'W drugim roku walki z przestępczością Batman odkrywa korupcję w Gotham City, która łączy się z jego własną rodziną.',
    baseTicketPrice: 28.00,
    cast: [
      { name: 'Robert Pattinson', role: 'Bruce Wayne / Batman' },
      { name: 'Zoë Kravitz', role: 'Selina Kyle / Catwoman' },
      { name: 'Paul Dano', role: 'Edward Nashton / Riddler' },
    ]
  },
];

const MOCK_SCREENINGS: Screening[] = [
  { id: 's1', movieId: '1', startTime: '17:30', date: '2026-03-30', room: 'Sala 1', availableSeats: 45, totalSeats: 120 },
  { id: 's2', movieId: '2', startTime: '18:15', date: '2026-03-30', room: 'Sala 2', availableSeats: 12, totalSeats: 80 },
  { id: 's3', movieId: '3', startTime: '19:00', date: '2026-03-30', room: 'Sala 3', availableSeats: 100, totalSeats: 150 },
  { id: 's4', movieId: '2', startTime: '20:30', date: '2026-03-30', room: 'Sala 1', availableSeats: 30, totalSeats: 120 },
  { id: 's5', movieId: '1', startTime: '21:00', date: '2026-03-30', room: 'Sala 2', availableSeats: 5, totalSeats: 80 },
  { id: 's6', movieId: '3', startTime: '22:15', date: '2026-03-30', room: 'Sala 1', availableSeats: 80, totalSeats: 120 },
];

// Pamięć podręczna dla zgłoszonych awarii
let reportedIssues: any[] = [];

export class CinemaDataService {
  static getDashboardStats(): DashboardStats {
    return {
      ticketsSoldToday: 342,
      revenueToday: 8550.00,
      activeScreenings: 5,
      issuesReported: reportedIssues.filter(i => i.status === 'open').length, // Tylko aktywne
    };
  }

  static reportIssue(issue: { category: string, categoryLabel: string, room: string, description: string, isUrgent: boolean }) {
    const newIssue = {
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      status: 'open',
      ...issue
    };
    reportedIssues.push(newIssue);
    return newIssue;
  }


  static getAllIssues() {
    return [...reportedIssues].reverse(); // Najnowsze na górze
  }

  static resolveIssue(id: string) {
    const index = reportedIssues.findIndex(i => i.id === id);
    if (index !== -1) {
      reportedIssues[index].status = 'resolved';
      return true;
    }
    return false;
  }

  static getTodayScreenings(): Screening[] {
    return MOCK_SCREENINGS.filter(s => s.date === '2026-03-30');
  }

  static getScreeningsByDate(date: string): Screening[] {
    return MOCK_SCREENINGS.filter(s => s.date === date);
  }

  static getMovieById(id: string): Movie | undefined {
    return MOCK_MOVIES.find(m => m.id === id);
  }

  static getAllMovies(): Movie[] {
    return MOCK_MOVIES;
  }

  static getScreeningsByMovieId(movieId: string): Screening[] {
    return MOCK_SCREENINGS.filter(s => s.movieId === movieId);
  }

  static getScreeningById(id: string): Screening | undefined {
    return MOCK_SCREENINGS.find(s => s.id === id);
  }

  static getMovieStats(movieId: string) {
    const stats: Record<string, any> = {
      '1': { sold: 120, revenue: 3000, occupancy: '85%' },
      '2': { sold: 45, revenue: 1125, occupancy: '40%' },
      '3': { sold: 88, revenue: 2200, occupancy: '65%' },
    };
    return stats[movieId] || { sold: 0, revenue: 0, occupancy: '0%' };
  }
}
