import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Dimensions, Modal, Image, Linking, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, SPACING } from '../../src/constants/theme';
import { CinemaDataService } from '../../src/services/MockDataService';
import { Screening } from '../../src/types/cinema';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const SEAT_GAP = 6;
const LABEL_WIDTH = 20;

const INNER_GAPS = 9 * SEAT_GAP;
const CONTAINER_FIXED = SPACING.md * 2 + LABEL_WIDTH * 2 + SPACING.sm * 2 + INNER_GAPS;
const SEAT_SIZE = (width - CONTAINER_FIXED) / 10;
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export default function SeatSelection() {
  const { id, screeningId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const movie = CinemaDataService.getMovieById(id as string);
  const screenings = CinemaDataService.getScreeningsByMovieId(id as string);
  
  const [selectedScreening, setSelectedScreening] = useState<Screening | undefined>(() => {
    if (screeningId) {
      return screenings.find(s => s.id === screeningId);
    }
    return screenings[0];
  });
  
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const [randomOccupied] = useState<Record<string, Set<string>>>(() => ({}));

  const occupiedSeats = (() => {
    if (!selectedScreening) return new Set<string>();
    const sId = selectedScreening.id;
    if (!randomOccupied[sId]) {
      const occupied = new Set<string>();
      for (let i = 0; i < 15; i++) {
        const row = Math.floor(Math.random() * ROWS.length);
        const col = Math.floor(Math.random() * 10);
        occupied.add(`${row}-${col}`);
      }
      randomOccupied[sId] = occupied;
    }
    const finalOccupied = new Set<string>(randomOccupied[sId]);
    const booked = CinemaDataService.getBookedSeats(sId);
    booked.forEach(seat => finalOccupied.add(seat));
    return finalOccupied;
  })();

  const changeScreening = (screening: Screening) => {
    setSelectedScreening(screening);
    setSelectedSeats([]); 
  };

  const toggleSeat = (row: number, col: number) => {
    const seatId = `${row}-${col}`;
    if (occupiedSeats.has(seatId)) return;

    if (selectedSeats.includes(seatId)) {
      setSelectedSeats((prev) => prev.filter(s => s !== seatId));
    } else {
      setSelectedSeats((prev) => [...prev, seatId]);
    }
  };

  const handleConfirmBooking = async () => {
    if (selectedSeats.length === 0) return;

    setBookingLoading(true);
    try {
      // przygotowanie danych do kodu QR
      const firstSeat = selectedSeats[0];
      const [r, c] = firstSeat.split('-');
      const ticketInfo = {
        movieId: movie.id,
        room: selectedScreening.room,
        row: ROWS[parseInt(r)],
        seat: (parseInt(c) + 1).toString(),
        ticketId: 'B-' + Math.floor(100000 + Math.random() * 900000),
      };

      // link do generatora QR
      const jsonStr = JSON.stringify(ticketInfo);
      const encodedData = encodeURIComponent(jsonStr);
      const generatedQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedData}`;
      setQrUrl(generatedQrUrl);

      // wyslanie sprzedaży na api (POST)
      await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `Sprzedaz biletow - ${movie.title}`,
          body: JSON.stringify({
            screeningId: selectedScreening.id,
            seats: selectedSeats,
            totalPrice: totalPrice,
            ticketDetails: ticketInfo,
          }),
          userId: 10,
        }),
      });

      // zapisanie zajetych miejsc w pamieci
      CinemaDataService.bookSeats(selectedScreening.id, selectedSeats);

      // otwarcie modala z biletem
      setModalVisible(true);
    } catch (error) {
      console.error(error);
      Alert.alert('Błąd API (POST)', 'Nie udało się zarejestrować transakcji sprzedaży.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSendEmail = () => {
    const seatsList = selectedSeats.map(s => {
      const [r, c] = s.split('-');
      return `${ROWS[parseInt(r)]}${parseInt(c) + 1}`;
    }).join(', ');

    const bodyText = `Dziekujemy za zakup biletow w CinemaDesk!

Szczegoly transakcji:
Film: ${movie.title}
Sala: ${selectedScreening.room}
Miejsca: ${seatsList}
Koszt: ${totalPrice} zl

Wygenerowany kod QR do weryfikacji przy wejsciu (otworz w przegladarce na komputerze):
${qrUrl}`;

    Linking.openURL(`mailto:?subject=Bilet do kina - ${movie.title}&body=${encodeURIComponent(bodyText)}`);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedSeats([]); // Czyścimy wybór
    setQrUrl('');
  };

  if (!movie || !selectedScreening) return null;

  const totalPrice = (selectedSeats.length * movie.baseTicketPrice).toFixed(2);

  return (
    <View style={styles.container}>
      <Header 
        title={movie.title} 
        onBack={() => router.back()} 
        room={selectedScreening.room}
        time={selectedScreening.startTime}
        date={selectedScreening.date}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreeningsList 
          screenings={screenings} 
          selectedScreening={selectedScreening} 
          onChangeScreening={changeScreening} 
        />
        <Legend />
        <Screen />
        <SeatGrid 
          selectedSeats={selectedSeats} 
          occupiedSeats={occupiedSeats} 
          onToggleSeat={toggleSeat} 
        />
      </ScrollView>

      <Footer 
        selectedSeats={selectedSeats} 
        totalPrice={totalPrice} 
        bottomInset={insets.bottom} 
        date={selectedScreening.date}
        time={selectedScreening.startTime}
        onConfirm={handleConfirmBooking}
        loading={bookingLoading}
      />

      {/* Modal z podsumowaniem i kodem QR */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bilety Zakupione! 🎉</Text>
            
            <View style={styles.modalDetails}>
              <Text style={styles.modalText}>Film: <Text style={{ color: COLORS.text, fontWeight: 'bold' }}>{movie.title}</Text></Text>
              <Text style={styles.modalText}>Sala: <Text style={{ color: COLORS.text, fontWeight: 'bold' }}>{selectedScreening.room}</Text></Text>
              <Text style={styles.modalText}>Miejsca: <Text style={{ color: COLORS.text, fontWeight: 'bold' }}>
                {selectedSeats.map(s => {
                  const [r, c] = s.split('-');
                  return `${ROWS[parseInt(r)]}${parseInt(c) + 1}`;
                }).join(', ')}
              </Text></Text>
              <Text style={styles.modalText}>Koszt: <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>{totalPrice} zł</Text></Text>
            </View>

            {qrUrl ? (
              <View style={styles.qrContainer}>
                <Image source={{ uri: qrUrl }} style={styles.qrImage} />
                <Text style={styles.qrSubtext}>Kod QR do skanowania na wejściu</Text>
              </View>
            ) : null}

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.btnEmail]} onPress={handleSendEmail}>
                <Ionicons name="mail-outline" size={20} color={COLORS.text} />
                <Text style={styles.btnText}>Wyślij na e-mail</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.modalBtn, styles.btnClose]} onPress={handleCloseModal}>
                <Text style={styles.btnText}>Zamknij</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ScreeningsList({ screenings, selectedScreening, onChangeScreening }: { screenings: Screening[], selectedScreening: Screening, onChangeScreening: (s: Screening) => void }) {
  const uniqueDates = Array.from(new Set(screenings.map(s => s.date)));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>Dostępne terminy:</Text>
      
      {uniqueDates.map(date => {
        const dateScreenings = screenings.filter(s => s.date === date);
        const isToday = date === '2026-03-30';
        
        return (
          <View key={date} style={styles.dateGroup}>
            <Text style={styles.dateLabel}>{isToday ? 'Dzisiaj' : date}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timesContainer}>
              {dateScreenings.map((s) => (
                <TouchableOpacity 
                  key={s.id} 
                  style={[styles.timeChip, selectedScreening.id === s.id && styles.timeChipActive]}
                  onPress={() => onChangeScreening(s)}
                >
                  <Text style={[styles.timeChipText, selectedScreening.id === s.id && styles.timeChipTextActive]}>
                    {s.startTime}
                  </Text>
                  <Text style={styles.timeChipSubtext}>{s.room}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        );
      })}
    </View>
  );
}

function SeatGrid({ selectedSeats, occupiedSeats, onToggleSeat }: { selectedSeats: string[], occupiedSeats: Set<string>, onToggleSeat: (row: number, col: number) => void }) {
  return (
    <View style={styles.gridContainer}>
      {ROWS.map((rowLabel, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          <Text style={styles.rowLabel}>{rowLabel}</Text>
          
          <View style={styles.seatsRow}>
            {Array.from({ length: 10 }).map((_, colIndex) => {
              const seatId = `${rowIndex}-${colIndex}`;
              
              return (
                <Seat
                  key={colIndex}
                  number={colIndex + 1}
                  isSelected={selectedSeats.includes(seatId)}
                  isOccupied={occupiedSeats.has(seatId)}
                  onPress={() => onToggleSeat(rowIndex, colIndex)}
                />
              );
            })}
          </View>
          
          <View style={styles.rowLabel} />
        </View>
      ))}
    </View>
  );
}

function Header({ title, onBack, room, time, date }: { title: string; onBack: () => void; room: string; time: string; date: string }) {
  const today = '2026-03-30';
  const displayDate = date === today ? 'Dzisiaj' : date;

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.background }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="close" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.movieTitle} numberOfLines={1}>{title}</Text>
          <Text style={styles.roomInfo}>{room} • {displayDate}, {time}</Text>
        </View>
        <View style={{ width: 28 }} />
      </View>
    </SafeAreaView>
  );
}

function Legend() {
  return (
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, styles.dotAvailable]} />
        <Text style={styles.legendText}>Wolne</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, styles.dotSelected]} />
        <Text style={styles.legendText}>Wybrane</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, styles.dotOccupied]} />
        <Text style={styles.legendText}>Zajęte</Text>
      </View>
    </View>
  );
}

function Screen() {
  return (
    <View style={styles.screenContainer}>
      <View style={styles.screen} />
      <Text style={styles.screenText}>EKRAN</Text>
    </View>
  );
}

function Seat({ number, isSelected, isOccupied, onPress }: { number: number, isSelected: boolean, isOccupied: boolean, onPress: () => void }) {
  let seatStyle = styles.seatAvailable;
  if (isOccupied) seatStyle = styles.seatOccupied;
  else if (isSelected) seatStyle = styles.seatSelected;

  return (
    <TouchableOpacity
      style={[styles.seat, seatStyle]}
      onPress={onPress}
      disabled={isOccupied}
    >
      <Text style={[styles.seatNumber, (isSelected || isOccupied) && { color: 'white' }]}>
        {number}
      </Text>
    </TouchableOpacity>
  );
}

function Footer({ selectedSeats, totalPrice, bottomInset, date, time, onConfirm, loading }: { selectedSeats: string[], totalPrice: string, bottomInset: number, date: string, time: string, onConfirm: () => void, loading: boolean }) {
  const hasSelectedSeats = selectedSeats.length > 0;

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(bottomInset, SPACING.md) }]}>
      <View style={styles.summaryContainer}>
        
        <View style={{ flex: 1, marginRight: SPACING.md }}>
          <Text style={styles.summaryLabel}>
            {date}, {time} • {selectedSeats.length} miejsc
          </Text>
          <View style={styles.chipsOuterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
              {hasSelectedSeats ? (
                selectedSeats.map(s => {
                  const [r, c] = s.split('-');
                  return (
                    <View key={s} style={styles.seatChip}>
                      <Text style={styles.seatChipText}>{ROWS[parseInt(r)]}{parseInt(c) + 1}</Text>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.summaryValue}>Nie wybrano miejsc</Text>
              )}
            </ScrollView>
            
            {hasSelectedSeats && (
              <LinearGradient
                colors={['rgba(30, 30, 30, 0)', COLORS.surface]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientMask}
                pointerEvents="none"
              />
            )}
          </View>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Wartość:</Text>
          <Text style={styles.priceValue}>{totalPrice} zł</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.confirmButton, (!hasSelectedSeats || loading) && styles.disabledButton]}
        activeOpacity={0.8}
        onPress={onConfirm}
        disabled={!hasSelectedSeats || loading}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.text} size="small" />
        ) : (
          <Text style={styles.confirmButtonText}>
            {hasSelectedSeats ? `Drukuj bilety (${totalPrice} zł)` : 'Wybierz miejsce'}
          </Text>
        )}
      </TouchableOpacity>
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
    flex: 1,
  },
  movieTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  roomInfo: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
  },
  scrollContent: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  section: {
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  dateGroup: {
    marginBottom: SPACING.sm,
  },
  dateLabel: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  timesContainer: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  timeChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius / 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    minWidth: 80,
  },
  timeChipActive: {
    backgroundColor: COLORS.primary + '20',
    borderColor: COLORS.primary,
  },
  timeChipText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  timeChipTextActive: {
    color: COLORS.primary,
  },
  timeChipSubtext: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  legend: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    width: '100%',
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotAvailable: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dotSelected: {
    backgroundColor: COLORS.primary,
  },
  dotOccupied: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    opacity: 0.5,
  },
  legendText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  screenContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 30,
  },
  screen: {
    width: '100%',
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  screenText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 10,
    letterSpacing: 4,
  },
  gridContainer: {
    width: '100%',
    gap: SPACING.sm,
    paddingBottom: 40,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rowLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    width: LABEL_WIDTH,
    textAlign: 'center',
  },
  seatsRow: {
    flexDirection: 'row',
    gap: SEAT_GAP,
  },
  seat: {
    width: SEAT_SIZE,
    height: SEAT_SIZE,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  seatAvailable: {
    backgroundColor: 'transparent',
    borderColor: COLORS.border,
  },
  seatOccupied: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    opacity: 0.3,
  },
  seatSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  seatNumber: {
    fontSize: 8,
    color: COLORS.textSecondary,
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 64, 
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    height: 14,
    includeFontPadding: false,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    height: 24,
    includeFontPadding: false,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    height: 14,
    includeFontPadding: false,
  },
  priceValue: {
    color: COLORS.primary,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    height: 32,
    includeFontPadding: false,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabledButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    opacity: 0.5,
  },
  confirmButtonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  chipsOuterContainer: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  gradientMask: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 32,
  },
  chipsContainer: {
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
  },
  seatChip: {
    backgroundColor: COLORS.primary + '20', 
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: SIZES.radius / 2,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  seatChipText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalDetails: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: 8,
    gap: 6,
  },
  modalText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  qrContainer: {
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.xs,
  },
  qrImage: {
    width: 180,
    height: 180,
    borderRadius: 8,
    backgroundColor: 'white',
  },
  qrSubtext: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  modalActions: {
    alignSelf: 'stretch',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  modalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  btnEmail: {
    backgroundColor: COLORS.primary,
  },
  btnClose: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
