import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, AppState, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAY_TOPICS, dayPlan, hasExercises, initialProgress, sessionEstimateLabel } from './src/data';
import {
  addStudySeconds,
  completeCurrentDay,
  dueFlashcards,
  finishOnboarding,
  migrateLegacyProgress,
  normalizeProgressForDate,
  type OnboardingChoices,
} from './src/progress';
import { requestReminderPermission, syncReminders } from './src/reminders';
import { darkPalette, lightPalette } from './src/theme';
import type { ProgressState, TabKey } from './src/types';
import {
  AppText,
  BottomNav,
  Mascot,
  PrimaryButton,
  SheetModal,
  TierChip,
} from './src/components/ui';
import { CardsScreen } from './src/screens/CardsScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { JourneyScreen, getDayStatus } from './src/screens/JourneyScreen';
import { LessonScreen } from './src/screens/LessonScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ProgressScreen, formatXp, lastSessions } from './src/screens/ProgressScreen';

const STORAGE_KEY = 'caksa-progress-v2';
const LEGACY_STORAGE_KEY = 'caksa-progress-v1';

export default function App() {
  return (
    <SafeAreaProvider>
      <CaksaApp />
    </SafeAreaProvider>
  );
}

function CaksaApp() {
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const [progress, setProgress] = useState<ProgressState>(initialProgress);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<TabKey>('home');
  const [lesson, setLesson] = useState<{ day: number; repeat: boolean; runId: number } | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [xpDetailOpen, setXpDetailOpen] = useState(false);

  const colors = progress.darkMode ? darkPalette : lightPalette;

  const persist = useCallback((next: ProgressState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(LEGACY_STORAGE_KEY),
    ])
      .then(([saved, legacySaved]) => {
        if (!active) return;
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<ProgressState>;
          const merged: ProgressState = {
            ...initialProgress,
            ...parsed,
            version: 2,
            completedDayList: parsed.completedDayList ?? [],
            skippedDays: parsed.skippedDays ?? [],
            sessionHistory: parsed.sessionHistory ?? [],
            freezeUsedDates: parsed.freezeUsedDates ?? [],
            cardRatings: parsed.cardRatings ?? {},
            cardSchedule: parsed.cardSchedule ?? {},
            achievements: parsed.achievements ?? [],
            studySecondsByDate: parsed.studySecondsByDate ?? {},
            longestStreak: parsed.longestStreak ?? parsed.streak ?? 0,
          };
          const normalized = normalizeProgressForDate(merged);
          setProgress(normalized);
          persist(normalized);
          return;
        }
        if (legacySaved) {
          const legacy = JSON.parse(legacySaved) as Partial<ProgressState>;
          const migrated = migrateLegacyProgress(legacy);
          setProgress(migrated);
          persist(migrated);
          AsyncStorage.removeItem(LEGACY_STORAGE_KEY).catch(() => undefined);
        }
      })
      .catch(() => {
        // Bila penyimpanan lokal tidak terbaca, pengguna mulai dari sambutan.
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, [persist]);

  const refreshDate = useCallback(() => {
    setProgress((current) => {
      const normalized = normalizeProgressForDate(current);
      if (JSON.stringify(normalized) !== JSON.stringify(current)) persist(normalized);
      return normalized;
    });
  }, [persist]);

  useEffect(() => {
    if (!hydrated) return undefined;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshDate();
    });
    const timer = setInterval(refreshDate, 60_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [hydrated, refreshDate]);

  // Jadwal pengingat diselaraskan tiap keadaan penting berubah.
  // Bila izin notifikasi belum diberikan, tidak ada jadwal yang
  // dibuat dan aplikasi tetap jalan normal.
  useEffect(() => {
    if (!hydrated || !progress.onboardingComplete) return;
    syncReminders({
      enabled: progress.reminder,
      studyTime: progress.studyTime,
      currentDay: progress.currentDay,
      todayDone: progress.todayDone,
      programComplete: progress.programComplete,
    }).catch(() => undefined);
  }, [
    hydrated,
    progress.onboardingComplete,
    progress.reminder,
    progress.studyTime,
    progress.currentDay,
    progress.todayDone,
    progress.programComplete,
  ]);

  const updateProgress = useCallback(
    (patch: Partial<ProgressState>) => {
      setProgress((current) => {
        const next = { ...normalizeProgressForDate(current), ...patch };
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const finishOnboardingFlow = useCallback(
    (choices: OnboardingChoices) => {
      setProgress((current) => {
        const next = finishOnboarding(current, choices);
        persist(next);
        return next;
      });
      setTab('home');
      setLesson(null);
      setSelectedDay(null);
      setXpDetailOpen(false);
    },
    [persist],
  );

  const resetProgress = useCallback(() => {
    setProgress((current) => {
      const next: ProgressState = {
        ...initialProgress,
        darkMode: current.darkMode,
        reminder: current.reminder,
        reminderAsked: current.reminderAsked,
        sound: current.sound,
      };
      persist(next);
      return next;
    });
    setTab('home');
    setLesson(null);
    setSelectedDay(null);
    setXpDetailOpen(false);
  }, [persist]);

  const startLesson = useCallback(() => {
    const normalized = normalizeProgressForDate(progress);
    if (JSON.stringify(normalized) !== JSON.stringify(progress)) {
      setProgress(normalized);
      persist(normalized);
    }
    setSelectedDay(null);
    setXpDetailOpen(false);
    setLesson({
      day: normalized.currentDay,
      repeat: normalized.todayDone || normalized.programComplete,
      runId: Date.now(),
    });
  }, [persist, progress]);

  // Membuka sesi Day tertentu dari peta perjalanan. Day yang bukan sesi
  // hari ini dimainkan sebagai ulangan, jadi XP dan streak tidak berubah.
  const startDay = useCallback(
    (day: number) => {
      const normalized = normalizeProgressForDate(progress);
      if (JSON.stringify(normalized) !== JSON.stringify(progress)) {
        setProgress(normalized);
        persist(normalized);
      }
      setSelectedDay(null);
      setXpDetailOpen(false);
      const isTodaySession =
        day === normalized.currentDay && !normalized.todayDone && !normalized.programComplete;
      setLesson({ day, repeat: !isTodaySession, runId: Date.now() });
    },
    [persist, progress],
  );

  const completeLesson = useCallback(
    (earned: number, studySeconds: number) => {
      const firstSession =
        progress.sessionHistory.length === 0 && !progress.todayDone && !progress.programComplete;
      const askReminder = firstSession && progress.reminder && !progress.reminderAsked;
      const studyTime = progress.studyTime ?? '19.00';
      setProgress((current) => {
        const next = addStudySeconds(completeCurrentDay(current, earned), studySeconds);
        persist(next);
        return next;
      });
      // Izin notifikasi diminta sesudah sesi pertama tuntas, dengan
      // penjelasan manfaatnya dulu. Menolak tidak mengunci apa pun;
      // pengingat tetap bisa diaktifkan dari Profil.
      if (askReminder) {
        Alert.alert(
          'Sesi pertamamu tuntas!',
          `Mau diingatkan belajar tiap hari sekitar jam ${studyTime}? Pengingatnya cuma 1 kali sehari, menyebut Day berikutnya, dan bisa dimatikan kapan saja dari Profil.`,
          [
            {
              text: 'Nanti saja',
              style: 'cancel',
              onPress: () => updateProgress({ reminderAsked: true }),
            },
            {
              text: 'Aktifkan pengingat',
              onPress: () => {
                requestReminderPermission()
                  .catch(() => false)
                  .then((granted) => {
                    updateProgress({ reminderAsked: true, reminder: granted });
                    if (!granted) {
                      Alert.alert(
                        'Pengingat belum aktif',
                        'Izin notifikasi belum diberikan, jadi pengingat belum bisa dijadwalkan. Belajar tetap jalan seperti biasa, dan kamu bisa mengaktifkannya dari Profil kapan pun.',
                      );
                    }
                  });
              },
            },
          ],
        );
      }
    },
    [persist, progress, updateProgress],
  );

  const exitLesson = useCallback(
    (patch: Partial<ProgressState>) => {
      if (Object.keys(patch).length > 0) updateProgress(patch);
      setLesson(null);
      setTab('home');
    },
    [updateProgress],
  );

  // Lencana Kartu Kata menunjukkan kartu yang jatuh tempo hari ini,
  // bukan total kartu, supaya angkanya benar-benar mengajak beraksi.
  const cardBadge = useMemo(() => dueFlashcards(progress).length, [progress]);

  if (!hydrated || (!fontsLoaded && !fontError)) {
    return (
      <View style={[styles.loading, { backgroundColor: lightPalette.bg }]}>
        <Mascot size={112} />
        <AppText weight="extraBold" color={lightPalette.ink} style={styles.loadingTitle}>
          CAKSA
        </AppText>
        <AppText weight="semiBold" color={lightPalette.muted} style={styles.loadingText}>
          Cakap Kuasai Bahasa
        </AppText>
        <ActivityIndicator color={lightPalette.primary} style={styles.spinner} />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar style={progress.darkMode ? 'light' : 'dark'} />
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {!progress.onboardingComplete ? (
          <OnboardingScreen colors={colors} onFinish={finishOnboardingFlow} />
        ) : lesson ? (
          <LessonScreen
            key={lesson.runId}
            day={lesson.day}
            progress={progress}
            colors={colors}
            repeat={lesson.repeat}
            onExit={exitLesson}
            onComplete={completeLesson}
            onCards={(patch) => {
              if (Object.keys(patch).length > 0) updateProgress(patch);
              setLesson(null);
              setTab('cards');
            }}
          />
        ) : (
          <>
            {tab === 'home' ? (
              <HomeScreen
                progress={progress}
                colors={colors}
                onStart={startLesson}
                onJourney={() => setTab('journey')}
                onCards={() => setTab('cards')}
              />
            ) : null}
            {tab === 'cards' ? (
              <CardsScreen progress={progress} colors={colors} updateProgress={updateProgress} />
            ) : null}
            {tab === 'journey' ? (
              <JourneyScreen
                progress={progress}
                colors={colors}
                onStart={startLesson}
                onDayPress={setSelectedDay}
              />
            ) : null}
            {tab === 'progress' ? (
              <ProgressScreen progress={progress} colors={colors} onXpPress={() => setXpDetailOpen(true)} />
            ) : null}
            {tab === 'profile' ? (
              <ProfileScreen
                progress={progress}
                colors={colors}
                updateProgress={updateProgress}
                resetProgress={resetProgress}
              />
            ) : null}
            <BottomNav
              tab={tab}
              setTab={setTab}
              colors={colors}
              currentDay={progress.currentDay}
              cardBadge={cardBadge}
              bottomInset={insets.bottom}
            />
          </>
        )}
      </SafeAreaView>

      <DayDetailModal
        day={selectedDay}
        progress={progress}
        colors={colors}
        onClose={() => setSelectedDay(null)}
        onStart={startLesson}
        onPlay={startDay}
      />
      <XpDetailModal
        visible={xpDetailOpen}
        progress={progress}
        colors={colors}
        onClose={() => setXpDetailOpen(false)}
        onContinue={startLesson}
      />
    </View>
  );
}

function DayDetailModal({
  day,
  progress,
  colors,
  onClose,
  onStart,
  onPlay,
}: {
  day: number | null;
  progress: ProgressState;
  colors: typeof lightPalette;
  onClose: () => void;
  onStart: () => void;
  onPlay: (day: number) => void;
}) {
  if (day === null) {
    return (
      <SheetModal visible={false} onClose={onClose} colors={colors}>
        <View />
      </SheetModal>
    );
  }

  const plan = dayPlan(day);
  const status = getDayStatus(day, progress);
  const rows = [
    { label: 'Mudah' as const, count: plan.easy, xp: 5 },
    { label: 'Sedang' as const, count: plan.medium, xp: 10 },
    { label: 'Sulit' as const, count: plan.hard, xp: 15 },
    { label: 'Bicara' as const, count: plan.speak, xp: 20 },
  ].filter((row) => row.count > 0);

  const playable = hasExercises(day);
  const statusText =
    status === 'done'
      ? 'Sudah tuntas · 100 XP terkumpul. Kamu bisa mengulang materinya kapan saja; ulangan nggak menambah XP, tapi ilmunya makin nempel.'
      : status === 'skipped'
        ? 'Day ini kamu lewati lewat tes penempatan, jadi tidak memberi XP dan tidak mengubah streak. Materinya tetap bisa kamu mainkan sebagai ulangan kapan saja.'
        : status === 'current'
          ? `Sesi hari ini · ${progress.questionsDone} dari ${plan.total} soal sudah beres, ${progress.sessionXp} XP sesi terkumpul. Selesaikan sesi ini biar streak kamu bertambah.`
          : status === 'next'
            ? 'Siap buat besok. Istirahat dulu, ya — besok kita lanjut ke sini dengan semangat baru.'
            : `Masih terkunci. Tuntaskan Day ${progress.currentDay} dan Day sesudahnya secara berurutan, nanti yang ini kebuka sendiri.`;

  return (
    <SheetModal visible onClose={onClose} colors={colors}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText weight="extraBold" color={colors.ink} style={styles.sheetTitle}>
          Day {day} · {DAY_TOPICS[day - 1]}
        </AppText>
        <AppText weight="extraBold" color={colors.primaryDark} style={styles.sheetStage}>
          {plan.stage} · {plan.total} soal · {sessionEstimateLabel(day)}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sheetText}>
          {statusText}
        </AppText>

        <View style={styles.planRows}>
          {rows.map((row) => (
            <View key={row.label} style={styles.planRow}>
              <TierChip colors={colors} difficulty={row.label} />
              <AppText weight="bold" color={colors.ink} style={styles.planRowText}>
                {row.count} soal{' '}
                <AppText weight="semiBold" color={colors.muted} style={styles.planRowSub}>
                  · {row.xp} XP per soal
                </AppText>
              </AppText>
              <AppText weight="extraBold" color={colors.ink} style={styles.planRowXp}>
                {row.count * row.xp} XP
              </AppText>
            </View>
          ))}
          <View style={[styles.planTotal, { borderTopColor: colors.line }]}>
            <AppText weight="extraBold" color={colors.ink} style={styles.planTotalText}>
              Total sesi ini
            </AppText>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.planTotalText}>
              100 XP
            </AppText>
          </View>
        </View>

        {status === 'current' ? (
          <PrimaryButton
            title={
              progress.questionsDone > 0
                ? `Lanjut belajar · soal ${progress.questionsDone + 1}`
                : `Mulai Day ${day}`
            }
            colors={colors}
            onPress={onStart}
          />
        ) : (status === 'done' || status === 'skipped') && playable ? (
          <PrimaryButton
            title={
              status === 'skipped'
                ? `Mainkan Day ${day} sebagai ulangan`
                : `Ulangi materi Day ${day}`
            }
            colors={colors}
            onPress={() => onPlay(day)}
          />
        ) : (
          <PrimaryButton
            title={status === 'next' ? 'Mulai besok' : 'Masih terkunci'}
            colors={colors}
            disabled
          />
        )}
      </ScrollView>
    </SheetModal>
  );
}

function XpDetailModal({
  visible,
  progress,
  colors,
  onClose,
  onContinue,
}: {
  visible: boolean;
  progress: ProgressState;
  colors: typeof lightPalette;
  onClose: () => void;
  onContinue: () => void;
}) {
  const sessions = lastSessions(progress);
  const weekTotal = sessions.reduce((sum, session) => sum + session.xp, 0);
  let cumulative = progress.xpTotal - weekTotal;
  const bars = sessions.map((session) => {
    cumulative += session.xp;
    return { ...session, cumulative };
  });
  cumulative = progress.xpTotal - weekTotal;
  const rows = sessions.map((session) => {
    cumulative += session.xp;
    return { ...session, cumulative };
  });

  return (
    <SheetModal visible={visible} onClose={onClose} colors={colors}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText weight="extraBold" color={colors.ink} style={styles.sheetTitle}>
          XP yang sudah terkumpul
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sheetText}>
          Ini rincian poinmu, biar kelihatan jelas datangnya dari mana.
        </AppText>

        <View style={styles.xpTotalBox}>
          <View style={styles.xpTotalIcon}>
            <Ionicons name="flash" size={25} color="#fff" />
          </View>
          <View>
            <AppText weight="bold" color="rgba(255,255,255,0.86)" style={styles.xpTotalLabel}>
              Total XP kamu
            </AppText>
            <AppText weight="extraBold" color="#fff" style={styles.xpTotalValue}>
              {formatXp(progress.xpTotal)} XP
            </AppText>
            <AppText weight="semiBold" color="rgba(255,255,255,0.88)" style={styles.xpTotalSub}>
              {sessions.length} sesi terakhir menyumbang {formatXp(weekTotal)} XP
            </AppText>
          </View>
        </View>

        <AppText weight="extraBold" color={colors.ink} style={styles.chartTitle}>
          Grafik poin terkumpul
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.chartSub}>
          Angka di atas tiap batang adalah total XP-mu sampai sesi itu selesai.
          {progress.todayDone || progress.programComplete
            ? ' Batang kuning adalah sesi tuntas terakhir.'
            : ` Batang kuning adalah Day ${progress.currentDay} yang sedang berjalan.`}
        </AppText>
        <View style={styles.cumulativeChart}>
          {bars.map((bar, index) => {
            const today = index === bars.length - 1;
            const height = Math.max(12, Math.round((bar.cumulative / Math.max(1, progress.xpTotal)) * 118));
            return (
              <View key={`${bar.day}-${bar.date ?? 'current'}`} style={styles.cumulativeDay}>
                <AppText
                  weight="extraBold"
                  color={today ? colors.chartToday : colors.muted}
                  style={styles.cumulativeValue}>
                  {formatXp(bar.cumulative)}
                </AppText>
                <View
                  style={[
                    styles.cumulativeBar,
                    { height, backgroundColor: today ? colors.yellow : colors.primary },
                  ]}
                />
                <View style={styles.dayLabel}>
                  <AppText weight="bold" color={today ? colors.chartToday : colors.muted} style={styles.dayWord}>
                    Day
                  </AppText>
                  <AppText weight="extraBold" color={today ? colors.chartToday : colors.muted} style={styles.dayNumber}>
                    {bar.day}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.xpRows}>
          {rows.map((row, index) => {
            const today = index === rows.length - 1;
            return (
              <View
                key={`${row.day}-${row.date ?? 'current'}`}
                style={[
                  styles.xpRow,
                  { borderBottomColor: colors.line },
                  today && { backgroundColor: colors.primarySoft, borderRadius: 14, paddingHorizontal: 10 },
                ]}>
                <View style={{ flex: 1 }}>
                  <AppText weight="extraBold" color={colors.ink} style={styles.xpRowDay}>
                    Day {row.day}
                  </AppText>
                  <AppText weight="semiBold" color={colors.muted} style={styles.xpRowSub}>
                    {row.current
                      ? 'Sesi berjalan, belum tuntas'
                      : row.date
                        ? `Sesi tuntas · ${row.date}`
                        : 'Sesi tuntas'}
                  </AppText>
                </View>
                <AppText weight="extraBold" color={colors.primaryDark} style={styles.xpPlus}>
                  +{row.xp} XP
                </AppText>
                <AppText weight="bold" color={colors.muted} style={styles.xpCumulative}>
                  {formatXp(row.cumulative)} XP
                </AppText>
              </View>
            );
          })}
        </View>

        <AppText weight="semiBold" color={colors.muted} style={styles.xpNote}>
          {progress.completedDays} sesi tuntas menyumbang {formatXp(progress.completedDays * 100)} XP.
          {progress.skippedDays.length > 0
            ? ` ${progress.skippedDays.length} Day yang dilewati lewat tes tidak memberi XP.`
            : ''}
          {progress.todayDone || progress.programComplete
            ? ` Total poinmu sekarang ${formatXp(progress.xpTotal)} XP.`
            : ` Sesi Day ${progress.currentDay} sejauh ini mengumpulkan ${progress.sessionXp} XP, jadi total poinmu ${formatXp(progress.xpTotal)} XP — sisa ${100 - progress.sessionXp} XP di sesi ini masih menunggumu.`}
        </AppText>

        {progress.todayDone || progress.programComplete ? (
          <PrimaryButton title="Paham, makasih!" colors={colors} onPress={onClose} />
        ) : (
          <>
            <PrimaryButton
              title={progress.questionsDone > 0 ? `Lanjut Day ${progress.currentDay} · kumpulkan sisanya` : `Mulai Day ${progress.currentDay}`}
              colors={colors}
              onPress={onContinue}
            />
            <PrimaryButton title="Nanti saja" colors={colors} variant="ghost" onPress={onClose} style={styles.laterButton} />
          </>
        )}
      </ScrollView>
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingTitle: { marginTop: 18, fontSize: 34, letterSpacing: 1 },
  loadingText: { marginTop: 5, fontSize: 15 },
  spinner: { marginTop: 24 },
  sheetTitle: { fontSize: 22, lineHeight: 28 },
  sheetStage: { marginTop: 7, fontSize: 14 },
  sheetText: { marginTop: 8, fontSize: 14, lineHeight: 21 },
  planRows: { marginTop: 18, marginBottom: 20 },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 9 },
  planRowText: { flex: 1, fontSize: 14 },
  planRowSub: { fontSize: 13 },
  planRowXp: { fontSize: 14 },
  planTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 2,
    paddingTop: 14,
    marginTop: 8,
  },
  planTotalText: { fontSize: 15 },
  xpTotalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    padding: 18,
    marginTop: 18,
    marginBottom: 18,
    backgroundColor: '#0d9272',
    shadowColor: '#08634d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  xpTotalIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  xpTotalLabel: { fontSize: 12.5 },
  xpTotalValue: { marginTop: 2, fontSize: 27, lineHeight: 31 },
  xpTotalSub: { marginTop: 3, fontSize: 12.5 },
  chartTitle: { fontSize: 16 },
  chartSub: { marginTop: 5, fontSize: 13, lineHeight: 19 },
  cumulativeChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 2,
  },
  cumulativeDay: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  cumulativeValue: { fontSize: 10, marginBottom: 6 },
  cumulativeBar: { width: '100%', maxWidth: 34, borderTopLeftRadius: 9, borderTopRightRadius: 9 },
  dayLabel: { alignItems: 'center', marginTop: 7 },
  dayWord: { fontSize: 10.5, lineHeight: 13 },
  dayNumber: { fontSize: 12, lineHeight: 15 },
  xpRows: { marginTop: 18 },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  xpRowDay: { fontSize: 14.5 },
  xpRowSub: { marginTop: 2, fontSize: 12 },
  xpPlus: { fontSize: 13.5 },
  xpCumulative: { width: 76, textAlign: 'right', fontSize: 13 },
  xpNote: { marginTop: 16, marginBottom: 20, fontSize: 13.5, lineHeight: 21 },
  laterButton: { marginTop: 10 },
});
