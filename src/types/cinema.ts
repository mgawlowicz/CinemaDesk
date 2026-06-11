export interface CastMember {
  name: string;
  role: string;
  image?: any;
}

export interface Movie {
  id: string;
  title: string;
  durationMinutes: number;
  genre: string;
  format: string;
  poster: any;
  description: string;
  baseTicketPrice: number;
  cast: CastMember[];
}

export interface Screening {
  id: string;
  movieId: string;
  startTime: string;
  date: string;
  room: string;
  availableSeats: number;
  totalSeats: number;
}

export interface DashboardStats {
  ticketsSoldToday: number;
  revenueToday: number;
  activeScreenings: number;
  issuesReported: number;
}

export interface TicketIssue {
  id: string;
  createdAt: string;
  category: string;
  categoryLabel: string;
  room: string;
  description: string;
  isUrgent: boolean;
  status: 'open' | 'resolved';
}

export interface CinemaRoom {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'cleaning' | 'maintenance';
  statusLabel: string;
  notes?: string;
}




