import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAY_TOPICS, PLACEMENT_QUESTIONS, dayPlan, placementStartDay } from '../data';
import type { OnboardingChoices } from '../progress';
import type { Palette } from '../theme';
import type { LearningGoal, SelfLevel, StudyTime } from '../types';
import {
  AppText,
  CalendarSparkleIcon,
  Card,
  Mascot,
  PrimaryButton,
  TierChip,
} from '../components/ui';
import { ExerciseBody } from './LessonScreen';

type Step = 'welcome' | 'guide' | 'goal' | 'time' | 'level' | 'placement' | 'result';

const GOALS: {
  value: LearningGoal;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'sekolah', title: 'Sekolah atau kuliah', sub: 'Pelajaran dan tugas terasa ringan', icon: 'school-outline' },
  { value: 'kerja', title: 'Kerja dan karier', sub: 'Obrolan, pesan, dan peluang baru', icon: 'briefcase-outline' },
  { value: 'perjalanan', title: 'Perjalanan', sub: 'Bertanya arah saat bepergian', icon: 'airplane-outline' },
  { value: 'umum', title: 'Umum', sub: 'Nonton, membaca, ngobrol harian', icon: 'chatbubbles-outline' },
];

const TIMES: {
  value: StudyTime;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: '07.00', title: 'Pagi', sub: 'Sebelum berangkat · jam 07.00', icon: 'sunny-outline' },
  { value: '12.00', title: 'Siang', sub: 'Pas istirahat · jam 12.00', icon: 'partly-sunny-outline' },
  { value: '19.00', title: 'Malam', sub: 'Sebelum santai · jam 19.00', icon: 'moon-outline' },
];

const LEVELS: {
  value: SelfLevel;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'baru-mulai', title: 'Baru mulai', sub: 'Belum bisa sama sekali, dari nol aja', icon: 'flag-outline' },
  { value: 'sedikit-sedikit', title: 'Sedikit-sedikit', sub: 'Sudah tahu kata dan sapaan dasar', icon: 'chatbubble-outline' },
  { value: 'sudah-lumayan', title: 'Sudah lumayan', sub: 'Sudah bisa ngobrol sederhana', icon: 'rocket-outline' },
];

const STEP_PROGRESS: Record<Step, number> = {
  welcome: 10,
  guide: 22,
  goal: 36,
  time: 54,
  level: 72,
  placement: 86,
  result: 100,
};

