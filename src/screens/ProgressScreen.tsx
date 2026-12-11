import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { dayPlan } from '../data';
import {
  formatStudyMinutes,
  masteredWordCount,
  reachedDayCount,
  studySecondsThisWeek,
} from '../progress';
import type { Palette } from '../theme';
import type { ProgressState } from '../types';
import { AppText, Card, FlameIcon, SectionTitle } from '../components/ui';

export interface SessionBar {
  day: number;
  xp: number;
  date?: string;
  current?: boolean;
}

export function lastSessions(progress: ProgressState): SessionBar[] {
  const completed = progress.sessionHistory.map((entry) => ({ ...entry }));
  if (progress.todayDone || progress.programComplete) {
    return completed.slice(-7);
  }
  return [
    ...completed.slice(-6),
    { day: progress.currentDay, xp: progress.sessionXp, current: true },
  ];
}

export function formatXp(value: number) {
  return value.toLocaleString('id-ID');
}

export function ProgressScreen({
  progress,
  colors,
  onXpPress,
}: {
  progress: ProgressState;
  colors: Palette;
  onXpPress: () => void;
}) {
  const sessions = lastSessions(progress);
  const weekTotal = sessions.reduce((sum, session) => sum + session.xp, 0);
  const reachedDays = reachedDayCount(progress);
  const masteredWords = masteredWordCount(progress);
  const studyMinutes = formatStudyMinutes(studySecondsThisWeek(progress));
  const longestStreak = Math.max(progress.longestStreak ?? 0, progress.streak);
  const unlocked = new Set(progress.achievements ?? []);
  const earnedBadges = unlocked.size;
  const plan = dayPlan(progress.currentDay);
  const ramp = [1, 12, 30].map((day) => {
    const p = dayPlan(day);
    return { day, plan: p, hardSpeakXp: p.hard * 15 + p.speak * 20 };
  });

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.title}>
          Progres kamu
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
          {progress.completedDays === 0 && progress.skippedDays.length === 0
            ? 'Perjalananmu baru dimulai. Sesi pertama yang tuntas akan mengisi halaman ini.'
            : `${progress.completedDays} sesi sudah tuntas${progress.skippedDays.length > 0 ? ` dan ${progress.skippedDays.length} Day dilewati lewat tes` : ''}. Garis finisnya makin kelihatan!`}
        </AppText>
      </View>

      <Card colors={colors}>
        <View style={styles.rowBetween}>
          <AppText weight="extraBold" color={colors.ink} style={styles.cardTitle}>
            Perjalanan 30 hari
          </AppText>
          <AppText weight="bold" color={colors.muted} style={styles.meta}>
            {reachedDays}/30 terlewati
          </AppText>
        </View>
        <View style={[styles.bar, { backgroundColor: colors.surface2, marginTop: 12 }]}>
          <View
            style={[
              styles.barFill,
              { width: `${(reachedDays / 30) * 100}%`, backgroundColor: colors.primary },
            ]}
          />
        </View>
        <AppText weight="semiBold" color={colors.muted} style={styles.bodyText}>
          {progress.programComplete
            ? 'Program 30 hari sudah tuntas. Day mana pun tetap bisa kamu ulang buat berlatih.'
            : `Kamu sedang di tahap ${plan.stage} (Day ${progress.currentDay}). Musim berikutnya sesudah Day 30 sedang disiapkan dengan level yang lebih tinggi.`}
        </AppText>
      </Card>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`XP sesi terakhir, total ${formatXp(weekTotal)} XP dari ${sessions.length} sesi. Ketuk untuk melihat total XP yang sudah terkumpul dan grafik poinnya`}
        onPress={onXpPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.995 : 1 }] })}>
        <Card colors={colors} style={styles.xpCard}>
          <View style={styles.rowBetween}>
            <AppText weight="extraBold" color={colors.ink} style={styles.cardTitle}>
              XP sesi terakhir
            </AppText>
            <View style={[styles.tapHint, { backgroundColor: colors.primarySoft }]}>
              <AppText weight="extraBold" color={colors.primaryDark} style={styles.tapHintText}>
                Lihat rincian
              </AppText>
              <Ionicons name="chevron-forward" size={18} color={colors.primaryDark} />
            </View>
          </View>
          <AppText weight="semiBold" color={colors.muted} style={styles.xpSub}>
            {sessions.length} sesi ini terkumpul {formatXp(weekTotal)} XP · total poinmu {formatXp(progress.xpTotal)} XP
          </AppText>
          <View style={styles.chart}>
            {sessions.map((session, index) => {
              const today = index === sessions.length - 1;
              return (
                <View key={session.day} style={styles.chartDay}>
                  <AppText
                    weight="extraBold"
                    color={today ? colors.chartToday : colors.primaryDark}
                    style={styles.chartValue}>
                    {session.xp}
                  </AppText>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: Math.max(10, Math.round(session.xp * 1.08)),
                        backgroundColor: today ? colors.yellow : colors.primary,
                      },
                    ]}
                  />
                  <View style={styles.dayLabel}>
                    <AppText weight="bold" color={today ? colors.chartToday : colors.muted} style={styles.dayWord}>
                      Day
                    </AppText>
                    <AppText weight="extraBold" color={today ? colors.chartToday : colors.muted} style={styles.dayNumber}>
                      {session.day}
                    </AppText>
                  </View>
                </View>
              );
            })}
          </View>
          <AppText weight="semiBold" color={colors.muted} style={styles.bodyText}>
            {progress.sessionHistory.length === 0
              ? 'Belum ada sesi yang tuntas. Batang Day berjalan akan terisi seiring soal yang kamu selesaikan, dan sesi tuntas bernilai 100 XP.'
              : 'Setiap sesi yang tuntas selalu bernilai 100 XP — yang berubah adalah isinya: soalnya makin sulit, jadi XP besar makin banyak datang dari soal sulit dan bicara.'}{' '}
            Ketuk box ini buat melihat total poinmu dan grafik terkumpulnya.
          </AppText>
        </Card>
      </Pressable>

      <Card colors={colors} style={styles.rampCard}>
        <AppText weight="extraBold" color={colors.ink} style={styles.cardTitle}>
          Soalnya makin menantang
        </AppText>
        {ramp.map((item) => (
          <View key={item.day} style={styles.rampRow}>
            <AppText weight="extraBold" color={colors.ink} style={styles.rampDay}>
              Day {item.day}
            </AppText>
            <View style={[styles.bar, styles.rampBar, { backgroundColor: colors.surface2 }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${item.hardSpeakXp}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
            <View style={styles.rampMeta}>
              <AppText weight="bold" color={colors.muted} style={styles.rampMetaText}>
                {item.plan.total} soal · {item.plan.easy} mudah
              </AppText>
              <AppText weight="bold" color={colors.muted} style={styles.rampMetaText}>
                XP sulit+bicara: {item.hardSpeakXp}
              </AppText>
            </View>
          </View>
        ))}
        <AppText weight="semiBold" color={colors.muted} style={styles.bodyText}>
          Soal bicara ringan sudah hadir sejak Day 1, soal sulit menyusul di Day 6 — setelah itu
          keduanya selalu ada. Soal mudah tetap jadi pemanasan, tapi porsinya menyusut; di Day 30,
          lebih dari separuh XP datang dari soal sulit dan bicara.
        </AppText>
      </Card>

      <View style={styles.statGrid}>
        <StatBox colors={colors} icon={<FlameIcon size={25} />} bg="#fff0e6" value={`${progress.streak} hari`} label="Streak kamu" />
        <StatBox
          colors={colors}
          icon={<Ionicons name="trophy-outline" size={25} color="#d9930d" />}
          bg="#fff3d6"
          value={`${longestStreak} hari`}
          label="Rekor streak terpanjang"
        />
        <StatBox
          colors={colors}
          icon={<Ionicons name="flash" size={25} color="#d9930d" />}
          bg="#fff3d6"
          value={formatXp(progress.xpTotal)}
          label="Total XP kamu"
        />
        <StatBox
          colors={colors}
          icon={<Ionicons name="book-outline" size={25} color={colors.primaryDark} />}
          bg={colors.primarySoft}
          value={`${masteredWords} kata`}
          label="Kata dikuasai"
        />
        <StatBox
          colors={colors}
          icon={<Ionicons name="time-outline" size={25} color="#0b84a0" />}
          bg="#e0f4fa"
          value={studyMinutes}
          label="Menit belajar minggu ini"
        />
        <StatBox
          colors={colors}
          icon={<Ionicons name="locate-outline" size={25} color="#0b84a0" />}
          bg="#e0f4fa"
          value={`${progress.completedDays} sesi`}
          label="Sesi tuntas"
        />
      </View>

      <SectionTitle title="Pencapaian kamu" right={`${earnedBadges} dari 5`} colors={colors} />
      <Card colors={colors}>
        <View style={styles.badges}>
          <Badge
            colors={colors}
            icon={<Ionicons name="flag-outline" size={27} color={colors.primaryDark} />}
            bg={colors.primarySoft}
            label="Day 1 Selesai"
            locked={!unlocked.has('day-1')}
          />
          <Badge
            colors={colors}
            icon={<FlameIcon size={28} muted={!unlocked.has('streak-7')} />}
            bg="#fff3d6"
            label="7 Hari Streak"
            locked={!unlocked.has('streak-7')}
          />
          <Badge
            colors={colors}
            icon={<Ionicons name="book-outline" size={27} color="#0b84a0" />}
            bg="#e0f4fa"
            label="100 Kata"
            locked={!unlocked.has('words-100')}
          />
          <Badge
            colors={colors}
            icon={<Ionicons name="medal-outline" size={28} color={colors.primaryDark} />}
            bg={colors.primarySoft}
            label="Day 15"
            locked={!unlocked.has('day-15')}
          />
          <Badge
            colors={colors}
            icon={<Ionicons name="trophy-outline" size={27} color="#d9930d" />}
            bg="#fff3d6"
            label="Day 30 Tuntas"
            locked={!unlocked.has('day-30')}
          />
        </View>
        <AppText weight="semiBold" color={colors.muted} style={styles.bodyText}>
          Kata dikuasai dihitung dari kartu yang penilaian terakhirnya Bagus atau Mudah.
          Pencapaian yang sudah terbuka tetap tersimpan.
        </AppText>
      </Card>
    </ScrollView>
  );
}

