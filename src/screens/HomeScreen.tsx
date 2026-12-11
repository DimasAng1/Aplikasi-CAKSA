import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { DAY_TOPICS, dayPlan } from '../data';
import type { Palette } from '../theme';
import type { ProgressState } from '../types';
import {
  AppText,
  CalendarSparkleIcon,
  Card,
  FlagUK,
  FlameIcon,
  PrimaryButton,
  ProgressRing,
  SectionTitle,
  TierChip,
} from '../components/ui';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 19) return 'Selamat sore';
  return 'Selamat malam';
}

export function HomeScreen({
  progress,
  colors,
  onStart,
  onJourney,
  onCards,
}: {
  progress: ProgressState;
  colors: Palette;
  onStart: () => void;
  onJourney: () => void;
  onCards: () => void;
}) {
  const plan = dayPlan(progress.currentDay);
  const xpPct = Math.round(Math.min(100, progress.xpToday));
  const xpLeft = Math.max(0, 100 - progress.xpToday);
  const qLeft = Math.max(0, plan.total - progress.questionsDone);
  const nextDay = Math.min(30, progress.currentDay + 1);
  const nextPlan = dayPlan(nextDay);

  const greetSub = progress.todayDone
    ? `Day ${progress.currentDay} sudah tuntas. Istirahat pun bagian dari belajar.`
    : progress.questionsDone > 0
      ? `Sesi Day ${progress.currentDay} sudah jalan ${progress.questionsDone} soal. Sedikit menuju tuntas, semangat!`
      : `Sesi Day ${progress.currentDay} menunggumu. Mulai dari soal yang ringan dulu, yuk.`;

  const goalText = progress.todayDone
    ? `Tuntas! 100 XP terkumpul dan streak kamu aman. Kerja bagus — sekarang waktunya santai.`
    : `Sisa ${xpLeft} XP dari ${qLeft} soal penutup sesi ini. Soal yang makin sulit memberi XP yang makin besar, jadi bagian akhirnya paling seru.`;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bahasa Inggris aktif"
          onPress={() => Alert.alert('Bahasa belajar', 'Nanti di sini kamu bisa ganti atau tambah bahasa belajar.')}
          style={styles.flagButton}>
          <FlagUK width={30} />
          <AppText weight="extraBold" color={colors.ink} style={styles.flagText}>
            EN
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${progress.streak} hari streak`}
          onPress={() =>
            Alert.alert(
              'Streak kamu',
              progress.todayDone
                ? `Streak kamu ${progress.streak} hari dan sudah aman hari ini. Besok kita lanjut ke Day ${nextDay}, ya.`
                : `Streak kamu sudah ${progress.streak} hari, keren! Selesaikan sesi Day ${progress.currentDay} hari ini biar apinya bertambah.`,
            )
          }
          style={[
            styles.flamePill,
            { backgroundColor: colors.flameBg, borderColor: colors.flameBorder, shadowColor: colors.flameBorder },
          ]}>
          <FlameIcon size={26} />
          <AppText weight="extraBold" color={colors.flameText} style={styles.flameNumber}>
            {progress.streak}
          </AppText>
          <AppText weight="extraBold" color="#ea580c" style={styles.flameLabel}>
            hari streak
          </AppText>
        </Pressable>
      </View>

      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.greetTitle}>
          {greeting()}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.greetSub}>
          {greetSub}
        </AppText>
      </View>

      <View style={[styles.goalCard, { shadowColor: '#08634d' }]}>
        <View style={styles.goalCircle} />
        <ProgressRing value={progress.xpToday} total={100} colors={colors} />
        <View style={styles.goalBody}>
          <View style={styles.goalHead}>
            <AppText weight="extraBold" color="#fff" style={styles.goalTitle}>
              Target hari ini
            </AppText>
            <View style={styles.pctBadge}>
              <AppText weight="extraBold" color="#fff" style={styles.pctText}>
                {xpPct}%
              </AppText>
            </View>
          </View>
          <AppText weight="semiBold" color="rgba(255,255,255,0.94)" style={styles.goalText}>
            {goalText}
          </AppText>
          <View style={styles.segments} accessibilityLabel={`${progress.questionsDone} dari ${plan.total} soal selesai`}>
            {Array.from({ length: plan.total }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.segment,
                  { backgroundColor: index < progress.questionsDone ? colors.yellow : 'rgba(255,255,255,0.28)' },
                ]}
              />
            ))}
          </View>
          <AppText weight="bold" color="rgba(255,255,255,0.9)" style={styles.goalLabel}>
            {progress.todayDone
              ? 'Sesi hari ini tuntas — streak aman, tenang aja'
              : `${progress.questionsDone} dari ${plan.total} soal beres · 1 sesi tuntas menjaga streak`}
          </AppText>
        </View>
      </View>

      <Card colors={colors} style={styles.sessionCard}>
        <View style={styles.sessionHead}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.eyebrow}>
              {progress.todayDone
                ? `Besok · Day ${nextDay}`
                : `Sesi hari ini · Day ${progress.currentDay} · ${plan.stage}`}
            </AppText>
            <AppText weight="extraBold" color={colors.ink} style={styles.sessionTitle}>
              {DAY_TOPICS[(progress.todayDone ? nextDay : progress.currentDay) - 1]}
            </AppText>
          </View>
          <View style={styles.sessionMeta}>
            <AppText weight="extraBold" color={colors.ink} style={styles.metaStrong}>
              {progress.todayDone ? `${nextPlan.total} soal` : `${progress.questionsDone}/${plan.total} soal`}
            </AppText>
            <AppText weight="bold" color={colors.muted} style={styles.metaText}>
              {progress.todayDone ? '100 XP' : `${progress.xpToday}/100 XP`}
            </AppText>
          </View>
        </View>
        <View style={styles.tierRow}>
          <TierChip difficulty="Mudah" label={`Mudah 5 XP ×${(progress.todayDone ? nextPlan : plan).easy}`} />
          <TierChip difficulty="Sedang" label={`Sedang 10 XP ×${(progress.todayDone ? nextPlan : plan).medium}`} />
          {(progress.todayDone ? nextPlan : plan).hard > 0 ? (
            <TierChip difficulty="Sulit" label={`Sulit 15 XP ×${(progress.todayDone ? nextPlan : plan).hard}`} />
          ) : null}
          <TierChip difficulty="Bicara" label={`Bicara 20 XP ×${(progress.todayDone ? nextPlan : plan).speak}`} />
        </View>
        <AppText weight="semiBold" color={colors.muted} style={styles.sessionNote}>
          {progress.todayDone
            ? `Day ${nextDay} sudah siap buat besok. Istirahat dulu, ya — besok kita lanjut dengan semangat baru.`
            : 'XP dibagi menurut kesulitan: soal mudah memberi poin kecil, soal sulit dan bicara memberi poin besar. Total sesi ini pas 100 XP.'}
        </AppText>
        <PrimaryButton
          title={
            progress.todayDone
              ? `Intip Day ${nextDay} di perjalanan`
              : `Lanjut belajar · soal ${progress.questionsDone + 1}`
          }
          colors={colors}
          variant={progress.todayDone ? 'ghost' : 'primary'}
          onPress={progress.todayDone ? onJourney : onStart}
        />
      </Card>

      <Card colors={colors} onPress={onJourney} accessibilityLabel="Buka perjalanan 30 hari" style={styles.journeyTeaser}>
        <View style={[styles.teaserIcon, { backgroundColor: colors.primary }]}>
          <CalendarSparkleIcon size={27} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.teaserHead}>
            <AppText weight="extraBold" color={colors.ink} style={styles.teaserTitle}>
              Perjalanan 30 hari
            </AppText>
            <AppText weight="bold" color={colors.muted} style={styles.teaserMeta}>
              {progress.completedDays}/30 tuntas
            </AppText>
          </View>
          <View style={[styles.bar, { backgroundColor: colors.surface2 }]}>
            <View
              style={[
                styles.barFill,
                { width: `${(progress.completedDays / 30) * 100}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <AppText weight="semiBold" color={colors.muted} style={styles.teaserSub}>
            Sekarang Day {progress.currentDay} · tahap {plan.stage}. Petanya ada di tombol kalender di tengah, ya.
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.muted} />
      </Card>

      <SectionTitle title="Misi seru hari ini" right="Lihat lainnya" colors={colors} />
      <Card colors={colors} style={styles.missionCard}>
        <Mission
          colors={colors}
          icon="flash"
          iconBg="#fff3d6"
          iconColor="#d9930d"
          title={`Kumpulkan 100 XP di Day ${progress.currentDay}`}
          value={`${progress.xpToday}/100`}
          ratio={progress.xpToday / 100}
          barColor={colors.yellow}
        />
        <Mission
          colors={colors}
          icon="locate-outline"
          iconBg={colors.primarySoft}
          iconColor={colors.primaryDark}
          title={`Selesaikan ${plan.total} soal sesi ini`}
          value={`${progress.questionsDone}/${plan.total}`}
          ratio={progress.questionsDone / plan.total}
          barColor={colors.primary}
        />
        <View style={[styles.mission, { borderTopColor: colors.line }]}>
          <View style={[styles.missionIcon, { backgroundColor: '#e0f4fa' }]}>
            <Ionicons name="copy-outline" size={24} color="#0b84a0" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.missionTitle}>
              Ulang kartu kata Day {progress.currentDay}
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.missionSub}>
              Biar kata-katanya nempel terus
            </AppText>
          </View>
          <Pressable accessibilityRole="button" onPress={onCards} style={styles.yukButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.yukText}>
              Yuk
            </AppText>
          </Pressable>
        </View>
      </Card>
    </ScrollView>
  );
}

