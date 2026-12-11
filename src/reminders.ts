import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { DAY_TOPICS } from './data';
import { addDaysToDateKey, localDateKey } from './progress';
import type { StudyTime } from './types';

/**
 * Pengingat belajar lokal, maksimal 1 kali sehari pada jam pilihan
 * pengguna saat onboarding: pagi 07.00, siang 12.00, malam 19.00.
 *
 * Pengingat dijadwalkan sebagai notifikasi lokal 7 hari ke depan
 * dan disegarkan setiap aplikasi dibuka atau progres berubah,
 * jadi teksnya menyebut Day sesi berikutnya dan bergiliran
 * variasinya. Notifikasi lokal tetap tersedia di Expo Go;
 * yang tidak tersedia di Expo Go Android (SDK 53+) adalah push
 * jarak jauh, dan CAKSA memang tidak memakainya. Di Android jam
 * tampilnya mengikuti kebijakan hemat baterai sistem, jadi
 * pengingat bisa muncul tidak persis pada menit pilihan.
 */

const CHANNEL_ID = 'pengingat-belajar';
const IDENTIFIER_PREFIX = 'caksa-reminder-';
const SCHEDULE_DAYS = 7;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function studyTimeHour(studyTime: StudyTime | null): number {
  if (studyTime === '07.00') return 7;
  if (studyTime === '12.00') return 12;
  return 19;
}

const VARIANTS: ((day: number, topic: string) => { title: string; body: string })[] = [
  (day, topic) => ({
    title: 'Waktunya belajar sebentar',
    body: `5 menit: Day ${day} — ${topic}. Satu sesi tuntas menjaga streak kamu tetap menyala.`,
  }),
  (day, topic) => ({
    title: `Day ${day} menunggumu`,
    body: `Topik hari ini ${topic}. Mulai dari soal yang ringan dulu, yuk.`,
  }),
  (day, topic) => ({
    title: 'Sedikit hari ini, nempel selamanya',
    body: `Sesi Day ${day} (${topic}) cuma sekitar 5 menit. Kamu pasti bisa.`,
  }),
  (day, topic) => ({
    title: 'Jaga apinya tetap menyala',
    body: `Tuntaskan Day ${day} — ${topic} hari ini, streak kamu aman.`,
  }),
  (day, topic) => ({
    title: 'Halo dari CAKSA',
    body: `Day ${day} tentang ${topic} sudah siap. Ambil napas, lalu mulai pelan-pelan.`,
  }),
];

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Pengingat belajar',
    // 5 = AndroidImportance.DEFAULT; enum-nya tidak diekspor ulang
    // dari paket, jadi nilainya ditulis langsung.
    importance: 5,
    vibrationPattern: [0, 200],
    lightColor: '#0d9272',
  });
}

export async function reminderPermissionGranted(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

/** Meminta izin notifikasi. Panggil sesudah penjelasan di aplikasi. */
export async function requestReminderPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function cancelReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((item) => item.identifier.startsWith(IDENTIFIER_PREFIX))
      .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)),
  );
}

export interface ReminderSyncInput {
  enabled: boolean;
  studyTime: StudyTime | null;
  currentDay: number;
  todayDone: boolean;
  programComplete: boolean;
}

/**
 * Menyelaraskan jadwal pengingat dengan keadaan terbaru. Aman
 * dipanggil berulang: jadwal lama CAKSA dibatalkan dulu, lalu
 * dibuat jadwal 7 hari ke depan. Bila izin belum diberikan,
 * tidak ada yang dijadwalkan dan aplikasi tetap jalan normal.
 */
export async function syncReminders(input: ReminderSyncInput): Promise<void> {
  await cancelReminders();
  if (!input.enabled || input.programComplete) return;
  if (!(await reminderPermissionGranted())) return;
  await ensureChannel();

  const hour = studyTimeHour(input.studyTime);
  const todayKey = localDateKey();
  const now = new Date();

  for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const [year, month, dayOfMonth] = dateKey.split('-').map(Number);
    const fireAt = new Date(year, month - 1, dayOfMonth, hour, 0, 0);
    if (fireAt <= now) continue;
    // Sesi hari ini sudah tuntas, jadi pengingat hari ini dilewati.
    if (offset === 0 && input.todayDone) continue;

    const sessionDay = Math.min(
      30,
      input.todayDone && offset > 0 ? input.currentDay + 1 : input.currentDay,
    );
    const topic = DAY_TOPICS[sessionDay - 1];
    const variant = VARIANTS[(dayOfMonth + sessionDay) % VARIANTS.length];
    const { title, body } = variant(sessionDay, topic);

    await Notifications.scheduleNotificationAsync({
      identifier: `${IDENTIFIER_PREFIX}${dateKey}`,
      content: { title, body, data: { day: sessionDay } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
        channelId: CHANNEL_ID,
      },
    });
  }
}
