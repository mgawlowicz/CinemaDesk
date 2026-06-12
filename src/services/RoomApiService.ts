import { CinemaRoom } from '../types/cinema';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const USER_ID = 10;

// domyślne sale kinowe
const DEFAULT_ROOMS: CinemaRoom[] = [
  { id: '1', name: 'Sala 1 (IMAX)', capacity: 150, status: 'available', statusLabel: 'Dostępna', notes: 'Wszystkie systemy sprawne.' },
  { id: '2', name: 'Sala 2 (VIP)', capacity: 40, status: 'cleaning', statusLabel: 'Sprzątanie', notes: 'Sprzątanie po seansie o 20:00.' },
  { id: '3', name: 'Sala 3 (3D)', capacity: 120, status: 'maintenance', statusLabel: 'Konserwacja', notes: 'Wymiana żarówki w projektorze.' },
];

// lokalny cache na sale
let roomsCache: CinemaRoom[] = [];

export class RoomApiService {
  static async getRooms(): Promise<CinemaRoom[]> {
    try {
      // zapytanie GET do api
      const response = await fetch(`${API_URL}?userId=${USER_ID}`);
      await response.json();

      // ladowanie domyslnych sal na start
      if (roomsCache.length === 0) {
        roomsCache = [...DEFAULT_ROOMS];
      }

      return roomsCache;
    } catch (error) {
      console.error('Błąd GET (getRooms):', error);
      if (roomsCache.length === 0) {
        roomsCache = [...DEFAULT_ROOMS];
      }
      return roomsCache;
    }
  }

  static async addRoom(room: Omit<CinemaRoom, 'id'>): Promise<CinemaRoom> {
    try {
      const bodyDetails = {
        capacity: room.capacity,
        status: room.status,
        statusLabel: room.statusLabel,
        notes: room.notes || '',
      };

      // zapytanie POST do api
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: room.name,
          body: JSON.stringify(bodyDetails),
          userId: USER_ID,
        }),
      });

      const data = await response.json();
      const newRoom: CinemaRoom = {
        id: data.id.toString(),
        name: room.name,
        capacity: room.capacity,
        status: room.status,
        statusLabel: room.statusLabel,
        notes: room.notes,
      };

      roomsCache.push(newRoom);
      return newRoom;
    } catch (error) {
      console.error('Błąd POST (addRoom):', error);
      // fallback lokalny
      const fallbackRoom: CinemaRoom = {
        id: Math.random().toString(36).substr(2, 9),
        ...room,
      };
      roomsCache.push(fallbackRoom);
      return fallbackRoom;
    }
  }

  static async updateRoomStatus(roomId: string, status: 'available' | 'cleaning' | 'maintenance', statusLabel: string, notes?: string): Promise<boolean> {
    try {
      const room = roomsCache.find(r => r.id === roomId);
      if (!room) return false;

      const bodyDetails = {
        capacity: room.capacity,
        status: status,
        statusLabel: statusLabel,
        notes: notes || room.notes || '',
      };

      // zapytanie PUT do api
      const targetId = parseInt(roomId) <= 100 ? roomId : '1';
      const response = await fetch(`${API_URL}/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: parseInt(targetId),
          title: room.name,
          body: JSON.stringify(bodyDetails),
          userId: USER_ID,
        }),
      });

      if (response.ok) {
        // aktualizacja lokalnego cache
        const cacheIndex = roomsCache.findIndex(r => r.id === roomId);
        if (cacheIndex !== -1) {
          roomsCache[cacheIndex].status = status;
          roomsCache[cacheIndex].statusLabel = statusLabel;
          if (notes !== undefined) {
            roomsCache[cacheIndex].notes = notes;
          }
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Błąd PUT (updateRoomStatus):', error);
      // fallback lokalny
      const cacheIndex = roomsCache.findIndex(r => r.id === roomId);
      if (cacheIndex !== -1) {
        roomsCache[cacheIndex].status = status;
        roomsCache[cacheIndex].statusLabel = statusLabel;
        if (notes !== undefined) {
          roomsCache[cacheIndex].notes = notes;
        }
        return true;
      }
      return false;
    }
  }
}
