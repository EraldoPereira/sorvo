import * as Notifications from 'expo-notifications';
import { progress, Settings } from '@/domain/hydration';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function replaceReminderSchedule(settings: Settings, totalMl: number): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.reminderEnabled || progress(totalMl, settings.defaultGoalMl).completed) return;

  const now = new Date();
  const end = new Date(now);
  end.setHours(Math.floor(settings.reminderEndMinute / 60), settings.reminderEndMinute % 60, 0, 0);
  const startToday = new Date(now);
  startToday.setHours(Math.floor(settings.reminderStartMinute / 60), settings.reminderStartMinute % 60, 0, 0);
  const activeDuration = Math.max(1, end.getTime() - startToday.getTime());
  const elapsed = Math.max(0, Math.min(activeDuration, now.getTime() - startToday.getTime()));
  const expectedNow = settings.defaultGoalMl * (elapsed / activeDuration);
  const gap = expectedNow - totalMl;
  const intervalMinutes = gap <= 0 ? 120 : gap < settings.defaultGoalMl * 0.2 ? 90 : 60;
  let next = new Date(now.getTime() + intervalMinutes * 60 * 1000);
  if (next < startToday) next = startToday;

  while (next <= end) {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Hora de um sorvo', body: 'Um pouco de água agora ajuda a manter seu ritmo.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: next },
    });
    next = new Date(next.getTime() + intervalMinutes * 60 * 1000);
  }
}
