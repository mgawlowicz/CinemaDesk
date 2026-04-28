import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { 
  ScrollView, 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  Switch,
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SPACING } from '../src/constants/theme';
import { CinemaDataService } from '../src/services/MockDataService';

const CATEGORIES = [
  { id: 'video', label: 'OBRAZ', icon: 'videocam' },
  { id: 'audio', label: 'DŹWĘK', icon: 'volume-high' },
  { id: 'seats', label: 'FOTELE', icon: 'accessibility' },
  { id: 'hvac', label: 'KLIMA', icon: 'thermometer' },
  { id: 'clean', label: 'CZYSTOŚĆ', icon: 'trash' },
  { id: 'other', label: 'INNE', icon: 'help-circle' },
];

const ROOMS = ['Sala 1', 'Sala 2', 'Sala 3', 'Lobby', 'Toalety'];

export default function ReportProblem() {
  const router = useRouter();
  const [category, setCategory] = useState('video');
  const [room, setRoom] = useState('Sala 1');
  const [description, setDescription] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!description.trim()) {
      Alert.alert('Błąd', 'Proszę podać opis awarii.');
      return;
    }

    setIsSubmitting(true);
    
    const selectedCat = CATEGORIES.find(c => c.id === category);

    // Prawdziwe (z poziomu mocka) zgłoszenie awarii
    CinemaDataService.reportIssue({
      category,
      categoryLabel: selectedCat?.label || category,
      room,
      description,
      isUrgent
    });


    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Zgłoszono', 
        'Twoje zgłoszenie zostało przyjęte do realizacji.',
        [{ text: 'OK', onPress: () => {
          setDescription('');
          setIsUrgent(false);
          router.back();
        }}]
      );
    }, 1200);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.background }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="close" size={28} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Zgłoszenie awarii</Text>
          </View>
          <View style={{ width: 28 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>KATEGORIA PROBLEMU:</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity 
                key={cat.id} 
                style={[
                  styles.categoryCard, 
                  category === cat.id && styles.categoryCardActive
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <Ionicons 
                  name={cat.icon as any} 
                  size={26} 
                  color={category === cat.id ? COLORS.primary : COLORS.textSecondary} 
                />
                <Text style={[
                  styles.categoryLabel,
                  category === cat.id && styles.categoryLabelActive
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>LOKALIZACJA:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roomsContainer}>
            {ROOMS.map((r) => (
              <TouchableOpacity 
                key={r} 
                style={[
                  styles.roomChip, 
                  room === r && styles.roomChipActive
                ]}
                onPress={() => setRoom(r)}
              >
                <Text style={[
                  styles.roomChipText,
                  room === r && styles.roomChipTextActive
                ]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>OPIS USTERKI:</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Szczegóły (np. brak ostrości, urwany uchwyt...)"
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.urgentRow}>
          <View style={styles.urgentTextContainer}>
            <Text style={styles.urgentTitle}>Priorytet wysoki</Text>
            <Text style={styles.urgentSubtitle}>Zgłoszenie alarmowe (wymaga interwencji)</Text>
          </View>
          <Switch
            value={isUrgent}
            onValueChange={setIsUrgent}
            trackColor={{ false: '#3e3e3e', true: COLORS.primary }}
            thumbColor={isUrgent ? '#ffffff' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          activeOpacity={0.8}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'PRZETWARZANIE...' : 'WYŚLIJ ZGŁOSZENIE'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: SPACING.md,
    paddingLeft: SPACING.md - SPACING.xs,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: SPACING.md, // 16px horyzontalnie
    gap: SPACING.lg, // 24px wertykalnie między głównymi blokami
    paddingBottom: SPACING.xxl,
  },
  section: {
    gap: SPACING.md, // 16px między etykietą a zawartością
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: -SPACING.sm, // Kompensacja gapu w sekcji dla lepszego rytmu
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm, // Równe 8px w pionie i poziomie
    justifyContent: 'flex-start',
  },
  categoryCard: {
    // Obliczamy szerokość: (100% - 2 * gap) / 3
    // Dla 8px gapu na standardowym ekranie to około 31.5%
    width: '31.5%', 
    height: 90,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCardActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  categoryLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 8,
    includeFontPadding: false,
  },
  categoryLabelActive: {
    color: COLORS.text,
  },
  roomsContainer: {
    gap: SPACING.sm,
  },
  roomChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 80,
    alignItems: 'center',
  },
  roomChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roomChipText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  roomChipTextActive: {
    color: COLORS.text,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 100,
  },
  urgentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  urgentTextContainer: {
    flex: 1,
    gap: 2,
  },
  urgentTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  urgentSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    opacity: 0.5,
  },
  submitButtonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
});
