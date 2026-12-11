import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { DAY_TOPICS, dayPlan, sessionEstimateLabel } from '../data';
import {
  addDaysToDateKey,
  dueFlashcards,
  freezeRemainingThisWeek,
  localDateKey,
  reachedDayCount,
  weekStartKey,
} from '../progress';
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
  const xpLeft = Math.max(0, 100 - progress.sessionXp);
  const qLeft = Math.max(0, plan.total - progress.questionsDone);
  const nextDay = Math.min(30, progress.currentDay + 1);
  const displayDay = progress.todayDone && progress.currentDay < 30 ? nextDay : progress.currentDay;
  const displayPlan = dayPlan(displayDay);
  const reachedDays = reachedDayCount(progress);
  const showStreakResetNotice =
    progress.streakResetNoticeDate === localDateKey() && !progress.todayDone && !progress.programComplete;
  const freezeLeft = freezeRemainingThisWeek(progress);
  const dueCards = dueFlashcards(progress);
  const { width } = useWindowDimensions();
  const narrow = width < 380;
  const weekStart = weekStartKey(localDateKey());
  const weekLines = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
    .map((name, index) => {
      const dateKey = addDaysToDateKey(weekStart, index);
      const status = progress.sessionHistory.some((entry) => entry.date === dateKey)
        ? 'sesi tuntas'
        : progress.freezeUsedDates.includes(dateKey)
          ? 'hari beku terpakai'
          : dateKey === localDateKey()
            ? progress.todayDone
              ? 'sesi tuntas'
              : 'hari ini'
            : dateKey < localDateKey()
              ? 'belum ada sesi tuntas'
              : 'belum tiba';
      return `${name}: ${status}`;
    })
    .join('\n');
  const showFreezeNotice =
    progress.freezeNoticeDate === localDateKey() &&
    !progress.todayDone &&
    !progress.programComplete &&
    progress.streak > 0;

  const greetSub = progress.programComplete
    ? 'Program 30 hari sudah kamu tuntaskan. Kamu boleh mengulang Day mana pun buat menjaga ingatan tetap segar.'
    : progress.todayDone
      ? `Day ${progress.currentDay} sudah tuntas. Istirahat pun bagian dari belajar.`
      : progress.questionsDone > 0
        ? `Sesi Day ${progress.currentDay} sudah jalan ${progress.questionsDone} soal. Sedikit menuju tuntas, semangat!`
        : `Sesi Day ${progress.currentDay} menunggumu. Mulai dari soal yang ringan dulu, yuk.`;

  const goalText = progress.programComplete
    ? 'Semua sesi utama sudah tuntas. Ulangan tetap terbuka kapan pun kamu mau berlatih.'
    : progress.todayDone
      ? progress.xpToday >= 100
        ? 'Tuntas! 100 XP terkumpul hari ini dan streak kamu aman. Kerja bagus — sekarang waktunya santai.'
        : `Sesi Day ${progress.currentDay} tuntas dan streak kamu aman. XP yang masuk hari ini ${progress.xpToday}; total sesi tetap 100 XP.`
      : progress.sessionXp > progress.xpToday
        ? `Sesi Day ${progress.currentDay} sudah mengumpulkan ${progress.sessionXp}/100 XP. XP kalender hari ini mulai dari ${progress.xpToday}; selesaikan sisa ${qLeft} soal buat menyalakan streak.`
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
        <View style={styles.pillRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${progress.streak} hari streak`}
          onPress={() =>
            Alert.alert(
              'Streak kamu',
              (progress.programComplete
                ? `Streak terakhirmu ${progress.streak} hari. Program 30 hari sudah tuntas, jadi tidak ada sesi wajib berikutnya.`
                : progress.todayDone
                  ? `Streak kamu ${progress.streak} hari dan sudah aman hari ini. Besok kita lanjut ke Day ${nextDay}, ya.`
                  : progress.streak > 0
                    ? `Streak kamu sudah ${progress.streak} hari, keren! Selesaikan sesi Day ${progress.currentDay} hari ini biar apinya bertambah.`
                    : `Streak kamu masih 0 hari. Selesaikan sesi Day ${progress.currentDay} hari ini buat menyalakan api pertamamu.`) +
                `\n\nRekor streak terpanjangmu: ${Math.max(progress.longestStreak ?? 0, progress.streak)} hari.\n\nKalender minggu ini:\n${weekLines}`,
            )
          }
          style={[
            styles.flamePill,
            { backgroundColor: colors.flameBg, borderColor: colors.flameBorder, shadowColor: colors.flameBorder },
          ]}>
          <FlameIcon size={26} muted={!progress.todayDone && !progress.programComplete} />
          <AppText weight="extraBold" color={colors.flameText} style={styles.flameNumber}>
            {progress.streak}
          </AppText>
          <AppText weight="extraBold" color={colors.flameText} style={styles.flameLabel} numberOfLines={1} adjustsFontSizeToFit>
            {progress.todayDone || progress.programComplete
              ? 'hari streak'
              : progress.streak > 0
                ? 'hari · lanjut hari ini'
                : 'hari · mulai hari ini'}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hari beku tersisa ${freezeLeft} minggu ini`}
          onPress={() =>
            Alert.alert(
              'Hari beku mingguan',
              freezeLeft > 0
                ? 'Kamu punya 1 hari beku minggu ini. Kalau satu hari terlewat tanpa sesi tuntas, hari beku terpakai otomatis dan streak kamu tetap aman. Jatahnya segar kembali tiap Senin.'
                : 'Jatah hari beku minggu ini sudah terpakai, jadi streak kamu dijaga dengan menuntaskan sesi hari ini. Jatah baru datang hari Senin.',
            )
          }
          style={[
            styles.freezePill,
            { backgroundColor: colors.surface, borderColor: colors.line },
          ]}>
          <Ionicons
            name="snow-outline"
            size={19}
            color={freezeLeft > 0 ? '#0b84a0' : colors.muted}
          />
          <AppText
            weight="extraBold"
            color={freezeLeft > 0 ? '#0b84a0' : colors.muted}
            style={styles.freezeText}>
            {freezeLeft} beku
          </AppText>
        </Pressable>
        </View>
      </View>

      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.greetTitle}>
          {greeting()}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.greetSub}>
          {greetSub}
        </AppText>
      </View>

      {showFreezeNotice ? (
        <Card colors={colors} style={styles.resetNotice}>
          <Ionicons name="snow-outline" size={30} color="#0b84a0" />
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.resetNoticeTitle}>
              Hari bekumu terpakai, streak tetap aman
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.resetNoticeText}>
              Kemarin terlewat tanpa sesi tuntas, jadi jatah hari beku minggu ini dipakai otomatis.
              Streak {progress.streak} harimu tetap jalan — tuntaskan sesi Day {progress.currentDay}{' '}
              hari ini buat menambahnya.
            </AppText>
          </View>
        </Card>
      ) : null}

      {showStreakResetNotice ? (
        <Card colors={colors} style={styles.resetNotice}>
          <FlameIcon size={30} muted />
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.resetNoticeTitle}>
              Streak mulai dari awal hari ini
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.resetNoticeText}>
              Nggak apa-apa, hidup memang kadang padat. Day belajarmu tetap menunggu di urutan yang sama;
              satu sesi tuntas hari ini menyalakan apinya kembali.
            </AppText>
          </View>
        </Card>
      ) : null}

      <View style={[styles.goalCard, narrow && styles.goalCardNarrow, { shadowColor: '#08634d' }]}>
        <View style={styles.goalCircle} />
        <ProgressRing value={progress.xpToday} total={100} colors={colors} />
        <View style={styles.goalBody}>
          <View style={styles.goalHead}>
            <AppText weight="extraBold" color="#fff" style={styles.goalTitle}>
              Target Day {progress.currentDay}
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
            {progress.programComplete
              ? 'Program 30 hari tuntas — ulangan tetap terbuka'
              : progress.todayDone
                ? 'Sesi hari ini tuntas — streak aman, tenang aja'
                : `${progress.questionsDone} dari ${plan.total} soal beres · sesi ${progress.sessionXp}/100 XP`}
          </AppText>
        </View>
      </View>

      <Card colors={colors} style={styles.sessionCard}>
        <View style={styles.sessionHead}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.eyebrow}>
              {progress.programComplete
                ? 'Program selesai · Day 30'
                : progress.todayDone
                  ? `Besok · Day ${nextDay}`
                  : `Sesi hari ini · Day ${progress.currentDay} · ${plan.stage}`}
            </AppText>
            <AppText weight="extraBold" color={colors.ink} style={styles.sessionTitle}>
              {DAY_TOPICS[displayDay - 1]}
            </AppText>
          </View>
          <View style={styles.sessionMeta}>
            <AppText weight="extraBold" color={colors.ink} style={styles.metaStrong}>
              {progress.programComplete ? '30 Day' : progress.todayDone ? `${displayPlan.total} soal` : `${progress.questionsDone}/${plan.total} soal`}
            </AppText>
            <AppText weight="bold" color={colors.muted} style={styles.metaText}>
              {progress.programComplete ? 'Tuntas' : progress.todayDone ? '100 XP' : `${progress.sessionXp}/100 XP sesi`}
            </AppText>
          </View>
        </View>
        <View style={styles.tierRow}>
          <TierChip colors={colors} difficulty="Mudah" label={`Mudah 5 XP ×${displayPlan.easy}`} />
          <TierChip colors={colors} difficulty="Sedang" label={`Sedang 10 XP ×${displayPlan.medium}`} />
          {displayPlan.hard > 0 ? (
            <TierChip colors={colors} difficulty="Sulit" label={`Sulit 15 XP ×${displayPlan.hard}`} />
          ) : null}
          <TierChip colors={colors} difficulty="Bicara" label={`Bicara 20 XP ×${displayPlan.speak}`} />
        </View>
        <AppText weight="semiBold" color={colors.muted} style={styles.sessionNote}>
          {displayPlan.total} soal · {sessionEstimateLabel(displayDay)}. {progress.programComplete
            ? 'Kamu sudah sampai garis finis. Mengulang materi tidak menambah XP, tapi membantu kata dan kalimatnya tetap nempel.'
            : progress.todayDone
              ? `Day ${nextDay} sudah siap buat besok. Istirahat dulu, ya — besok kita lanjut dengan semangat baru.`
              : 'XP dibagi menurut kesulitan: soal mudah memberi poin kecil, soal sulit dan bicara memberi poin besar. Total sesi ini pas 100 XP.'}
        </AppText>
        <PrimaryButton
          title={
            progress.programComplete
              ? 'Ulang Day 30'
              : progress.todayDone
                ? `Intip Day ${nextDay} di perjalanan`
                : progress.questionsDone > 0
                  ? `Lanjut belajar · soal ${progress.questionsDone + 1}`
                  : `Mulai Day ${progress.currentDay}`
          }
          colors={colors}
          variant={progress.todayDone && !progress.programComplete ? 'ghost' : 'primary'}
          onPress={progress.todayDone && !progress.programComplete ? onJourney : onStart}
        />
      </Card>

      {dueCards.length > 0 ? (
        <Card
          colors={colors}
          onPress={onCards}
          accessibilityLabel={`Mulai ulangan ${dueCards.length} kartu kata jatuh tempo`}
          style={styles.dueCard}>
          <View style={[styles.teaserIcon, { backgroundColor: '#0b84a0' }]}>
            <Ionicons name="copy-outline" size={27} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.teaserTitle}>
              Ulangan kartu hari ini
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.teaserSub}>
              {dueCards.length} kartu jatuh tempo. Ulangan ini tambahan yang ringan dan tidak
              menggantikan sesi Day hari ini.
            </AppText>
          </View>
          <AppText weight="extraBold" color={colors.primaryDark} style={styles.dueAction}>
            Mulai
          </AppText>
        </Card>
      ) : null}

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
              {reachedDays}/30 terlewati
            </AppText>
          </View>
          <View style={[styles.bar, { backgroundColor: colors.surface2 }]}>
            <View
              style={[
                styles.barFill,
                { width: `${(reachedDays / 30) * 100}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <AppText weight="semiBold" color={colors.muted} style={styles.teaserSub}>
            {progress.completedDays} sesi tuntas
            {progress.skippedDays.length > 0 ? ` · ${progress.skippedDays.length} Day dilewati lewat tes` : ''}
            {' '}· sekarang Day {progress.currentDay}, tahap {plan.stage}. Petanya ada di tombol kalender di tengah, ya.
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.muted} />
      </Card>

      <SectionTitle title="Misi seru hari ini" colors={colors} />
      <Card colors={colors} style={styles.missionCard}>
        <Mission
          colors={colors}
          icon="flash"
          iconBg="#fff3d6"
          iconColor="#d9930d"
          title={`Kumpulkan 100 XP di Day ${progress.currentDay}`}
          value={`${progress.sessionXp}/100`}
          ratio={progress.sessionXp / 100}
          barColor={colors.yellow}
        />
        <Mission
          divider
          colors={colors}
          icon="locate-outline"
          iconBg={colors.primarySoft}
          iconColor={colors.primaryDark}
          title={`Selesaikan ${plan.total} soal sesi ini`}
          value={`${progress.questionsDone}/${plan.total}`}
          ratio={progress.questionsDone / plan.total}
          barColor={colors.primary}
        />
        <View style={[styles.mission, styles.missionDivider, { borderTopColor: colors.line }]}>
          <View style={[styles.missionIcon, { backgroundColor: '#e0f4fa' }]}>
            <Ionicons name="copy-outline" size={24} color="#0b84a0" />
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.missionTitle}>
              {dueCards.length > 0
                ? `Ulang ${dueCards.length} kartu jatuh tempo`
                : 'Ulang kartu kata Day 1–30'}
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.missionSub}>
              {dueCards.length > 0
                ? 'Jadwalnya mengikuti jeda 1–3–7–14–30 hari'
                : 'Biar kata-katanya nempel terus'}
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
  divider,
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
  divider?: boolean;
}) {
  return (
    <View style={[styles.mission, divider && styles.missionDivider, { borderTopColor: colors.line }]}>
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
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 4 },
  flagButton: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 6, minHeight: 44, borderRadius: 14, flexShrink: 0 },
  flagText: { fontSize: 15 },
  flamePill: {
    minHeight: 44,
    flexShrink: 1,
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
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, justifyContent: 'flex-end' },
  freezePill: {
    minHeight: 44,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  freezeText: { fontSize: 12.5 },
  greet: { marginTop: 14, marginBottom: 16 },
  greetTitle: { fontSize: 25, letterSpacing: -0.3 },
  greetSub: { marginTop: 4, fontSize: 14.5, lineHeight: 21 },
  resetNotice: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  resetNoticeTitle: { fontSize: 15.5 },
  resetNoticeText: { marginTop: 4, fontSize: 13, lineHeight: 19 },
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
  goalCardNarrow: { flexDirection: 'column', alignItems: 'center', gap: 14 },
  goalCircle: {
    position: 'absolute',
    right: -46,
    top: -58,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  goalBody: { flex: 1, minWidth: 0, alignSelf: 'stretch' },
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
  sessionMeta: { alignItems: 'flex-end', flexShrink: 0 },
  metaStrong: { fontSize: 14 },
  metaText: { fontSize: 12.5, lineHeight: 19 },
  tierRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 14, marginBottom: 6 },
  sessionNote: { marginTop: 8, marginBottom: 16, fontSize: 13, lineHeight: 20 },
  journeyTeaser: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  dueCard: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  dueAction: { fontSize: 15 },
  teaserIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teaserHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  teaserTitle: { flex: 1, fontSize: 16 },
  teaserMeta: { fontSize: 12.5, flexShrink: 0 },
  bar: { height: 12, borderRadius: 99, overflow: 'hidden', marginTop: 9 },
  barFill: { height: '100%', borderRadius: 99 },
  teaserSub: { marginTop: 8, fontSize: 12.5, lineHeight: 18 },
  missionCard: { paddingTop: 6, paddingBottom: 6 },
  mission: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  missionDivider: { borderTopWidth: 1 },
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
  yukButton: { minWidth: 56, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  yukText: { fontSize: 15 },
});
