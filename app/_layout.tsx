import { Stack, usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS } from "../src/constants/theme";
import { useShake } from "../src/hooks/useShake";

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();

  useShake(() => {
    if (pathname !== "/report") {
      router.push("/report");
    }
  });

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <Stack screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background }
        }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="index" />
          <Stack.Screen
            name="report"
            options={{
              presentation: "modal",
              gestureEnabled: true
            }}
          />
        </Stack>
      </View>
    </SafeAreaProvider>
  );
}