function Mission({
  colors,
  icon,
  iconBg,
  iconColor,
  title,
  value,
  ratio,
  barColor,
}: {
  colors: Palette;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  title: string;
  value: string;
  ratio: number;
  barColor: string;
}) {
  return (
    <View style={[styles.mission, { borderTopColor: colors.line }]}>
      <View style={[styles.missionIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={24} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="extraBold" color={colors.ink} style={styles.missionTitle}>
          {title}
        </AppText>
        <View style={[styles.bar, { backgroundColor: colors.surface2, marginTop: 8 }]}>
          <View style={[styles.barFill, { width: `${Math.min(100, ratio * 100)}%`, backgroundColor: barColor }]} />
        </View>
      </View>
      <AppText weight="extraBold" color={colors.muted} style={styles.missionValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 118 },
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  flagButton: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 8, borderRadius: 14 },
  flagText: { fontSize: 15 },
  flamePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 2,
    borderRadius: 999,
    paddingLeft: 10,
    paddingRight: 14,
    paddingVertical: 6,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  flameNumber: { fontSize: 17 },
  flameLabel: { fontSize: 12.5 },
  greet: { marginTop: 14, marginBottom: 16 },
  greetTitle: { fontSize: 25, letterSpacing: -0.3 },
  greetSub: { marginTop: 4, fontSize: 14.5, lineHeight: 21 },
  goalCard: {
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#0d9272',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  goalCircle: {
    position: 'absolute',
    right: -46,
    top: -58,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  goalBody: { flex: 1, minWidth: 0 },
  goalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  goalTitle: { fontSize: 18, letterSpacing: -0.2 },
  pctBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  pctText: { fontSize: 12 },
  goalText: { marginTop: 7, fontSize: 13.5, lineHeight: 21 },
  segments: { flexDirection: 'row', gap: 4, marginTop: 13 },
  segment: { flex: 1, height: 6, borderRadius: 99 },
  goalLabel: { marginTop: 7, fontSize: 12, lineHeight: 17 },
  sessionCard: { marginTop: 16 },
  sessionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  eyebrow: { fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase' },
  sessionTitle: { marginTop: 2, fontSize: 20, lineHeight: 25 },
  sessionMeta: { alignItems: 'flex-end' },
  metaStrong: { fontSize: 14 },
  metaText: { fontSize: 12.5, lineHeight: 19 },
  tierRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14, marginBottom: 6 },
  sessionNote: { marginTop: 8, marginBottom: 16, fontSize: 13, lineHeight: 20 },
  journeyTeaser: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  teaserIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teaserHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  teaserTitle: { fontSize: 16 },
  teaserMeta: { fontSize: 12.5 },
  bar: { height: 12, borderRadius: 99, overflow: 'hidden', marginTop: 9 },
  barFill: { height: '100%', borderRadius: 99 },
  teaserSub: { marginTop: 8, fontSize: 12.5, lineHeight: 18 },
  missionCard: { paddingTop: 6, paddingBottom: 6 },
  mission: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderTopWidth: 0,
  },
  missionIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionTitle: { fontSize: 15, lineHeight: 20 },
  missionSub: { marginTop: 2, fontSize: 13 },
  missionValue: { fontSize: 14 },
  yukButton: { paddingHorizontal: 8, paddingVertical: 10 },
  yukText: { fontSize: 15 },
});
