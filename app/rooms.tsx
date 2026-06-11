import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { 
  Provider as PaperProvider, 
  Card, 
  Button, 
  Chip, 
  TextInput, 
  Dialog, 
  Portal, 
  RadioButton,
  ActivityIndicator,
  MD3DarkTheme
} from 'react-native-paper';
import { COLORS, SIZES, SPACING } from '../src/constants/theme';
import { CinemaRoom } from '../src/types/cinema';
import { RoomApiService } from '../src/services/RoomApiService';

const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    surface: COLORS.surface,
    text: COLORS.text,
    outline: COLORS.border,
  },
};

export default function RoomsManagement() {
  const router = useRouter();
  const [rooms, setRooms] = useState<CinemaRoom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Add room dialog state
  const [addDialogVisible, setAddDialogVisible] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState('');
  const [newRoomStatus, setNewRoomStatus] = useState<'available' | 'cleaning' | 'maintenance'>('available');
  const [newRoomNotes, setNewRoomNotes] = useState('');

  // Edit status dialog state
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<CinemaRoom | null>(null);
  const [editStatus, setEditStatus] = useState<'available' | 'cleaning' | 'maintenance'>('available');
  const [editNotes, setEditNotes] = useState('');

  // API actions loading state
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const data = await RoomApiService.getRooms();
      setRooms([...data]);
    } catch (err) {
      console.error(err);
      Alert.alert('Błąd', 'Nie udało się pobrać listy sal.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async () => {
    if (!newRoomName.trim() || !newRoomCapacity.trim()) {
      Alert.alert('Błąd walidacji', 'Proszę podać nazwę sali i pojemność.');
      return;
    }

    const capacityNum = parseInt(newRoomCapacity);
    if (isNaN(capacityNum) || capacityNum <= 0) {
      Alert.alert('Błąd walidacji', 'Pojemność musi być liczbą dodatnią.');
      return;
    }

    setActionLoading(true);
    try {
      const statusLabel = 
        newRoomStatus === 'available' ? 'Dostępna' : 
        newRoomStatus === 'cleaning' ? 'Sprzątanie' : 'Konserwacja';

      const newRoom = await RoomApiService.addRoom({
        name: newRoomName,
        capacity: capacityNum,
        status: newRoomStatus,
        statusLabel: statusLabel,
        notes: newRoomNotes,
      });

      if (newRoom) {
        Alert.alert('Sukces', `Dodano salę: ${newRoom.name}`);
        setAddDialogVisible(false);
        // Reset form
        setNewRoomName('');
        setNewRoomCapacity('');
        setNewRoomStatus('available');
        setNewRoomNotes('');
        loadRooms(); // Refresh
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Błąd', 'Nie udało się dodać sali.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEditStatus = (room: CinemaRoom) => {
    setSelectedRoom(room);
    setEditStatus(room.status);
    setEditNotes(room.notes || '');
    setEditDialogVisible(true);
  };

  const handleUpdateRoomStatus = async () => {
    if (!selectedRoom) return;

    setActionLoading(true);
    try {
      const statusLabel = 
        editStatus === 'available' ? 'Dostępna' : 
        editStatus === 'cleaning' ? 'Sprzątanie' : 'Konserwacja';

      const success = await RoomApiService.updateRoomStatus(
        selectedRoom.id,
        editStatus,
        statusLabel,
        editNotes
      );

      if (success) {
        Alert.alert('Sukces', `Zaktualizowano status sali ${selectedRoom.name}`);
        setEditDialogVisible(false);
        loadRooms(); // Refresh
      } else {
        Alert.alert('Błąd', 'Nie udało się zaktualizować statusu.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Błąd', 'Wystąpił błąd podczas wysyłania zapytania PUT.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return COLORS.success;
      case 'cleaning':
        return COLORS.warning;
      case 'maintenance':
        return COLORS.danger;
      default:
        return COLORS.textSecondary;
    }
  };

  return (
    <PaperProvider theme={paperTheme}>
      <View style={styles.container}>
        <SafeAreaView edges={['top']} style={styles.safeHeader}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Zarządzanie Salami</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setAddDialogVisible(true)}>
              <Ionicons name="add" size={26} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Pobieranie sal z API...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {rooms.length === 0 ? (
              <View style={styles.centered}>
                <Ionicons name="business-outline" size={64} color={COLORS.textSecondary} />
                <Text style={styles.emptyText}>Brak sal kinowych w systemie</Text>
              </View>
            ) : (
              rooms.map((room) => (
                <Card key={room.id} style={styles.roomCard}>
                  <Card.Content>
                    <View style={styles.cardHeader}>
                      <Text style={styles.roomName}>{room.name}</Text>
                      <Chip 
                        style={[styles.statusChip, { backgroundColor: getStatusColor(room.status) + '20' }]} 
                        textStyle={{ color: getStatusColor(room.status), fontWeight: 'bold', fontSize: 11 }}
                      >
                        {room.statusLabel.toUpperCase()}
                      </Chip>
                    </View>

                    <View style={styles.roomInfoRow}>
                      <Ionicons name="people-outline" size={16} color={COLORS.textSecondary} />
                      <Text style={styles.roomInfoText}>Miejsca siedzące: <Text style={{ color: COLORS.text, fontWeight: 'bold' }}>{room.capacity}</Text></Text>
                    </View>

                    {room.notes ? (
                      <View style={styles.notesBox}>
                        <Text style={styles.notesLabel}>Uwagi personelu:</Text>
                        <Text style={styles.notesText}>{room.notes}</Text>
                      </View>
                    ) : null}
                  </Card.Content>
                  <Card.Actions style={styles.cardActions}>
                    <Button 
                      mode="outlined" 
                      textColor={COLORS.primary} 
                      style={styles.actionBtn}
                      labelStyle={{ fontSize: 12, fontWeight: 'bold' }}
                      onPress={() => handleOpenEditStatus(room)}
                    >
                      Modyfikuj status / uwagi
                    </Button>
                  </Card.Actions>
                </Card>
              ))
            )}
          </ScrollView>
        )}

        {/* Portal Dialog for Adding Room (POST) */}
        <Portal>
          <Dialog visible={addDialogVisible} onDismiss={() => !actionLoading && setAddDialogVisible(false)} style={styles.dialogContainer}>
            <Dialog.Title style={styles.dialogTitle}>Dodaj nową salę</Dialog.Title>
            <Dialog.Content style={styles.dialogContent}>
              <TextInput
                label="Nazwa sali (np. Sala 4 4DX)"
                value={newRoomName}
                onChangeText={setNewRoomName}
                mode="flat"
                activeUnderlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.textInput}
              />
              <TextInput
                label="Pojemność sali (miejsca)"
                value={newRoomCapacity}
                onChangeText={setNewRoomCapacity}
                keyboardType="numeric"
                mode="flat"
                activeUnderlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.textInput}
              />
              
              <Text style={styles.dialogSubtitle}>Status początkowy:</Text>
              <RadioButton.Group onValueChange={value => setNewRoomStatus(value as any)} value={newRoomStatus}>
                <View style={styles.radioRow}>
                  <RadioButton value="available" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>Dostępna</Text>
                </View>
                <View style={styles.radioRow}>
                  <RadioButton value="cleaning" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>W trakcie czyszczenia</Text>
                </View>
                <View style={styles.radioRow}>
                  <RadioButton value="maintenance" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>Konserwacja / Awaria</Text>
                </View>
              </RadioButton.Group>

              <TextInput
                label="Dodatkowe uwagi"
                value={newRoomNotes}
                onChangeText={setNewRoomNotes}
                mode="flat"
                multiline
                numberOfLines={2}
                activeUnderlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.textInput}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setAddDialogVisible(false)} disabled={actionLoading} textColor={COLORS.textSecondary}>Anuluj</Button>
              <Button onPress={handleAddRoom} loading={actionLoading} disabled={actionLoading} textColor={COLORS.primary}>Dodaj</Button>
            </Dialog.Actions>
          </Dialog>

          {/* Portal Dialog for Editing Room Status (PUT) */}
          <Dialog visible={editDialogVisible} onDismiss={() => !actionLoading && setEditDialogVisible(false)} style={styles.dialogContainer}>
            <Dialog.Title style={styles.dialogTitle}>Modyfikuj status sali</Dialog.Title>
            <Dialog.Content style={styles.dialogContent}>
              <Text style={styles.dialogText}>Sala: <Text style={{ fontWeight: 'bold', color: COLORS.text }}>{selectedRoom?.name}</Text></Text>
              
              <Text style={styles.dialogSubtitle}>Nowy status:</Text>
              <RadioButton.Group onValueChange={value => setEditStatus(value as any)} value={editStatus}>
                <View style={styles.radioRow}>
                  <RadioButton value="available" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>Dostępna</Text>
                </View>
                <View style={styles.radioRow}>
                  <RadioButton value="cleaning" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>Sprzątanie</Text>
                </View>
                <View style={styles.radioRow}>
                  <RadioButton value="maintenance" color={COLORS.primary} />
                  <Text style={styles.radioLabel}>Konserwacja / Awaria</Text>
                </View>
              </RadioButton.Group>

              <TextInput
                label="Notatki / uwagi techniczne"
                value={editNotes}
                onChangeText={setEditNotes}
                mode="flat"
                multiline
                numberOfLines={3}
                activeUnderlineColor={COLORS.primary}
                textColor={COLORS.text}
                style={styles.textInput}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setEditDialogVisible(false)} disabled={actionLoading} textColor={COLORS.textSecondary}>Anuluj</Button>
              <Button onPress={handleUpdateRoomStatus} loading={actionLoading} disabled={actionLoading} textColor={COLORS.primary}>Zapisz</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeHeader: {
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  addButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    gap: 16,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  roomCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  roomName: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  statusChip: {
    borderRadius: 8,
    height: 28,
  },
  roomInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  roomInfoText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall + 2,
  },
  notesBox: {
    backgroundColor: COLORS.background,
    padding: SPACING.sm,
    borderRadius: 8,
    marginTop: SPACING.xs,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  notesLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  notesText: {
    color: COLORS.text,
    fontSize: 13,
  },
  cardActions: {
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: COLORS.border + '30',
    paddingTop: 8,
    paddingRight: SPACING.sm,
  },
  actionBtn: {
    borderColor: COLORS.primary + '60',
    borderRadius: 8,
  },
  dialogContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  dialogTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  dialogContent: {
    gap: 12,
  },
  dialogText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  dialogSubtitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: COLORS.background,
    fontSize: 14,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  radioLabel: {
    color: COLORS.text,
    fontSize: 14,
    marginLeft: 8,
  },
});
