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
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAY_TOPICS, FLASHCARDS, dayPlan, hasExercises, initialProgress } from './src/data';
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
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ProgressScreen, formatXp, lastSessions } from './src/screens/ProgressScreen';

const STORAGE_KEY = 'caksa-progress-v1';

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

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!active) return;
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<ProgressState>;
          setProgress({ ...initialProgress, ...parsed });
        }
      })
      .catch(() => {
        // Data contoh tetap dipakai bila penyimpanan lokal tidak terbaca.
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: ProgressState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const updateProgress = useCallback(
    (patch: Partial<ProgressState>) => {
      setProgress((current) => {
        const next = { ...current, ...patch };
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const resetProgress = useCallback(() => {
    setProgress(initialProgress);
    persist(initialProgress);
    setTab('home');
    setLesson(null);
  }, [persist]);

  const startLesson = useCallback(() => {
    setSelectedDay(null);
    setXpDetailOpen(false);
    setLesson({ day: progress.currentDay, repeat: progress.todayDone, runId: Date.now() });
  }, [progress.currentDay, progress.todayDone]);

  // Membuka sesi Day tertentu dari peta perjalanan. Day yang bukan sesi
  // hari ini dimainkan sebagai ulangan, jadi XP dan streak tidak berubah.
  const startDay = useCallback(
    (day: number) => {
      setSelectedDay(null);
      setXpDetailOpen(false);
      const isTodaySession = day === progress.currentDay && !progress.todayDone;
      setLesson({ day, repeat: !isTodaySession, runId: Date.now() });
    },
    [progress.currentDay, progress.todayDone],
  );

  const completeLesson = useCallback(
    (earned: number) => {
      setProgress((current) => {
        if (current.todayDone) return current;
        const next: ProgressState = {
          ...current,
          completedDays: current.currentDay,
          questionsDone: dayPlan(current.currentDay).total,
          xpToday: 100,
          xpTotal: current.xpTotal + earned,
          streak: current.streak + 1,
          todayDone: true,
        };
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const exitLesson = useCallback(
    (patch: Partial<ProgressState>) => {
      if (Object.keys(patch).length > 0) updateProgress(patch);
      setLesson(null);
      setTab('home');
    },
    [updateProgress],
  );

  const cardBadge = useMemo(
    () => Math.max(0, FLASHCARDS.length - progress.cardsDone),
    [progress.cardsDone],
  );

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
        {lesson ? (
          <LessonScreen
            key={lesson.runId}
            day={lesson.day}
            progress={progress}
            colors={colors}
            repeat={lesson.repeat}
            onExit={exitLesson}
            onComplete={completeLesson}
            onCards={() => {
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
      ? playable
        ? 'Sudah tuntas · 100 XP terkumpul. Kamu bisa mengulang materinya kapan saja; ulangan nggak menambah XP, tapi ilmunya makin nempel.'
        : 'Sudah tuntas · 100 XP terkumpul. Soal ulangan Day ini menyusul bersama materi lengkapnya.'
      : status === 'current'
        ? `Sesi hari ini · ${progress.questionsDone} dari ${plan.total} soal sudah beres, ${progress.xpToday} XP terkumpul. Selesaikan sesi ini biar streak kamu bertambah.`
        : status === 'next'
          ? 'Siap buat besok. Istirahat dulu, ya — besok kita lanjut ke sini dengan semangat baru.'
          : `Masih terkunci. Selesaikan Day ${day - 1} dulu, nanti yang ini kebuka sendiri.`;

  return (
    <SheetModal visible onClose={onClose} colors={colors}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText weight="extraBold" color={colors.ink} style={styles.sheetTitle}>
          Day {day} · {DAY_TOPICS[day - 1]}
        </AppText>
        <AppText weight="extraBold" color={colors.primaryDark} style={styles.sheetStage}>
          {plan.stage} · {plan.total} soal
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sheetText}>
          {statusText}
        </AppText>

        <View style={styles.planRows}>
          {rows.map((row) => (
            <View key={row.label} style={styles.planRow}>
              <TierChip difficulty={row.label} />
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
            title={`Lanjut belajar · soal ${progress.questionsDone + 1}`}
            colors={colors}
            onPress={onStart}
          />
        ) : playable ? (
          <PrimaryButton
            title={status === 'done' ? `Ulangi materi Day ${day}` : `Mainkan Day ${day}`}
            colors={colors}
            onPress={() => onPlay(day)}
          />
        ) : (
          <PrimaryButton
            title={
              status === 'done'
                ? 'Soal ulangan menyusul'
                : status === 'next'
                  ? 'Mulai besok'
                  : 'Masih terkunci'
            }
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
  const daysBefore = progress.todayDone ? progress.completedDays - 1 : progress.completedDays;
  const xpBefore = daysBefore * 100;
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
              7 sesi terakhir menyumbang {formatXp(weekTotal)} XP
            </AppText>
          </View>
        </View>

        <AppText weight="extraBold" color={colors.ink} style={styles.chartTitle}>
          Grafik poin terkumpul
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.chartSub}>
          Angka di atas tiap batang adalah total XP-mu sampai sesi itu selesai. Batang kuning adalah Day{' '}
          {progress.currentDay}
          {progress.todayDone ? '.' : ' yang sedang berjalan.'}
        </AppText>
        <View style={styles.cumulativeChart}>
          {bars.map((bar, index) => {
            const today = index === bars.length - 1;
            const height = Math.max(12, Math.round((bar.cumulative / progress.xpTotal) * 118));
            return (
              <View key={bar.day} style={styles.cumulativeDay}>
                <AppText
                  weight="extraBold"
                  color={today ? '#b97e06' : colors.muted}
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
                  <AppText weight="bold" color={today ? '#b97e06' : colors.muted} style={styles.dayWord}>
                    Day
                  </AppText>
                  <AppText weight="extraBold" color={today ? '#b97e06' : colors.muted} style={styles.dayNumber}>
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
                key={row.day}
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
                    {today
                      ? progress.todayDone
                        ? 'Sesi hari ini sudah tuntas'
                        : 'Sesi hari ini, masih berjalan'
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
          Dari Day 1 sampai Day {daysBefore} kamu mengumpulkan {formatXp(xpBefore)} XP ({daysBefore} sesi
          tuntas × 100 XP). Day {progress.currentDay} sejauh ini sudah menambah {progress.xpToday} XP, jadi
          total poinmu sekarang {formatXp(progress.xpTotal)} XP
          {progress.todayDone
            ? '.'
            : ` — sisa ${100 - progress.xpToday} XP di sesi ini masih menunggumu.`}
        </AppText>

        {progress.todayDone ? (
          <PrimaryButton title="Paham, makasih!" colors={colors} onPress={onClose} />
        ) : (
          <>
            <PrimaryButton
              title={`Lanjut Day ${progress.currentDay} · kumpulkan sisanya`}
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
