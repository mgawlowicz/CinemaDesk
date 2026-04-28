import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SPACING } from '../constants/theme';

interface StatCardProps {
  title: string;
  value: string | number;
  onPress?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, onPress }) => {
  const CardContainer = onPress ? TouchableOpacity : View;
  
  return (
    <CardContainer style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
    </CardContainer>
  );
};


const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    flex: 1,
    minWidth: '45%',
  },
  title: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
  },
  value: {
    color: COLORS.text,
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
  },
});
