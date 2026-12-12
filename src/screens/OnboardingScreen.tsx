import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
  { value: 'sekolah', title: 'Sekolah atau kuliah', sub: 'Buat pelajaran dan tugas terasa lebih ringan', icon: 'school-outline' },
  { value: 'kerja', title: 'Kerja dan karier', sub: 'Buat obrolan, pesan, dan peluang baru', icon: 'briefcase-outline' },
  { value: 'perjalanan', title: 'Perjalanan', sub: 'Buat bertanya arah dan ngobrol saat bepergian', icon: 'airplane-outline' },
  { value: 'umum', title: 'Umum', sub: 'Buat nonton, membaca, dan ngobrol sehari-hari', icon: 'chatbubbles-outline' },
];

const TIMES: {
  value: StudyTime;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: '07.00', title: 'Pagi', sub: 'Sebelum berangkat · sekitar jam 07.00', icon: 'sunny-outline' },
  { value: '12.00', title: 'Siang', sub: 'Pas istirahat · sekitar jam 12.00', icon: 'partly-sunny-outline' },
  { value: '19.00', title: 'Malam', sub: 'Sebelum santai · sekitar jam 19.00', icon: 'moon-outline' },
];

const LEVELS: {
  value: SelfLevel;
  title: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'baru-mulai', title: 'Baru mulai', sub: 'Belum bisa sama sekali — mulai dari nol aja', icon: 'flag-outline' },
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
    <View style={styles.topRow}>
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

  if (step === 'placement' && currentQuestion) {
    const exercise = currentQuestion.exercise;
    return (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {header}
        <View style={styles.placementHead}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.eyebrow}>
              Tes penempatan
            </AppText>
            <AppText weight="extraBold" color={colors.ink} style={styles.title}>
              Santai aja, ini bukan ujian
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
              Soal {questionIndex + 1} dari {PLACEMENT_QUESTIONS.length}. Tes ini tanpa XP dan tanpa
              streak; hasilnya cuma membantu menentukan Day mulai yang pas.
            </AppText>
          </View>
          <Mascot size={72} />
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
        />
        {feedback ? (
          <Card
            colors={colors}
            style={[
              styles.feedbackCard,
              { backgroundColor: feedback.ok ? colors.primarySoft : colors.dangerSoft },
            ]}>
            <AppText weight="extraBold" color={colors.ink} style={styles.feedbackTitle}>
              {feedback.ok ? 'Tepat banget!' : 'Belum pas, nggak apa-apa'}
            </AppText>
            <AppText weight="semiBold" color={colors.ink} style={styles.feedbackText}>
              {feedback.explain}
            </AppText>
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
          </Card>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => finish(1, null)}
            style={styles.textButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Lewati tes, mulai Day 1 saja
            </AppText>
          </Pressable>
        )}
      </ScrollView>
    );
  }

  if (step === 'result') {
    const plan = dayPlan(startDay);
    return (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {header}
        <View style={styles.resultHero}>
          <Mascot size={132} />
          <AppText weight="extraBold" color={colors.ink} style={styles.resultTitle}>
            Titik mulai kamu Day {startDay}
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.resultText}>
            Kamu menjawab tepat {score} dari {PLACEMENT_QUESTIONS.length} soal. Hasil ini bukan label,
            cuma penunjuk jalan supaya materinya terasa pas: tidak terlalu gampang, tidak bikin kewalahan.
          </AppText>
        </View>
        <Card colors={colors} style={styles.resultCard}>
          <AppText weight="extraBold" color={colors.primaryDark} style={styles.eyebrow}>
            Tahap {plan.stage}
          </AppText>
          <AppText weight="extraBold" color={colors.ink} style={styles.resultTopic}>
            Day {startDay} · {DAY_TOPICS[startDay - 1]}
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
            {startDay === 1
              ? 'Kita bangun fondasinya pelan-pelan dari sapaan pertama. Satu sesi singkat hari ini sudah cukup buat menyalakan streak.'
              : `Day 1–${startDay - 1} kami tandai sebagai Day yang dilewati lewat tes. Day itu tetap bisa kamu mainkan sebagai ulangan, tanpa XP harian dan tanpa mengubah streak.`}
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
          style={styles.mainButton}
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
      </ScrollView>
    );
  }

  // Halaman sambutan dan penjelasan tombol tengah sengaja satu layar penuh
  // tanpa scroll, seperti halaman per langkah berikutnya: isi ringkas di
  // atas, tombol lanjut selalu menempel di bawah dan langsung kelihatan.
  if (step === 'welcome' || step === 'guide') {
    return (
      <View style={styles.fixedContent}>
        {header}

        {step === 'welcome' ? (
          <>
            <View style={styles.mascotRow}>
              <Mascot size={104} />
              <View style={[styles.bubble, { backgroundColor: colors.surface, borderColor: colors.line }]}>
                <AppText weight="semiBold" color={colors.ink} style={styles.bubbleText}>
                  Hai! Kenalin, aku <AppText weight="extraBold" color={colors.primaryDark}>CAKSA</AppText> —{' '}
                  <AppText weight="extraBold" color={colors.ink}>Cakap Kuasai Bahasa</AppText>. Yuk, belajar
                  bareng aku: 30 hari, satu sesi singkat tiap hari.
                </AppText>
              </View>
            </View>
            <AppText weight="extraBold" color={colors.ink} style={styles.welcomeTitle}>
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
            <AppText weight="extraBold" color={colors.ink} style={styles.title}>
              Tombol tengah itu perjalanan 30 harimu.
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
              Ikon kalender berkilau di tengah menu bawah membuka peta Day 1–30. Tombol itu sengaja tanpa
              label teks; lencana Day menunjukkan posisi belajarmu.
            </AppText>
            <Card colors={colors} style={styles.centerGuide}>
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
            <Card colors={colors} style={styles.guideNotes}>
              <GuideNote
                colors={colors}
                text="Tiap hari ada 10–15 soal yang pelan-pelan makin menantang, dari sapaan sederhana sampai berani ngobrol."
              />
              <GuideNote
                colors={colors}
                text="Salah jawab tidak mengurangi XP. Soalnya muncul kembali di akhir sesi sampai kamu bisa."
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
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {header}

      {step === 'goal' ? (
        <>
          <AppText weight="extraBold" color={colors.ink} style={styles.title}>
            Belajar Inggris buat apa?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
            Pilihan ini membantu kami memahami tujuanmu. Jalur 30 harinya tetap sama dan bisa kamu jalani
            dengan santai.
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
          <PrimaryButton title="Lanjut" colors={colors} onPress={() => setStep('time')} style={styles.mainButton} />
        </>
      ) : null}

      {step === 'time' ? (
        <>
          <View style={styles.mascotRowSmall}>
            <Mascot size={84} />
            <View style={[styles.bubble, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <AppText weight="semiBold" color={colors.ink} style={styles.bubbleText}>
                Satu sesi per hari, 10–15 soal. Soal mudah dapat 5 XP, soal bicara dapat 20 XP — totalnya
                selalu 100 XP.
              </AppText>
            </View>
          </View>
          <AppText weight="extraBold" color={colors.ink} style={styles.title}>
            Kapan enaknya belajar?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
            Target hariannya tetap 100 XP buat semua, jadi tidak ada pilihan menit yang membingungkan.
            Jam pilihanmu jadi jam pengingat belajar harian, dan bisa diubah kapan pun dari Profil.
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
          <PrimaryButton title="Lanjut" colors={colors} onPress={() => setStep('level')} style={styles.mainButton} />
        </>
      ) : null}

      {step === 'level' ? (
        <>
          <AppText weight="extraBold" color={colors.ink} style={styles.title}>
            Bahasa Inggrismu sekarang sampai mana?
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
            Biar jalur 30 harimu mulai dari titik yang pas. Kamu bisa coba tes singkat 10 soal, atau
            langsung mulai Day 1 tanpa tes.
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
          <Card colors={colors} style={styles.testNote}>
            <Ionicons name="sparkles-outline" size={24} color={colors.primaryDark} />
            <AppText weight="semiBold" color={colors.muted} style={styles.testNoteText}>
              Tes penempatan tidak memberi XP, tidak mengubah streak, dan jawabannya dijelaskan satu per
              satu. Hasilnya menentukan Day mulai; Day sebelumnya ditandai dilewati dan tetap bisa
              dimainkan sebagai ulangan.
            </AppText>
          </Card>
          <PrimaryButton
            title="Coba tes singkat"
            colors={colors}
            onPress={() => setStep('placement')}
            style={styles.mainButton}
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
    </ScrollView>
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
        <Ionicons name={icon} size={25} color={colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="extraBold" color={colors.ink} style={styles.optionTitle}>
          {title}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.optionSub}>
          {sub}
        </AppText>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={25}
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
      <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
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
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 42 },
  fixedContent: { flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28 },
  fixedButton: { marginTop: 'auto' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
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
  mascotRowSmall: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 22, borderBottomLeftRadius: 6, padding: 16 },
  bubbleText: { fontSize: 14.5, lineHeight: 22 },
  welcomeTitle: { marginTop: 24, fontSize: 29, lineHeight: 35, letterSpacing: -0.4 },
  welcomeSub: { marginTop: 9, fontSize: 15, lineHeight: 23 },
  centerGuide: { marginTop: 22, alignItems: 'center' },
  miniNav: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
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
  guideNotes: { marginTop: 14, gap: 12 },
  guideNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  guideNoteText: { flex: 1, fontSize: 13.5, lineHeight: 20 },
  promiseRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  promise: { flex: 1, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 15 },
  promiseTitle: { marginTop: 7, fontSize: 15 },
  promiseSub: { marginTop: 2, fontSize: 11.5, textAlign: 'center' },
  title: { fontSize: 27, lineHeight: 33, letterSpacing: -0.35 },
  sub: { marginTop: 8, fontSize: 14.5, lineHeight: 22 },
  optionList: { gap: 11, marginTop: 22 },
  option: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderWidth: 2,
    borderRadius: 21,
    padding: 15,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: { fontSize: 16 },
  optionSub: { marginTop: 3, fontSize: 13, lineHeight: 18 },
  testNote: { flexDirection: 'row', gap: 12, marginTop: 16 },
  testNoteText: { flex: 1, fontSize: 13.5, lineHeight: 20 },
  mainButton: { marginTop: 24 },
  textButton: { alignItems: 'center', paddingVertical: 16 },
  textButtonText: { fontSize: 15 },
  placementHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eyebrow: { fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase' },
  questionTrack: { height: 10, borderRadius: 99, overflow: 'hidden', marginTop: 20 },
  questionFill: { height: '100%', borderRadius: 99 },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  questionKind: { fontSize: 12.5 },
  questionTitle: { marginTop: 10, fontSize: 23, lineHeight: 29 },
  feedbackCard: { marginTop: 22 },
  feedbackTitle: { fontSize: 17 },
  feedbackText: { marginTop: 7, marginBottom: 16, fontSize: 14, lineHeight: 21 },
  resultHero: { alignItems: 'center', paddingTop: 6 },
  resultTitle: { marginTop: 16, fontSize: 29, lineHeight: 35, textAlign: 'center' },
  resultText: { marginTop: 9, fontSize: 15, lineHeight: 23, textAlign: 'center' },
  resultCard: { marginTop: 22 },
  resultTopic: { marginTop: 5, fontSize: 20, lineHeight: 26 },
  resultStats: { flexDirection: 'row', gap: 9, marginTop: 18 },
  resultStat: { flex: 1, alignItems: 'center', borderRadius: 17, paddingVertical: 13, paddingHorizontal: 6 },
  resultStatValue: { fontSize: 16 },
  resultStatLabel: { marginTop: 3, fontSize: 11.5, textAlign: 'center' },
});
