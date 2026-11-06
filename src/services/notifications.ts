import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure foreground presentation behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class PushNotificationService {
  private static token: string | null = null;

  /**
   * Registers the device for push notifications.
   * Works on iOS (via APNs) and Android (via FCM) unified seamlessly by Expo.
   */
  static async registerForPushNotifications(): Promise<string | null> {
    if (Platform.OS === 'web') return null;

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return null;
      }

      // Android Channel Configuration
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('ekklesia-church', {
          name: 'Ekklesia Church Announcements',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#6A1324',
          sound: 'default',
        });
      }

      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      this.token = pushTokenData.data;
      return this.token;
    } catch (err) {
      console.warn('Push notification registration notice:', err);
      return null;
    }
  }

  /**
   * Schedules weekly Sunday Service reminder alert.
   */
  static async scheduleSundayServiceReminder(): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Sunday Service Reminder',
          body: 'Worship service begins in 1 hour at 9:00 AM. Tap to open Order of Service or join Live Stream.',
          data: { screen: '/live' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: 1, // Sunday
          hour: 8,
          minute: 0,
        },
      });
    } catch {}
  }

  /**
   * Schedules Daily 6:00 AM Devotional Word reminder.
   */
  static async scheduleDailyDevotionalReminder(): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Morning Devotional Word',
          body: 'Start your morning in God’s presence. Today’s scripture reflection is ready for you.',
          data: { screen: '/bible' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 6,
          minute: 0,
        },
      });
    } catch {}
  }
}