function StatBox({
  colors,
  icon,
  bg,
  value,
  label,
}: {
  colors: Palette;
  icon: React.ReactNode;
  bg: string;
  value: string;
  label: string;
}) {
  return (
    <Card colors={colors} style={styles.statBox}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>{icon}</View>
      <View>
        <AppText weight="extraBold" color={colors.ink} style={styles.statValue}>
          {value}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.statLabel}>
          {label}
        </AppText>
      </View>
    </Card>
  );
}

function Badge({
  colors,
  icon,
  bg,
  label,
  locked,
}: {
  colors: Palette;
  icon: React.ReactNode;
  bg: string;
  label: string;
  locked?: boolean;
}) {
  return (
    <View style={[styles.badge, locked && { opacity: 0.62 }]}>
      <View style={[styles.badgeIcon, { backgroundColor: bg }]}>{icon}</View>
      <AppText weight="bold" color={colors.ink} style={styles.badgeLabel}>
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  cardTitle: { fontSize: 16 },
  meta: { fontSize: 13 },
  bar: { height: 13, borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99 },
  bodyText: { marginTop: 12, fontSize: 13, lineHeight: 20 },
  xpCard: { marginTop: 14 },
  tapHint: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 999, paddingLeft: 12, paddingRight: 8, paddingVertical: 6 },
  tapHintText: { fontSize: 13 },
  xpSub: { marginTop: 5, fontSize: 13, lineHeight: 19 },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 2,
  },
  chartDay: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  chartValue: { fontSize: 11, marginBottom: 6 },
  chartBar: { width: '100%', maxWidth: 34, borderTopLeftRadius: 9, borderTopRightRadius: 9 },
  dayLabel: { alignItems: 'center', marginTop: 7 },
  dayWord: { fontSize: 10.5, lineHeight: 13 },
  dayNumber: { fontSize: 12, lineHeight: 15 },
  rampCard: { marginTop: 14 },
  rampRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  rampDay: { width: 48, fontSize: 13.5 },
  rampBar: { flex: 1 },
  rampMeta: { width: 104, flexShrink: 0 },
  rampMetaText: { fontSize: 11.5, lineHeight: 16 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 },
  statBox: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
  },
  statIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 17 },
  statLabel: { marginTop: 2, fontSize: 12 },
  badges: { flexDirection: 'row', gap: 4 },
  badge: { flex: 1, alignItems: 'center', gap: 8 },
  badgeIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  badgeLabel: { fontSize: 11.5, lineHeight: 15, textAlign: 'center' },
});