export function OnboardingScreen({
  colors,
  onFinish,
}: {
  colors: Palette;
  onFinish: (choices: OnboardingChoices) => void;
}) {
  const [step, setStep] = useState<Step>('welcome');
  const [goal, setGoal] = useState<LearningGoal>('umum');
  const [studyTime, setStudyTime] = useState<StudyTime>('19.00');
  const [selfLevel, setSelfLevel] = useState<SelfLevel>('baru-mulai');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; explain: string } | null>(null);

  // Semua halaman sambutan sengaja satu layar penuh tanpa scroll: isi
  // ringkas di atas, tombol lanjut menempel di bawah dan langsung
  // kelihatan. Di layar yang pendek, jarak dan ukuran dirampingkan
  // supaya tetap muat tanpa pengguna harus menggeser halaman.
  const { height } = useWindowDimensions();
  const compact = height < 740;
  // Tombol paling bawah jangan sampai tertutup bilah navigasi HP:
  // jarak bawah mengikuti area aman perangkat.
  const insets = useSafeAreaInsets();
  const screenStyle = [
    styles.screen,
    { paddingBottom: Math.max(16, insets.bottom + 12) },
  ];

  const score = answers.filter(Boolean).length;
  const startDay = placementStartDay(score);
  const currentQuestion = PLACEMENT_QUESTIONS[questionIndex];

  const finish = (day: number, placementScore: number | null) => {
    onFinish({ goal, studyTime, selfLevel, startDay: day, placementScore });
  };

  const back = () => {
    if (step === 'guide') setStep('welcome');
    if (step === 'goal') setStep('guide');
    if (step === 'time') setStep('goal');
    if (step === 'level') setStep('time');
  };

  const answerPlacement = (ok: boolean) => {
    if (feedback || !currentQuestion) return;
    setAnswers((current) => [...current, ok]);
    setFeedback({ ok, explain: currentQuestion.exercise.explain });
  };

  const nextPlacement = () => {
    setFeedback(null);
    if (questionIndex + 1 >= PLACEMENT_QUESTIONS.length) {
      setStep('result');
      return;
    }
    setQuestionIndex((current) => current + 1);
  };

  const header = (
    <View style={[styles.topRow, (compact || step === 'placement') && styles.topRowCompact]}>
      {step === 'guide' || step === 'goal' || step === 'time' || step === 'level' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={back}
          style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <Ionicons name="chevron-back" size={23} color={colors.ink} />
        </Pressable>
      ) : (
        <View style={styles.backSpacer} />
      )}
      <View style={[styles.progressTrack, { backgroundColor: colors.surface2 }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${STEP_PROGRESS[step]}%`, backgroundColor: colors.primary },
          ]}
        />
      </View>
      <View style={styles.backSpacer} />
    </View>
  );

  const titleStyle = [styles.title, compact && styles.titleCompact];
  const subStyle = [styles.sub, compact && styles.subCompact];

  if (step === 'placement' && currentQuestion) {
    const exercise = currentQuestion.exercise;
    return (
      <View style={styles.placementRoot}>
        <View style={screenStyle}>
        {header}
        <View style={styles.placementHead}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.placementTitle}>
              Santai aja, ini bukan ujian
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.placementSub}>
              Tes penempatan · Soal {questionIndex + 1} dari {PLACEMENT_QUESTIONS.length} · tanpa
              XP, tanpa streak.
            </AppText>
          </View>
          <Mascot size={compact ? 42 : 50} />
        </View>
        <View style={[styles.questionTrack, { backgroundColor: colors.surface2 }]}>
          <View
            style={[
              styles.questionFill,
              {
                width: `${((questionIndex + (feedback ? 1 : 0)) / PLACEMENT_QUESTIONS.length) * 100}%`,
                backgroundColor: colors.yellow,
              },
            ]}
          />
        </View>
        <View style={styles.questionMeta}>
          <AppText weight="extraBold" color={colors.muted} style={styles.questionKind}>
            {exercise.kind}
          </AppText>
          <TierChip colors={colors} difficulty={exercise.difficulty} label={`${exercise.difficulty} · tanpa XP`} />
        </View>
        <AppText weight="extraBold" color={colors.ink} style={styles.questionTitle}>
          {exercise.title}
        </AppText>
        <ExerciseBody
          key={`${exercise.id}-${questionIndex}`}
          exercise={exercise}
          colors={colors}
          onAnswer={answerPlacement}
          compact
        />
        {!feedback ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => finish(1, null)}
            style={[styles.textButton, styles.fixedButton]}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Lewati tes, mulai Day 1 saja
            </AppText>
          </Pressable>
        ) : null}
        </View>
        {feedback ? (
          // Panel umpan balik menempel di bawah layar (seperti sesi
          // pelajaran), bukan ditumpuk di bawah soal. Ditumpuk membuat
          // panel dan tombolnya terdorong keluar layar di HP pendek;
          // sebagai panel bawah, tombol lanjut selalu kelihatan.
          <View
            testID="placement-feedback"
            style={[
              styles.feedbackSheet,
              {
                backgroundColor: feedback.ok ? colors.primarySoft : colors.dangerSoft,
                borderTopColor: feedback.ok ? colors.primary : colors.red,
                paddingBottom: Math.max(20, insets.bottom + 14),
              },
            ]}>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.feedbackScroll}>
              <AppText weight="extraBold" color={colors.ink} style={styles.feedbackTitle}>
                {feedback.ok ? 'Tepat banget!' : 'Belum pas, nggak apa-apa'}
              </AppText>
              <AppText weight="semiBold" color={colors.ink} style={styles.feedbackText}>
                {feedback.explain}
              </AppText>
            </ScrollView>
            <PrimaryButton
              title={
                questionIndex + 1 >= PLACEMENT_QUESTIONS.length
                  ? 'Lihat titik mulai saya'
                  : 'Soal berikutnya'
              }
              colors={colors}
              variant={feedback.ok ? 'primary' : 'coral'}
              onPress={nextPlacement}
            />
          </View>
        ) : null}
      </View>
    );
  }

  if (step === 'result') {
    const plan = dayPlan(startDay);
    return (
      <View style={screenStyle}>
        {header}
        <View style={styles.resultHero}>
          <Mascot size={compact ? 84 : 104} />
          <AppText weight="extraBold" color={colors.ink} style={styles.resultTitle}>
            Titik mulai kamu Day {startDay}
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.resultText}>
            Kamu menjawab tepat {score} dari {PLACEMENT_QUESTIONS.length} soal. Ini bukan label,
            cuma penunjuk titik mulai yang pas.
          </AppText>
        </View>
        <Card colors={colors} style={styles.resultCard}>
          <AppText weight="extraBold" color={colors.primaryDark} style={styles.eyebrow}>
            Tahap {plan.stage}
          </AppText>
          <AppText weight="extraBold" color={colors.ink} style={styles.resultTopic}>
            Day {startDay} · {DAY_TOPICS[startDay - 1]}
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.resultCardSub}>
            {startDay === 1
              ? 'Kita bangun fondasinya pelan-pelan dari sapaan pertama.'
              : `Day 1–${startDay - 1} ditandai dilewati lewat tes, tetap bisa dimainkan sebagai ulangan.`}
          </AppText>
          <View style={styles.resultStats}>
            <ResultStat colors={colors} value="0" label="Streak awal" />
            <ResultStat colors={colors} value="0/100" label="XP hari ini" />
            <ResultStat colors={colors} value={`${plan.total} soal`} label="Sesi pertama" />
          </View>
        </Card>
        <PrimaryButton
          title={`Mulai dari Day ${startDay}`}
          colors={colors}
          onPress={() => finish(startDay, score)}
          style={styles.fixedButton}
        />
        {startDay > 1 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => finish(1, score)}
            style={styles.textButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Saya mau mulai Day 1 saja
            </AppText>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (step === 'welcome' || step === 'guide') {
    return (
      <View style={screenStyle}>
        {header}

        {step === 'welcome' ? (
          <>
            <View style={styles.mascotRow}>
              <Mascot size={compact ? 84 : 104} />
              <View style={[styles.bubble, { backgroundColor: colors.surface, borderColor: colors.line }]}>
                <AppText weight="semiBold" color={colors.ink} style={styles.bubbleText}>
                  Hai! Kenalin, aku <AppText weight="extraBold" color={colors.primaryDark}>CAKSA</AppText> —{' '}
                  <AppText weight="extraBold" color={colors.ink}>Cakap Kuasai Bahasa</AppText>. Yuk, belajar
                  bareng aku: 30 hari, satu sesi singkat tiap hari.
                </AppText>
              </View>
            </View>
            <AppText weight="extraBold" color={colors.ink} style={[styles.welcomeTitle, compact && styles.welcomeTitleCompact]}>
              Jadi cakap, kuasai bahasa baru.
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.welcomeSub}>
              Bahasa pertama kita Inggris. Satu sesi singkat tiap hari, tanpa hati atau permata yang
              membatasi belajar.
            </AppText>
            <View style={styles.promiseRow}>
              <Promise colors={colors} icon="calendar-outline" title="30 hari" sub="Jalur jelas" />
              <Promise colors={colors} icon="flash-outline" title="100 XP" sub="Target harian" />
              <Promise colors={colors} icon="mic-outline" title="Bicara" sub="Sejak Day 1" />
            </View>
            <PrimaryButton
              title="Yuk, mulai"
              colors={colors}
              onPress={() => setStep('guide')}
              style={styles.fixedButton}
            />
          </>
        ) : (
          <>
            <AppText weight="extraBold" color={colors.ink} style={titleStyle}>
              Tombol tengah itu perjalanan 30 harimu.
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={subStyle}>
              Ikon kalender berkilau di tengah menu bawah membuka peta Day 1–30. Lencana Day menunjukkan
              posisi belajarmu.
            </AppText>
            <Card colors={colors} style={[styles.centerGuide, compact && styles.centerGuideCompact]}>
              <View style={styles.miniNav}>
                <MiniNavIcon colors={colors} icon="home-outline" />
                <MiniNavIcon colors={colors} icon="copy-outline" />
                <View style={[styles.centerFab, { backgroundColor: colors.primary, shadowColor: colors.primaryDark }]}>
                  <CalendarSparkleIcon size={30} />
                  <View style={[styles.dayBadge, { backgroundColor: colors.yellow }]}>
                    <AppText weight="extraBold" color="#7a5500" style={styles.dayBadgeText}>
                      Day 1
                    </AppText>
                  </View>
                </View>
                <MiniNavIcon colors={colors} icon="bar-chart-outline" />
                <MiniNavIcon colors={colors} icon="person-outline" />
              </View>
            </Card>
            <Card colors={colors} style={[styles.guideNotes, compact && styles.guideNotesCompact]}>
              <GuideNote
                colors={colors}
                text="Tiap hari 10–15 soal yang pelan-pelan makin menantang, sampai berani ngobrol."
              />
              <GuideNote
                colors={colors}
                text="Salah jawab tidak mengurangi XP. Soalnya muncul kembali di akhir sesi."
              />
              <GuideNote
                colors={colors}
                text="Tidak ada hati atau permata. Kamu selalu boleh terus belajar."
              />
            </Card>
            <PrimaryButton
              title="Lanjut"
              colors={colors}
              onPress={() => setStep('goal')}
              style={styles.fixedButton}
            />
          </>
        )}
      </View>
    );
  }

  return (
    <View style={screenStyle}>
      {header}

      {step === 'goal' ? (
        <>
          <AppText weight="extraBold" color={colors.ink} style={titleStyle}>
            Belajar Inggris buat apa?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={subStyle}>
            Biar kami tahu tujuanmu. Jalur 30 harinya tetap sama.
          </AppText>
          <View style={styles.optionList}>
            {GOALS.map((item) => (
              <Option
                key={item.value}
                colors={colors}
                icon={item.icon}
                title={item.title}
                sub={item.sub}
                selected={goal === item.value}
                onPress={() => setGoal(item.value)}
              />
            ))}
          </View>
          <PrimaryButton title="Lanjut" colors={colors} onPress={() => setStep('time')} style={styles.fixedButton} />
        </>
      ) : null}

      {step === 'time' ? (
        <>
          <View style={styles.mascotRowSmall}>
            <Mascot size={compact ? 48 : 60} />
            <View style={[styles.bubble, styles.bubbleSmall, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <AppText weight="semiBold" color={colors.ink} style={styles.bubbleText}>
                Satu sesi per hari, 10–15 soal. Totalnya selalu 100 XP.
              </AppText>
            </View>
          </View>
          <AppText weight="extraBold" color={colors.ink} style={titleStyle}>
            Kapan enaknya belajar?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={subStyle}>
            Jam ini jadi pengingat belajar. Bisa diubah dari Profil.
          </AppText>
          <View style={styles.optionList}>
            {TIMES.map((item) => (
              <Option
                key={item.value}
                colors={colors}
                icon={item.icon}
                title={item.title}
                sub={item.sub}
                selected={studyTime === item.value}
                onPress={() => setStudyTime(item.value)}
              />
            ))}
          </View>
          <PrimaryButton title="Lanjut" colors={colors} onPress={() => setStep('level')} style={styles.fixedButton} />
        </>
      ) : null}

      {step === 'level' ? (
        <>
          <AppText weight="extraBold" color={colors.ink} style={titleStyle}>
            Bahasa Inggrismu sekarang sampai mana?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={subStyle}>
            Coba tes singkat 10 soal, atau langsung mulai Day 1.
          </AppText>
          <View style={styles.optionList}>
            {LEVELS.map((item) => (
              <Option
                key={item.value}
                colors={colors}
                icon={item.icon}
                title={item.title}
                sub={item.sub}
                selected={selfLevel === item.value}
                onPress={() => setSelfLevel(item.value)}
              />
            ))}
          </View>
          <View style={[styles.testNote, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="sparkles-outline" size={20} color={colors.primaryDark} />
            <AppText weight="semiBold" color={colors.muted} style={styles.testNoteText}>
              Tes tanpa XP, tidak mengubah streak. Hasilnya menentukan Day mulai.
            </AppText>
          </View>
          <PrimaryButton
            title="Coba tes singkat"
            colors={colors}
            onPress={() => setStep('placement')}
            style={styles.fixedButton}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => finish(1, null)}
            style={styles.textButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Langsung mulai Day 1 saja
            </AppText>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

function Option({
  colors,
  icon,
  title,
  sub,
  selected,
  onPress,
}: {
  colors: Palette;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}. ${sub}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        {
          backgroundColor: selected ? colors.primarySoft : colors.surface,
          borderColor: selected ? colors.primary : colors.line,
          transform: [{ translateY: pressed ? 2 : 0 }],
        },
      ]}>
      <View style={[styles.optionIcon, { backgroundColor: selected ? colors.surface : colors.surface2 }]}>
        <Ionicons name={icon} size={22} color={colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="extraBold" color={colors.ink} style={styles.optionTitle}>
          {title}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.optionSub} numberOfLines={1}>
          {sub}
        </AppText>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={24}
        color={selected ? colors.primary : colors.line}
      />
    </Pressable>
  );
}

function MiniNavIcon({
  colors,
  icon,
}: {
  colors: Palette;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.miniNavIcon}>
      <Ionicons name={icon} size={24} color={colors.muted} />
    </View>
  );
}

function Promise({
  colors,
  icon,
  title,
  sub,
}: {
  colors: Palette;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
}) {
  return (
    <Card colors={colors} style={styles.promise}>
      <Ionicons name={icon} size={24} color={colors.primaryDark} />
      <AppText weight="extraBold" color={colors.ink} style={styles.promiseTitle}>
        {title}
      </AppText>
      <AppText weight="semiBold" color={colors.muted} style={styles.promiseSub}>
        {sub}
      </AppText>
    </Card>
  );
}

function GuideNote({ colors, text }: { colors: Palette; text: string }) {
  return (
    <View style={styles.guideNote}>
      <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
      <AppText weight="semiBold" color={colors.muted} style={styles.guideNoteText}>
        {text}
      </AppText>
    </View>
  );
}

function ResultStat({ colors, value, label }: { colors: Palette; value: string; label: string }) {
  return (
    <View style={[styles.resultStat, { backgroundColor: colors.surface2 }]}>
      <AppText weight="extraBold" color={colors.ink} style={styles.resultStatValue}>
        {value}
      </AppText>
      <AppText weight="semiBold" color={colors.muted} style={styles.resultStatLabel}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  placementRoot: { flex: 1 },
  fixedButton: { marginTop: 'auto' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  topRowCompact: { marginBottom: 12 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSpacer: { width: 44, height: 44 },
  progressTrack: { flex: 1, height: 14, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mascotRowSmall: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 22, borderBottomLeftRadius: 6, padding: 14 },
  bubbleSmall: { paddingVertical: 10 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  welcomeTitle: { marginTop: 22, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  welcomeTitleCompact: { marginTop: 16, fontSize: 25, lineHeight: 31 },
  welcomeSub: { marginTop: 8, fontSize: 14.5, lineHeight: 21 },
  centerGuide: { marginTop: 18, alignItems: 'center' },
  centerGuideCompact: { marginTop: 12 },
  miniNav: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 6,
  },
  miniNavIcon: { width: 48, alignItems: 'center' },
  centerFab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  dayBadge: {
    position: 'absolute',
    top: -8,
    right: -18,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  dayBadgeText: { fontSize: 10.5 },
  guideNotes: { marginTop: 12, gap: 10 },
  guideNotesCompact: { marginTop: 10, gap: 8 },
  guideNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  guideNoteText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  promiseRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  promise: { flex: 1, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 13 },
  promiseTitle: { marginTop: 6, fontSize: 15 },
  promiseSub: { marginTop: 2, fontSize: 11.5, textAlign: 'center' },
  title: { fontSize: 26, lineHeight: 32, letterSpacing: -0.35 },
  titleCompact: { fontSize: 24, lineHeight: 29 },
  sub: { marginTop: 7, fontSize: 14, lineHeight: 20 },
  subCompact: { marginTop: 5 },
  optionList: { gap: 9, marginTop: 16 },
  option: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderRadius: 19,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: { fontSize: 15.5 },
  optionSub: { marginTop: 2, fontSize: 12.5, lineHeight: 16 },
  testNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginTop: 12,
  },
  testNoteText: { flex: 1, fontSize: 13, lineHeight: 18 },
  textButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  textButtonText: { fontSize: 15 },
  placementHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  placementTitle: { fontSize: 20, lineHeight: 25 },
  placementSub: { marginTop: 2, fontSize: 12.5, lineHeight: 17 },
  eyebrow: { fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase' },
  questionTrack: { height: 10, borderRadius: 99, overflow: 'hidden', marginTop: 10 },
  questionFill: { height: '100%', borderRadius: 99 },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 10,
  },
  questionKind: { fontSize: 12.5 },
  questionTitle: { marginTop: 6, marginBottom: 10, fontSize: 20, lineHeight: 25 },
  feedbackSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 3,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '55%',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 20,
  },
  feedbackScroll: { flexShrink: 1 },
  feedbackTitle: { fontSize: 16.5 },
  feedbackText: { marginTop: 5, marginBottom: 13, fontSize: 13.5, lineHeight: 19 },
  resultHero: { alignItems: 'center' },
  resultTitle: { marginTop: 12, fontSize: 27, lineHeight: 33, textAlign: 'center' },
  resultText: { marginTop: 7, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  resultCard: { marginTop: 16 },
  resultTopic: { marginTop: 4, fontSize: 19, lineHeight: 24 },
  resultCardSub: { marginTop: 5, fontSize: 13.5, lineHeight: 19 },
  resultStats: { flexDirection: 'row', gap: 9, marginTop: 14 },
  resultStat: { flex: 1, alignItems: 'center', borderRadius: 16, paddingVertical: 11, paddingHorizontal: 6 },
  resultStatValue: { fontSize: 16 },
  resultStatLabel: { marginTop: 2, fontSize: 11.5, textAlign: 'center' },
});
