import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { DAY_STAGES, DAY_TOPICS, dayPlan } from '../data';
import { reachedDayCount } from '../progress';
import type { Palette } from '../theme';
import type { ProgressState } from '../types';
import { AppText, Card, Mascot, PrimaryButton, SectionTitle } from '../components/ui';

export type DayStatus = 'done' | 'skipped' | 'current' | 'next' | 'locked';

export function getDayStatus(day: number, progress: ProgressState): DayStatus {
  if (progress.completedDayList.includes(day)) return 'done';
  if (progress.skippedDays.includes(day)) return 'skipped';
  if (day === progress.currentDay && !progress.todayDone && !progress.programComplete) return 'current';
  if (day === progress.currentDay + 1 && progress.todayDone && !progress.programComplete) return 'next';
  return 'locked';
}

export function JourneyScreen({
  progress,
  colors,
  onStart,
  onDayPress,
}: {
  progress: ProgressState;
  colors: Palette;
  onStart: () => void;
  onDayPress: (day: number) => void;
}) {
  const plan = dayPlan(progress.currentDay);
  const reachedDays = reachedDayCount(progress);
  const pct = Math.round((reachedDays / 30) * 100);
  const nextDay = Math.min(30, progress.currentDay + 1);
  const { width } = useWindowDimensions();

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.title}>
          Perjalanan 30 hari
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
          Peta belajarmu dari Day 1 sampai garis finis. Ketuk Day mana pun buat mengintip isinya.
        </AppText>
      </View>

      <View style={[styles.hero, { shadowColor: '#08634d' }]}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color="rgba(255,255,255,0.88)" style={styles.eyebrow}>
              Tahap {plan.stage} · Day {progress.currentDay}
            </AppText>
            <AppText weight="extraBold" color="#fff" style={styles.heroTitle}>
              {DAY_TOPICS[progress.currentDay - 1]}
            </AppText>
            <AppText weight="semiBold" color="rgba(255,255,255,0.94)" style={styles.heroText}>
              {progress.programComplete
                ? 'Program 30 hari sudah tuntas. Semua Day tetap terbuka buat ulangan.'
                : progress.todayDone
                  ? `Sesi hari ini sudah tuntas, streak aman. Besok kita lanjut ke Day ${nextDay}.`
                  : `${progress.questionsDone} dari ${plan.total} soal sudah beres · ${progress.sessionXp} dari 100 XP sesi terkumpul.`}
            </AppText>
          </View>
          <Mascot size={width < 360 ? 60 : 78} />
        </View>
        <View style={styles.heroStats}>
          <Stat colors={colors} text={`${progress.completedDays} sesi tuntas`} />
          {progress.skippedDays.length > 0 ? (
            <Stat colors={colors} text={`${progress.skippedDays.length} Day dilewati tes`} />
          ) : null}
          <Stat colors={colors} text={`${pct}% perjalanan`} />
          <Stat colors={colors} text={`Streak ${progress.streak} hari`} />
        </View>
        <PrimaryButton
          title={
            progress.programComplete
              ? 'Ulang Day 30'
              : progress.todayDone
                ? `Intip Day ${nextDay} buat besok`
                : progress.questionsDone > 0
                  ? `Lanjut Day ${progress.currentDay} · soal ${progress.questionsDone + 1}`
                  : `Mulai Day ${progress.currentDay}`
          }
          colors={colors}
          variant="white"
          onPress={progress.todayDone && !progress.programComplete ? () => onDayPress(nextDay) : onStart}
        />
      </View>

      <SectionTitle title="Peta Day 1–30" right={`${reachedDays} dari 30 terlewati`} colors={colors} />
      <Card colors={colors} style={styles.calendarCard}>
        {DAY_STAGES.map((stage, stageIndex) => (
          <View key={stage}>
            <View style={[styles.stageHead, stageIndex === 0 && { marginTop: 2 }]}>
              <AppText weight="extraBold" color={colors.ink} style={styles.stageName}>
                {stage}
              </AppText>
              <AppText weight="bold" color={colors.muted} style={styles.stageRange}>
                Day {stageIndex * 5 + 1}–{stageIndex * 5 + 5}
              </AppText>
            </View>
            <View style={styles.grid}>
              {Array.from({ length: 5 }).map((_, offset) => {
                const day = stageIndex * 5 + offset + 1;
                const status = getDayStatus(day, progress);
                const dayColors =
                  status === 'done'
                    ? { bg: colors.primary, fg: '#fff', border: 'transparent', shadow: colors.primaryDark }
                    : status === 'skipped'
                      ? { bg: colors.primarySoft, fg: colors.primaryDark, border: colors.primary, shadow: 'transparent' }
                      : status === 'current'
                      ? { bg: '#fff3d6', fg: '#92600a', border: colors.yellow, shadow: '#e0a81e' }
                      : status === 'next'
                        ? { bg: colors.surface, fg: colors.coralDark, border: colors.coral, shadow: 'transparent' }
                        : { bg: colors.surface2, fg: colors.muted, border: 'transparent', shadow: 'transparent' };
                return (
                  <Pressable
                    key={day}
                    accessibilityRole="button"
                    accessibilityLabel={`Day ${day}: ${DAY_TOPICS[day - 1]}. ${status === 'done' ? 'Sudah tuntas' : status === 'skipped' ? 'Dilewati lewat tes' : status === 'current' ? 'Sesi hari ini' : status === 'next' ? 'Siap buat besok' : 'Masih terkunci'}`}
                    onPress={() => onDayPress(day)}
                    style={({ pressed }) => [
                      styles.dayCell,
                      {
                        backgroundColor: dayColors.bg,
                        borderColor: dayColors.border,
                        borderStyle: status === 'next' || status === 'skipped' ? 'dashed' : 'solid',
                        shadowColor: dayColors.shadow,
                        transform: [{ translateY: pressed ? 2 : 0 }],
                      },
                    ]}>
                    {status === 'done' ? <Ionicons name="checkmark" size={17} color="#fff" /> : null}
                    {status === 'skipped' ? (
                      <Ionicons name="play-skip-forward-outline" size={16} color={colors.primaryDark} />
                    ) : null}
                    <AppText weight="extraBold" color={dayColors.fg} style={styles.dayNumber}>
                      {day}
                    </AppText>
                    <AppText weight="extraBold" color={dayColors.fg} style={styles.daySmall} numberOfLines={1} adjustsFontSizeToFit>
                      {status === 'current'
                        ? 'Hari ini'
                        : status === 'next'
                          ? 'Besok'
                          : status === 'skipped'
                            ? 'Dilewati'
                            : status === 'locked'
                              ? `${dayPlan(day).total} soal`
                              : 'Tuntas'}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <View style={styles.legend}>
          <Legend colors={colors} bg={colors.primary} label="Selesai" />
          {progress.skippedDays.length > 0 ? (
            <Legend colors={colors} bg={colors.primarySoft} border={colors.primary} label="Dilewati tes" />
          ) : null}
          <Legend colors={colors} bg="#fff3d6" border={colors.yellow} label="Hari ini" />
          <Legend colors={colors} bg={colors.surface2} label="Terkunci" />
        </View>
        <AppText weight="semiBold" color={colors.muted} style={styles.note}>
          “Day” itu urutan belajar, bukan tanggal di kalender dinding. Kalau suatu hari kamu berhalangan,
          urutannya tetap menunggu — nggak ada lubang, nggak ada rasa bersalah. Day yang dilewati lewat
          tes tetap bisa dimainkan sebagai ulangan, tanpa XP harian dan tanpa mengubah streak. Komposisi soalnya naik
          pelan-pelan: bicara ringan sejak Day 1, soal sulit mulai Day 6, dan soal mudah makin sedikit
          tiap tahap. Selesai Day 30, musim berikutnya sedang disiapkan dengan level yang lebih tinggi.
        </AppText>
      </Card>
    </ScrollView>
  );
}

function Stat({ text }: { colors: Palette; text: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.24)' }]}>
      <AppText weight="extraBold" color="#fff" style={styles.statText}>
        {text}
      </AppText>
    </View>
  );
}

function Legend({
  colors,
  bg,
  border,
  label,
}: {
  colors: Palette;
  bg: string;
  border?: string;
  label: string;
}) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendSwatch, { backgroundColor: bg, borderColor: border ?? 'transparent' }]} />
      <AppText weight="bold" color={colors.muted} style={styles.legendText}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 118 },
  greet: { marginTop: 14, marginBottom: 16 },
  title: { fontSize: 25, letterSpacing: -0.3 },
  sub: { marginTop: 4, fontSize: 14.5, lineHeight: 21 },
  hero: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#0d9272',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { fontSize: 11.5, letterSpacing: 0.7, textTransform: 'uppercase' },
  heroTitle: { marginTop: 3, fontSize: 21, lineHeight: 26 },
  heroText: { marginTop: 6, fontSize: 13.5, lineHeight: 20 },
  heroStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  stat: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 7 },
  statText: { fontSize: 12 },
  calendarCard: { paddingHorizontal: 14, paddingVertical: 16 },
  stageHead: {
    marginTop: 16,
    marginBottom: 8,
    marginHorizontal: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  stageName: { fontSize: 13.5 },
  stageRange: { fontSize: 12 },
  grid: { flexDirection: 'row', gap: 7 },
  dayCell: {
    flex: 1,
    minHeight: 62,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  dayNumber: { fontSize: 17, lineHeight: 20 },
  daySmall: { fontSize: 10, lineHeight: 13, paddingHorizontal: 2, textAlign: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 16, marginHorizontal: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendSwatch: { width: 13, height: 13, borderRadius: 5, borderWidth: 2 },
  legendText: { fontSize: 12 },
  note: { marginTop: 12, marginHorizontal: 4, fontSize: 13, lineHeight: 20 },
});
