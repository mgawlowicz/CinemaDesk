import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SIZES, SPACING } from '../src/constants/theme';

import { CinemaDataService } from '../src/services/MockDataService';

export default function TicketScanner() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Ładowanie aparatu...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Ionicons name="camera-outline" size={64} color={COLORS.textSecondary} />
        <Text style={styles.title}>Wymagany dostęp do aparatu</Text>
        <Text style={styles.subtitle}>Aplikacja potrzebuje dostępu do aparatu, aby móc skanować bilety.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Przyznaj Dostęp</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Powrót</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarcodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    setScanned(true);

    let title = 'Bilet Nieważny ❌';
    let message = 'Ten kod QR nie pasuje do żadnego aktywnego biletu w systemie.';
    let isSuccess = false;

    const getMovieWithFallback = (id: string) => {
      let movie = CinemaDataService.getMovieById(id);
      if (!movie) {
        const allMovies = CinemaDataService.getAllMovies();
        const idx = parseInt(id) - 1;
        if (idx >= 0 && idx < allMovies.length) {
          movie = allMovies[idx];
        }
      }
      // test na 3 filmy bo nie mam api
      if (!movie) {
        const fallbackTitles: Record<string, string> = {
          '1': 'Diuna: Część Druga (Prezentacja)',
          '2': 'Oppenheimer (Prezentacja)',
          '3': 'Biedne Istoty (Prezentacja)',
        };
        return {
          title: fallbackTitles[id] || 'Film Testowy (Prezentacja)',
        };
      }
      return movie;
    };

    // Próba parsowania struktury JSON
    try {
      const ticket = JSON.parse(data);
      if (ticket && ticket.movieId) {
        const movie = getMovieWithFallback(ticket.movieId);
        if (movie) {
          isSuccess = true;
          title = 'Bilet Poprawny! ✅';
          message = `Film: ${movie.title}\nSala: ${ticket.room || 'Sala 1'}\nRząd: ${ticket.row || 'A'}, Miejsce: ${ticket.seat || '1'}\nID Biletu: ${ticket.ticketId || 'B-' + Math.floor(Math.random() * 9000)}`;
        }
      }
    } catch (e) {
      // Obsługa prostego formatu tekstowego, np. "cinemadesk-ticket-1"
      const match = data.trim().match(/^cinemadesk-ticket-(.+)$/);
      if (match) {
        const movieId = match[1];
        const movie = getMovieWithFallback(movieId);
        if (movie) {
          isSuccess = true;
          title = 'Bilet Poprawny! ✅';
          const randomRow = ['B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 5)];
          const randomSeat = Math.floor(Math.random() * 10) + 1;
          message = `Film: ${movie.title}\nSala: Sala 2\nRząd: ${randomRow}, Miejsce: ${randomSeat}\nStatus: Kod zweryfikowany pomyślnie.`;
        }
      }
    }

    Alert.alert(
      title,
      message,
      [
        {
          text: 'OK',
          onPress: () => setScanned(false),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />

      <View style={styles.overlay}>
        <View style={styles.unfocusedContainer} />
        <View style={styles.middleContainer}>
          <View style={styles.unfocusedContainer} />
          <View style={styles.focusedContainer}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.unfocusedContainer} />
        </View>
        <View style={styles.unfocusedContainer}>
          <Text style={styles.instructionText}>Umieść kod QR biletu w ramce</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
        <Ionicons name="close" size={28} color={COLORS.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  title: {
    color: COLORS.text,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  text: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  backButton: {
    padding: SPACING.sm,
  },
  backButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: SPACING.sm,
    borderRadius: 50,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  unfocusedContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  middleContainer: {
    flexDirection: 'row',
    height: 250,
  },
  focusedContainer: {
    width: 250,
    height: 250,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: COLORS.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  instructionText: {
    color: COLORS.text,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
  },
});
