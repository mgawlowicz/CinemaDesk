import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, SIZES, SPACING } from '../../src/constants/theme';
import { CinemaDataService } from '../../src/services/MockDataService';

function MovieItem({ movie, screenings }: { movie: any; screenings: any[] }) {
  const router = useRouter();
  
  if (screenings.length === 0) return null;

  return (
    <TouchableOpacity 
      style={styles.movieCard} 
      onPress={() => router.push({ pathname: '/movie/[id]', params: { id: movie.id } })}
    >
      <Image source={movie.poster} style={styles.poster} resizeMode="cover" />
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle}>{movie.title}</Text>
        <Text style={styles.movieMeta}>{movie.genre} • {movie.durationMinutes} min</Text>
        <View style={styles.timeContainer}>
          {screenings.map(s => (
            <View key={s.id} style={styles.timeBadge}>
              <Text style={styles.timeText}>{s.startTime}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const DAYS = [
  { label: '30.03', value: '2026-03-30', full: 'Dzisiaj, 30 marca' },
  { label: '31.03', value: '2026-03-31', full: 'Jutro, 31 marca' },
  { label: '01.04', value: '2026-04-01', full: 'Pojutrze, 1 kwietnia' },
];

export default function Repertoire() {
  const [selectedDate, setSelectedDate] = useState(DAYS[0].value);
  const [movies, setMovies] = useState(CinemaDataService.getAllMovies());
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      setMovies([...CinemaDataService.getAllMovies()]);
    }
  }, [isFocused]);

  const allScreenings = CinemaDataService.getScreeningsByDate(selectedDate);
  const selectedDayLabel = DAYS.find(d => d.value === selectedDate)?.full;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Repertuar</Text>
          <Text style={styles.subtitle}>{selectedDayLabel}</Text>
        </View>

        <View style={styles.dateSelector}>
          {DAYS.map(day => (
            <TouchableOpacity 
              key={day.value} 
              style={[styles.dateButton, selectedDate === day.value && styles.dateButtonActive]}
              onPress={() => setSelectedDate(day.value)}
            >
              <Text style={[styles.dateButtonText, selectedDate === day.value && styles.dateButtonTextActive]}>
                {day.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.list}>
          {movies.map(m => (
            <MovieItem 
              key={m.id} 
              movie={m} 
              screenings={allScreenings.filter(s => s.movieId === m.id)} 
            />
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.lg,
  },
  header: {
    gap: SPACING.xs,
  },
  title: {
    color: COLORS.text,
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  dateSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  dateButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  dateButtonTextActive: {
    color: COLORS.text,
  },
  list: {
    gap: SPACING.md,
  },
  movieCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  poster: {
    width: 80,
    height: 120,
    backgroundColor: COLORS.border,
    borderRadius: 8,
  },
  movieInfo: {
    flex: 1,
    gap: SPACING.xs,
    justifyContent: 'center',
  },
  movieTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  movieMeta: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    marginBottom: SPACING.xs,
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  timeBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeText: {
    color: COLORS.text,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
});
