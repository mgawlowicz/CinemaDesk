import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COLORS, SIZES, SPACING } from '../../src/constants/theme';
import { CinemaDataService } from '../../src/services/MockDataService';
import { Ionicons } from '@expo/vector-icons';

export default function MovieDetails() {
  const { id, screeningId } = useLocalSearchParams();
  const router = useRouter();
  const isFocused = useIsFocused();
  const [movie, setMovie] = useState(CinemaDataService.getMovieById(id as string));

  useEffect(() => {
    if (isFocused) {
      setMovie(CinemaDataService.getMovieById(id as string));
    }
  }, [isFocused, id]);

  const stats = CinemaDataService.getMovieStats(id as string);

  if (!movie) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          <Text style={styles.backText}>Powrót</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Image source={movie.poster} style={styles.posterLarge} contentFit="cover" />
          <View style={styles.headerInfo}>
            <Text style={styles.title}>{movie.title}</Text>
            <Text style={styles.genre}>{movie.genre}</Text>
            <View style={styles.formatBadge}>
              <Text style={styles.formatText}>{movie.format}</Text>
            </View>
            <Text style={styles.duration}>{movie.durationMinutes} minut • {movie.baseTicketPrice} zł</Text>
          </View>
        </View>

        <View style={styles.managerSection}>
          <Text style={styles.managerTitle}>Panel Menedżera (Dziś)</Text>
          <View style={styles.managerGrid}>
            <View style={styles.managerStat}>
              <Text style={styles.statLabel}>Sprzedane</Text>
              <Text style={styles.statValue}>{stats.sold}</Text>
            </View>
            <View style={styles.managerStat}>
              <Text style={styles.statLabel}>Utarg</Text>
              <Text style={styles.statValue}>{stats.revenue} zł</Text>
            </View>
            <View style={styles.managerStat}>
              <Text style={styles.statLabel}>Zapełnienie</Text>
              <Text style={styles.statValue}>{stats.occupancy}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Obsada</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
            {movie.cast.map((actor, index) => (
              <View key={index} style={styles.castMember}>
                {actor.image ? (
                  <Image source={actor.image} style={styles.castImage} contentFit="cover" />
                ) : (
                  <View style={styles.castPlaceholder} />
                )}
                <Text style={styles.castName} numberOfLines={1}>{actor.name}</Text>
                <Text style={styles.castRole} numberOfLines={1}>{actor.role}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>O czym jest ten film?</Text>
          <Text style={styles.description}>{movie.description}</Text>
        </View>

      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => router.push({ pathname: '/movie/booking', params: { id, screeningId } })}
        >
          <Text style={styles.buttonText}>Sprzedaj bilet</Text>
        </TouchableOpacity>
      </View>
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
    gap: SPACING.xl,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  backText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
  },
  header: {
    flexDirection: 'row',
    gap: SPACING.lg,
    alignItems: 'flex-start',
  },
  posterLarge: {
    width: 120,
    height: 180,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerInfo: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    color: COLORS.text,
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
  },
  genre: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  formatBadge: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  formatText: {
    color: COLORS.text,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  duration: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
  },
  managerSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  managerTitle: {
    color: COLORS.primary,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  managerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  managerStat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  statValue: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  castList: {
    gap: SPACING.md,
    paddingRight: SPACING.md,
  },
  castMember: {
    width: 100,
    alignItems: 'flex-start',
    gap: 8,
  },
  castImage: {
    width: 100,
    height: 140,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
  },
  castPlaceholder: {
    width: 100,
    height: 140,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  castName: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    textAlign: 'left',
  },
  castRole: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: 'left',
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
    lineHeight: 24,
    paddingBottom: 20,
  },
  bottomActions: {
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
});
