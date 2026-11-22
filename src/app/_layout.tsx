import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useAppTheme } from '../theme/ThemeContext';
import * as SplashScreen from 'expo-splash-screen';
import { View, StyleSheet, Platform } from 'react-native';
import { useAudioPlaybackEngine } from '../hooks/useAudioPlaybackEngine';
import { PushNotificationService } from '../services/notifications';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync().catch(() => {});
}

function RootContent() {
  const { isDark, colors } = useAppTheme();
  const { user } = useAuthStore();
  useAudioPlaybackEngine();

  useEffect(() => {
    if (Platform.OS !== 'web') {
      SplashScreen.hideAsync().catch(() => {});
    }

    // Auto-Register Push & System Notifications (Mobile & Web)
    const memberId = (user as any)?.id ? String((user as any).id) : undefined;
    PushNotificationService.registerForPushNotifications(memberId).catch(console.warn);
    PushNotificationService.scheduleAllAutomatedReminders().catch(console.warn);

    // Initial Live Notification Sync
    useNotificationStore.getState().fetchLiveAnnouncements();

    // Background Polling Worker (Every 5 seconds) for real-time desktop & phone popups
    const pollInterval = setInterval(() => {
      useNotificationStore.getState().fetchLiveAnnouncements();
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [(user as any)?.id]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ presentation: 'card' }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="sermon/[id]"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerShown: false,
          }}
        />
        <Stack.Screen name="journal/index" options={{ headerShown: false, presentation: 'card' }} />
        <Stack.Screen name="bible/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="check-in/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="give/payment" options={{ presentation: 'card' }} />
        <Stack.Screen name="give/receipt/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="give/history" options={{ presentation: 'card' }} />
        <Stack.Screen name="notifications/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="prayer/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="events/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="cell-groups/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="couples/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="serving/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="family/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/index" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/edit-profile" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/security" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/privacy" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/notifications" options={{ presentation: 'card' }} />
        <Stack.Screen name="settings/media" options={{ presentation: 'card' }} />
        <Stack.Screen name="about" options={{ presentation: 'card' }} />
        <Stack.Screen name="bulletin" options={{ presentation: 'card' }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

