import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { StatCard } from '../../src/components/StatCard';
import { COLORS, SIZES, SPACING } from '../../src/constants/theme';
import { CinemaDataService } from '../../src/services/MockDataService';

function ScreeningItem({ screening }: { screening: any }) {
  const router = useRouter();
  const movie = CinemaDataService.getMovieById(screening.movieId);
  return (
    <TouchableOpacity 
      style={styles.screeningCard}
      onPress={() => router.push({ pathname: '/movie/[id]', params: { id: screening.movieId, screeningId: screening.id } })}
    >
      <View style={styles.movieHeader}>
        <Text style={styles.screeningMovieTitle}>{movie?.title || 'Nieznany'}</Text>
        <Text style={styles.screeningDetails}>{screening.startTime}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{screening.availableSeats} wolne</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const isFocused = useIsFocused();
  
  const [stats, setStats] = useState(CinemaDataService.getDashboardStats());
  const [screenings, setScreenings] = useState(CinemaDataService.getTodayScreenings());

  useEffect(() => {
    if (isFocused) {
      setStats(CinemaDataService.getDashboardStats());
      setScreenings(CinemaDataService.getTodayScreenings());
    }
  }, [isFocused]);


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        <View style={styles.header}>
          <Text style={styles.title}>Cześć, Mateusz!</Text>
          <Text style={styles.subtitle}>Zobacz podsumowanie na dzisiaj</Text>
        </View>

        <View style={styles.actionButtonsRow}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: COLORS.danger }]}
            onPress={() => router.push('/report')}
          >
            <Ionicons name="alert-circle" size={20} color={COLORS.text} />
            <Text style={styles.actionButtonText}>Zgłoś awarię</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
            onPress={() => router.push('/scanner')}
          >
            <Ionicons name="qr-code" size={20} color={COLORS.text} />
            <Text style={styles.actionButtonText}>Skanuj bilet</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.roomsManageButton}
          onPress={() => router.push('/rooms')}
        >
          <Ionicons name="business" size={20} color={COLORS.primary} />
          <Text style={styles.roomsManageButtonText}>Zarządzanie salami kinowymi</Text>
        </TouchableOpacity>

        <View style={styles.statsGrid}>
          <StatCard title="Sprzedane Bilety" value={stats.ticketsSoldToday} />
          <StatCard title="Utarg (PLN)" value={`${stats.revenueToday} zł`} />
          <StatCard title="Trwające Seanse" value={stats.activeScreenings} />
          <StatCard 
            title="Zgłoszone Usterki" 
            value={stats.issuesReported} 
            onPress={() => router.push('/issues')}
          />
        </View>



        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Najbliższe seanse</Text>

          <Text style={styles.roomLabel}>SALA 1</Text>
          <View style={styles.roomGroup}>
            {screenings.filter(s => s.room === 'Sala 1').map(s => (
              <ScreeningItem key={s.id} screening={s} />
            ))}
          </View>

          <Text style={styles.roomLabel}>SALA 2</Text>
          <View style={styles.roomGroup}>
            {screenings.filter(s => s.room === 'Sala 2').map(s => (
              <ScreeningItem key={s.id} screening={s} />
            ))}
          </View>

          <Text style={styles.roomLabel}>SALA 3</Text>
          <View style={styles.roomGroup}>
            {screenings.filter(s => s.room === 'Sala 3').map(s => (
              <ScreeningItem key={s.id} screening={s} />
            ))}
          </View>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    gap: SPACING.sm,
  },
  actionButtonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  roomsManageButton: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.primary,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    gap: SPACING.sm,
    marginTop: -SPACING.sm,
  },
  roomsManageButtonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  roomLabel: {
    color: COLORS.primary,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  roomGroup: {
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  screeningCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    gap: SPACING.md,
  },
  movieHeader: {
    flex: 1,
  },
  screeningMovieTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  screeningDetails: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
  },
  badge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
  },
  badgeText: {
    color: COLORS.text,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
});
