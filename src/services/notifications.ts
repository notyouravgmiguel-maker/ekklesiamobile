import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { registerPushToken } from './endpoints';

// Configure foreground & background notification presentation behavior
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
  private static isRegistered: boolean = false;

  /**
   * Registers the device for push notifications (Native Android/iOS & Web Browser).
   */
  static async registerForPushNotifications(memberId?: string): Promise<string | null> {
    if (this.isRegistered && this.token) {
      return this.token;
    }

    // 1. Web Browser Notifications (Chrome, Edge, Safari, Firefox)
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'default') {
            await Notification.requestPermission();
          }

          if (Notification.permission === 'granted') {
            const webToken = 'web_' + (memberId || 'guest') + '_' + Math.random().toString(36).substring(2, 10);
            this.token = webToken;
            this.isRegistered = true;
            await registerPushToken(webToken, 'web', memberId);
            return webToken;
          }
        }
      } catch (webErr) {
        console.warn('Web notification request note:', webErr);
      }
      return null;
    }

    // 2. Real Mobile (Android & iOS via Expo & APNs/FCM)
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

      // Android Notification Channel Configuration
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('ekklesia-church', {
          name: 'Christ Chapel Announcements & Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#6A1324',
          sound: 'default',
          showBadge: true,
        });
      }

      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      this.token = pushTokenData.data;
      this.isRegistered = true;

      // Register push token with MySQL backend
      if (this.token) {
        await registerPushToken(this.token, Platform.OS, memberId);
      }

      return this.token;
    } catch (err) {
      console.warn('Push notification registration note:', err);
      return null;
    }
  }

  /**
   * Directly requests Web Browser Notification Permission from a user click.
   */
  static async requestWebPermission(): Promise<boolean> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new window.Notification('Christ Chapel Notifications Active', {
            body: 'Desktop notifications are active! You will now receive alerts outside the browser.',
          });
          return true;
        }
      } catch (e) {
        console.warn('Web notification permission error:', e);
      }
    }
    return false;
  }

  /**
   * Triggers a system notification outside the app (System Tray, Banner, Lock Screen)
   */
  static async showSystemNotification(title: string, body: string, data?: any): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            const notif = new window.Notification(title, {
              body,
              icon: '/favicon.ico',
              data,
            });
            notif.onclick = () => {
              window.focus();
            };
          } else if (Notification.permission !== 'denied') {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') {
              const notif = new window.Notification(title, {
                body,
                icon: '/favicon.ico',
                data,
              });
              notif.onclick = () => {
                window.focus();
              };
            }
          }
        }
      } else {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data: data || {},
            sound: 'default',
            priority: Notifications.AndroidNotificationPriority.MAX,
          },
          trigger: null, // show immediately outside the app
        });
      }
    } catch (err) {
      console.warn('Error triggering system notification:', err);
    }
  }

  /**
   * Automatically schedules all recurring church spiritual rhythm reminders on the phone.
   * Fires reliably on phone lock screen even when offline!
   */
  static async scheduleAllAutomatedReminders(): Promise<void> {
    if (Platform.OS === 'web') return;

    try {
      // 1. Cancel previous scheduled notifications to prevent duplicates
      await Notifications.cancelAllScheduledNotificationsAsync();

      // 2. Morning Devotional Word (Every morning at 6:30 AM)
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Morning Devotional Word',
          body: 'Start your day in God\'s presence. Today\'s devotional reading, meditation, and prayer are ready.',
          data: { screen: '/devotion' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 6,
          minute: 30,
        },
      });

      // 3. Evening Bible Reading & Prayer Altar (Every evening at 8:30 PM)
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Evening Bible Meditation & Prayer',
          body: 'Unwind in God\'s peace. Spend 5 minutes with Scripture and give thanks for today\'s victories.',
          data: { screen: '/bible' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 20,
          minute: 30,
        },
      });

      // 4. Tuesday Neighborhood Cell Fellowship (Tuesdays at 5:00 PM)
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Home Fellowship Tonight',
          body: 'Connect with your neighborhood cell family tonight at 6:30 PM for weekly prayer, food, and life sharing.',
          data: { screen: '/cell-groups' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: 3, // Tuesday
          hour: 17,
          minute: 0,
        },
      });

      // 5. Wednesday Midweek Communion Service (Wednesdays at 5:00 PM)
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Midweek Communion Service Tonight',
          body: 'Join Christ Chapel corporate worship and spiritual breakthrough at 6:30 PM.',
          data: { screen: '/events/2' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: 4, // Wednesday
          hour: 17,
          minute: 0,
        },
      });

      // 6. Sunday Celebration Service Reminder (Sundays at 8:00 AM)
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Sunday Celebration Service',
          body: 'Corporate worship begins at 9:00 AM! Tap to view today\'s Sunday Bulletin and sermon notes.',
          data: { screen: '/bulletin' },
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: 1, // Sunday
          hour: 8,
          minute: 0,
        },
      });
    } catch (err) {
      console.warn('Error scheduling automated reminders:', err);
    }
  }
}
