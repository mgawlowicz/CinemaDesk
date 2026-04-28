import React, { useState, useEffect } from 'react';
import { 
  ScrollView, 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SPACING } from '../src/constants/theme';
import { CinemaDataService } from '../src/services/MockDataService';
import { TicketIssue } from '../src/types/cinema';

export default function IssuesList() {
  const router = useRouter();
  const [issues, setIssues] = useState<TicketIssue[]>([]);
  const [activeTab, setActiveTab] = useState<'open' | 'resolved'>('open');

  useEffect(() => {
    loadIssues();
  }, []);

  const loadIssues = () => {
    const data = CinemaDataService.getAllIssues();
    setIssues(data);
  };

  const handleResolve = (id: string) => {
    Alert.alert(
      'Rozwiązywanie',
      'Czy na pewno chcesz oznaczyć tę usterkę jako zakończoną?',
      [
        { text: 'Anuluj', style: 'cancel' },
        { 
          text: 'TAK, ZAKOŃCZ', 
          onPress: () => {
            CinemaDataService.resolveIssue(id);
            loadIssues();
            Alert.alert('Sukces', 'Usterka została przeniesiona do rozwiązanych.');
          }
        }
      ]
    );
  };

  const filteredIssues = issues.filter(i => i.status === activeTab);

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.background }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Zarządzanie usterkami</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'open' && styles.activeTab]}
            onPress={() => setActiveTab('open')}
          >
            <Text style={[styles.tabText, activeTab === 'open' && styles.activeTabText]}>
              Aktywne ({issues.filter(i => i.status === 'open').length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'resolved' && styles.activeTab]}
            onPress={() => setActiveTab('resolved')}
          >
            <Text style={[styles.tabText, activeTab === 'resolved' && styles.activeTabText]}>
              Rozwiązane ({issues.filter(i => i.status === 'resolved').length})
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filteredIssues.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons 
              name={activeTab === 'open' ? "checkmark-circle-outline" : "archive-outline"} 
              size={64} 
              color={COLORS.textSecondary} 
            />
            <Text style={styles.emptyText}>
              {activeTab === 'open' ? 'Brak aktywnych zgłoszeń' : 'Brak zakończonych spraw'}
            </Text>
          </View>
        ) : (
          filteredIssues.map((issue) => (
            <View key={issue.id} style={styles.issueCard}>
              <View style={styles.issueHeader}>
                <View style={styles.tagsContainer}>
                  <View style={[styles.categoryBadge, { backgroundColor: COLORS.primary + '15' }]}>
                    <Text style={[styles.categoryText, { color: COLORS.primary }]}>
                      {issue.categoryLabel.toUpperCase()}
                    </Text>
                  </View>
                  {issue.isUrgent && issue.status === 'open' && (
                    <View style={styles.urgentBadge}>
                      <Text style={styles.urgentBadgeText}>PILNE</Text>
                    </View>
                  )}
                </View>
                
                <View style={styles.locationContainer}>
                  <Ionicons name="location" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.locationText}>{issue.room.toUpperCase()}</Text>
                </View>
              </View>

              <Text style={styles.description}>{issue.description}</Text>
              
              <View style={styles.footer}>
                <Text style={styles.dateText}>
                  {new Date(issue.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(issue.createdAt).toLocaleDateString()}
                </Text>
                
                {issue.status === 'open' && (
                  <TouchableOpacity 
                    style={styles.resolveButton}
                    onPress={() => handleResolve(issue.id)}
                  >
                    <Text style={styles.resolveButtonText}>ZAKOŃCZ</Text>
                  </TouchableOpacity>
                )}
                
                {issue.status === 'resolved' && (
                  <View style={styles.resolvedLabel}>
                    <Ionicons name="checkmark-done" size={16} color={COLORS.success || '#4CAF50'} />
                    <Text style={styles.resolvedText}>ROZWIĄZANE</Text>
                  </View>
                )}
              </View>
            </View>
          ))
        )}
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
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: COLORS.text,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    gap: SPACING.md,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  issueCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  issueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  categoryBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  urgentBadge: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
  },
  urgentBadgeText: {
    color: COLORS.text,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  description: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    lineHeight: 22,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: 0,
    borderTopWidth: 0, // Usunięta linia separatora
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  resolveButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: SIZES.radius / 2,
  },
  resolveButtonText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
  resolvedLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resolvedText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
  },
});
