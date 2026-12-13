import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { DAY_TOPICS, exercisesForDay } from '../data';
import { addStudySeconds, currentTimeMillis, localDateKey } from '../progress';
import type { Palette } from '../theme';
import type { Exercise, ProgressState } from '../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, FlameIcon, Mascot, PrimaryButton, TierChip } from '../components/ui';
import { speakEnglish } from '../voice';

interface Feedback {
  ok: boolean;
  exercise: Exercise;
  skipped?: boolean;
}

function speak(text: string, slow = false) {
  // Lewat pembantu suara bersama: memilih voice bahasa Inggris yang
  // benar-benar terpasang di HP, bukan suara Bahasa Indonesia.
  void speakEnglish(text, { slow });
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[.,!?]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function LessonScreen({
  day,
  progress,
  colors,
  repeat,
  onExit,
  onComplete,
  onCards,
}: {
  day: number;
  progress: ProgressState;
  colors: Palette;
  repeat: boolean;
  onExit: (patch: Partial<ProgressState>) => void;
  onComplete: (earned: number, studySeconds: number) => void;
  onCards: (patch: Partial<ProgressState>) => void;
}) {
  const insets = useSafeAreaInsets();
  const [initialQuestionsDone] = useState(() => (repeat ? 0 : progress.questionsDone));
  const [initialXpToday] = useState(() => progress.xpToday);
  const [initialSessionXp] = useState(() => progress.sessionXp);
  const [initialDateKey] = useState(() => localDateKey());
  const [initialStreak] = useState(() => progress.streak);
  const exercises = useMemo(() => exercisesForDay(day), [day]);
  const initialQueue = useMemo(
    () =>
      repeat
        ? exercises.map((_, index) => index)
        : exercises.map((_, index) => index).slice(initialQuestionsDone),
    [exercises, initialQuestionsDone, repeat],
  );
  const [queue, setQueue] = useState<number[]>(initialQueue);
  const [pointer, setPointer] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [earned, setEarned] = useState(0);
  const [firstAttempts, setFirstAttempts] = useState<Record<number, boolean>>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [finished, setFinished] = useState(false);
  const completionSent = useRef(false);
  const startedAt = useRef<number | null>(null);
  const studyTimeCounted = useRef(false);

  // Waktu duduk belajar ini buat statistik menit belajar.
  // Dibatasi 30 menit di addStudySeconds.
  useEffect(() => {
    if (startedAt.current === null) startedAt.current = currentTimeMillis();
  }, []);
  const studySeconds = () =>
    Math.floor((currentTimeMillis() - (startedAt.current ?? currentTimeMillis())) / 1000);
  const studyPatch = (): Partial<ProgressState> => {
    if (studyTimeCounted.current) return {};
    studyTimeCounted.current = true;
    return { studySecondsByDate: addStudySeconds(progress, studySeconds()).studySecondsByDate };
  };

  const exerciseIndex = queue[Math.min(pointer, queue.length - 1)];
  const exercise = exercises[exerciseIndex];
  const totalQuestions = exercises.length;
  const doneCount = repeat ? completed.size : initialQuestionsDone + completed.size;
  const progressRatio = Math.min(1, doneCount / totalQuestions);
  const isRepeatAttempt = pointer >= initialQueue.length;

  const saveAndExit = () => {
    if (repeat) {
      onExit(studyPatch());
      return;
    }
    const dateChanged = localDateKey() !== initialDateKey;
    onExit({
      questionsDone: Math.min(totalQuestions, initialQuestionsDone + completed.size),
      sessionXp: Math.min(100, initialSessionXp + earned),
      xpToday: Math.min(100, (dateChanged ? 0 : initialXpToday) + earned),
      xpTotal: progress.xpTotal + earned,
      lastActiveDate: localDateKey(),
      ...studyPatch(),
    });
  };

  const confirmExit = () => {
    Alert.alert(
      'Mau keluar dulu?',
      'Tenang, progres sesi ini tersimpan. Nanti kamu bisa lanjut dari soal berikutnya, dan streak kamu tetap menunggu sesi ini tuntas.',
      [
        { text: 'Lanjut belajar aja', style: 'cancel' },
        { text: 'Iya, keluar dulu', style: 'destructive', onPress: saveAndExit },
      ],
    );
  };

  const answeredPointer = useRef(-1);
  const answer = (ok: boolean, skipped = false) => {
    // Ketukan ganda pada tombol cek tidak boleh menghitung XP dua kali.
    if (answeredPointer.current === pointer) return;
    answeredPointer.current = pointer;
    setFirstAttempts((current) =>
      exerciseIndex in current ? current : { ...current, [exerciseIndex]: ok },
    );
    if (ok) {
      setCompleted((current) => new Set(current).add(exerciseIndex));
      setEarned((current) => current + exercise.xp);
    }
    setFeedback({ ok, exercise, skipped });
  };

  const next = () => {
    if (!feedback) return;
    const wasCorrect = feedback.ok;
    setFeedback(null);
    if (!wasCorrect) {
      setQueue((current) => [...current, exerciseIndex]);
      setPointer((current) => current + 1);
      return;
    }
    if (pointer + 1 < queue.length) {
      setPointer((current) => current + 1);
      return;
    }
    setFinished(true);
    if (!repeat && !completionSent.current) {
      completionSent.current = true;
      studyTimeCounted.current = true;
      onComplete(earned, studySeconds());
    }
  };

  if (finished) {
    const attempted = Object.values(firstAttempts);
    const accuracy = attempted.length
      ? Math.round((attempted.filter(Boolean).length / attempted.length) * 100)
      : 100;
    const streakShown = repeat ? progress.streak : progress.todayDone ? progress.streak : initialStreak + 1;
    return (
      <ScrollView contentContainerStyle={[styles.content, styles.doneContent]} showsVerticalScrollIndicator={false}>
        <View style={styles.confetti} pointerEvents="none">
          {['#14b896', '#ffc53d', '#ff7a59', '#0ea5c6', '#7c3aed'].map((color, index) => (
            <View
              key={color}
              style={[
                styles.confettiDot,
                {
                  backgroundColor: color,
                  left: `${8 + index * 19}%`,
                  top: 18 + (index % 3) * 22,
                  transform: [{ rotate: `${index * 24}deg` }],
                },
              ]}
            />
          ))}
        </View>
        <Mascot size={140} />
        <AppText weight="extraBold" color={colors.ink} style={styles.doneTitle}>
          {repeat ? 'Yeay, ulangan selesai!' : `Day ${day} tuntas!`}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.doneText}>
          {repeat
            ? `Materi Day ${day} (${DAY_TOPICS[day - 1]}) barusan kamu ulang. Ulangan nggak menambah XP dan tidak mengubah streak; XP hari ini tetap ${progress.xpToday}/100 — yang penting ilmunya makin nempel.`
            : `Kamu menuntaskan Day ${day}: ${DAY_TOPICS[day - 1]} — dari soal mudah 5 XP sampai soal bicara 20 XP. Total sesi ini 100/100 XP dan streak kamu sekarang ${streakShown} hari.${day < 30 ? ` Besok kita lanjut ke Day ${day + 1}: ${DAY_TOPICS[day]}.` : ''}`}
        </AppText>
        <View style={styles.doneStats}>
          <DoneStat
            bg={colors.yellow}
            label={repeat ? 'XP hari ini' : 'XP sesi ini'}
            value={repeat ? `${progress.xpToday}` : '100'}
            icon={<Ionicons name="flash" size={20} color="#d9930d" />}
            valueColor="#d9930d"
            labelColor="#7a5500"
          />
          <DoneStat
            bg={colors.primary}
            label="Jawaban tepat"
            value={`${accuracy}%`}
            icon={<Ionicons name="locate-outline" size={20} color={colors.primaryDark} />}
            valueColor={colors.primaryDark}
            labelColor="#fff"
          />
          <DoneStat
            bg="#c2410c"
            label="Streak"
            value={`${streakShown} hari`}
            icon={<FlameIcon size={21} />}
            valueColor="#f97316"
            labelColor="#fff"
          />
        </View>
        <PrimaryButton title="Balik ke beranda" colors={colors} onPress={() => onExit(studyPatch())} style={styles.doneButton} />
        <Pressable accessibilityRole="button" onPress={() => onCards(studyPatch())} style={styles.textButton}>
          <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
            Ulang kartu kata
          </AppText>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <View style={styles.lessonRoot}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.lessonTop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keluar pelajaran"
            onPress={confirmExit}
            style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Ionicons name="close" size={23} color={colors.muted} />
          </Pressable>
          <View style={[styles.progressTrack, { backgroundColor: colors.surface2 }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressRatio * 100}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <View style={[styles.streakMini, { backgroundColor: colors.flameBg, borderColor: colors.flameBorder }]}>
            <FlameIcon size={22} />
            <AppText weight="extraBold" color={colors.flameText} style={styles.streakMiniText}>
              {initialStreak}
            </AppText>
          </View>
        </View>

        <View style={styles.questionHead}>
          <AppText weight="extraBold" color={colors.muted} style={styles.questionKind}>
            {isRepeatAttempt
              ? `Soal ulangan · ${exercise.kind}`
              : `Soal ${exerciseIndex + 1} dari ${totalQuestions} · ${exercise.kind}`}
          </AppText>
          <TierChip colors={colors} difficulty={exercise.difficulty} label={`${exercise.difficulty} · +${exercise.xp} XP`} />
        </View>
        <AppText weight="extraBold" color={colors.ink} style={styles.questionTitle}>
          {exercise.title}
        </AppText>

        <ExerciseBody
          key={`${exercise.id}-${pointer}`}
          exercise={exercise}
          colors={colors}
          soundEnabled={progress.sound}
          onAnswer={answer}
        />
      </ScrollView>

      {feedback ? (
        <View
          style={[
            styles.feedback,
            {
              backgroundColor: feedback.ok ? colors.primarySoft : colors.dangerSoft,
              borderTopColor: feedback.ok ? colors.primary : colors.red,
              paddingBottom: Math.max(28, insets.bottom + 16),
            },
          ]}>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.feedbackScroll}>
          <View style={styles.feedbackHead}>
            <View
              style={[styles.feedbackIcon, { backgroundColor: colors.surface }]}>
              <Ionicons
                name={feedback.ok ? 'checkmark' : 'close'}
                size={24}
                color={feedback.ok ? colors.primaryDark : colors.red}
              />
            </View>
            <AppText weight="extraBold" color={colors.ink} style={styles.feedbackTitle}>
              {feedback.ok ? praiseFor(pointer) : 'Hampir! Belum pas'}
            </AppText>
            <TierChip
              colors={colors}
              difficulty={feedback.exercise.difficulty}
              label={feedback.ok ? `+${feedback.exercise.xp} XP` : 'Coba di akhir sesi'}
            />
          </View>
          <AppText weight="semiBold" color={colors.ink} style={styles.feedbackText}>
            {feedback.exercise.explain}
            {!feedback.ok
              ? ' Nggak apa-apa, salah itu wajar banget pas belajar. Soal ini muncul kembali di akhir sesi, dan XP-nya masuk penuh saat kamu berhasil.'
              : feedback.skipped
                ? ' Soal bicara diganti latihan setara, jadi XP-nya tetap sama.'
                : ''}
          </AppText>
          </ScrollView>
          <PrimaryButton
            title={pointer + 1 >= queue.length && feedback.ok ? 'Lihat hasil sesi' : 'Lanjut, yuk'}
            colors={colors}
            variant={feedback.ok ? 'primary' : 'coral'}
            onPress={next}
          />
        </View>
      ) : null}
    </View>
  );
}

function praiseFor(index: number) {
  return ['Yeay, benar!', 'Tepat banget!', 'Kerja bagus!', 'Mantap, lanjut!'][index % 4];
}

function DoneStat({
  bg,
  label,
  value,
  icon,
  valueColor,
  labelColor,
}: {
  bg: string;
  label: string;
  value: string;
  icon: React.ReactNode;
  valueColor: string;
  labelColor: string;
}) {
  return (
    <View style={[styles.doneStat, { backgroundColor: bg }]}>
      <AppText weight="extraBold" color={labelColor} style={styles.doneStatLabel}>
        {label}
      </AppText>
      <View style={styles.doneStatInner}>
        {icon}
        <AppText weight="extraBold" color={valueColor} style={styles.doneStatValue}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export function ExerciseBody({
  exercise,
  colors,
  onAnswer,
  soundEnabled = true,
  compact = false,
}: {
  exercise: Exercise;
  colors: Palette;
  onAnswer: (ok: boolean, skipped?: boolean) => void;
  /** Suara otomatis; tombol speaker manual tetap selalu berfungsi. */
  soundEnabled?: boolean;
  /**
   * Versi ringkas buat halaman satu layar tanpa scroll (tes
   * penempatan): jarak dan ukuran dirampingkan supaya tombol
   * konfirmasi tidak terdorong keluar layar.
   */
  compact?: boolean;
}) {
  if (exercise.type === 'choice' || exercise.type === 'listen') {
    return (
      <ChoiceExercise exercise={exercise} colors={colors} onAnswer={onAnswer} soundEnabled={soundEnabled} compact={compact} />
    );
  }
  if (exercise.type === 'build') {
    return <BuildExercise exercise={exercise} colors={colors} onAnswer={onAnswer} soundEnabled={soundEnabled} compact={compact} />;
  }
  if (exercise.type === 'match') {
    return <MatchExercise exercise={exercise} colors={colors} onAnswer={onAnswer} soundEnabled={soundEnabled} compact={compact} />;
  }
  return <SpeakExercise exercise={exercise} colors={colors} onAnswer={onAnswer} compact={compact} />;
}

function SpeakerRow({ exercise, colors, compact = false }: { exercise: Exercise; colors: Palette; compact?: boolean }) {
  return (
    <View style={[styles.speakerRow, compact && styles.speakerRowCompact]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dengarkan"
        onPress={() => exercise.say && speak(exercise.say)}
        style={[styles.speakerButton, compact && styles.speakerButtonCompact, { backgroundColor: colors.primary, shadowColor: colors.primaryDark }]}>
        <Ionicons name="volume-high" size={30} color="#fff" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dengarkan pelan"
        onPress={() => exercise.say && speak(exercise.say, true)}
        style={[styles.speakerButton, styles.slowButton, compact && styles.speakerButtonCompact, compact && styles.slowButtonCompact, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Ionicons name="play-outline" size={25} color={colors.primaryDark} />
        <AppText weight="extraBold" color={colors.primaryDark} style={styles.slowText}>
          Pelan
        </AppText>
      </Pressable>
      <View style={{ flex: 1 }}>
        {exercise.phrase ? (
          <>
            <AppText weight="extraBold" color={colors.ink} style={[styles.phrase, compact && styles.phraseCompact]}>
              {exercise.phrase}
            </AppText>
            {exercise.sub ? (
              <AppText weight="semiBold" color={colors.muted} style={styles.phraseSub}>
                {exercise.sub}
              </AppText>
            ) : null}
          </>
        ) : (
          <AppText weight="semiBold" color={colors.muted} style={styles.listenHint}>
            Ketuk speakernya, dengarkan baik-baik, lalu pilih tulisan yang bunyinya sama.
          </AppText>
        )}
      </View>
    </View>
  );
}

function ChoiceExercise({
  exercise,
  colors,
  onAnswer,
  soundEnabled,
  compact = false,
}: {
  exercise: Exercise;
  colors: Palette;
  onAnswer: (ok: boolean) => void;
  soundEnabled: boolean;
  compact?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const answerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Urutan pilihan diacak setiap soal tampil. Di data soal, jawaban
  // benar hampir tidak pernah di posisi terakhir (13 dari 255 soal),
  // jadi tanpa acakan posisi jawaban bisa ditebak tanpa belajar —
  // dan soal yang diulang di akhir sesi tidak lagi menguji ingatan
  // kata, melainkan ingatan posisi. `picked` tetap menyimpan nomor
  // pilihan aslinya, jadi kunci jawaban tidak berubah.
  const [order] = useState<number[]>(() => {
    const indices = (exercise.options ?? []).map((_, index) => index);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  });

  React.useEffect(() => {
    if (exercise.type === 'listen' && exercise.say && soundEnabled) {
      const timer = setTimeout(() => speak(exercise.say!), 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [exercise, soundEnabled]);

  React.useEffect(
    () => () => {
      if (answerTimer.current) clearTimeout(answerTimer.current);
    },
    [],
  );

  return (
    <View>
      <SpeakerRow exercise={exercise} colors={colors} compact={compact} />
      <View style={[styles.answers, compact && styles.answersCompact]}>
        {order.map((index, position) => {
          const option = exercise.options![index];
          const selected = picked === index;
          const isAnswer = checked && index === exercise.answerIndex;
          const isWrong = checked && selected && index !== exercise.answerIndex;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={option}
              disabled={checked}
              onPress={() => {
                setPicked(index);
                if (exercise.type === 'choice' && exercise.say && soundEnabled) speak(exercise.say);
              }}
              style={({ pressed }) => [
                styles.option,
                compact && styles.optionCompact,
                {
                  backgroundColor: isAnswer || selected ? colors.primarySoft : isWrong ? colors.dangerSoft : colors.surface,
                  borderColor: isAnswer || selected ? colors.primary : isWrong ? colors.red : colors.line,
                  transform: [{ translateY: pressed ? 2 : 0 }],
                },
              ]}>
              <View
                style={[
                  styles.optionKey,
                  { borderColor: selected || isAnswer ? colors.primary : colors.line },
                ]}>
                <AppText
                  weight="extraBold"
                  color={selected || isAnswer ? colors.primaryDark : colors.muted}
                  style={styles.optionKeyText}>
                  {position + 1}
                </AppText>
              </View>
              <AppText weight="bold" color={colors.ink} style={styles.optionText}>
                {option}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <PrimaryButton
        title="Cek jawaban"
        colors={colors}
        disabled={picked === null || checked}
        onPress={() => {
          if (checked) return;
          setChecked(true);
          answerTimer.current = setTimeout(() => onAnswer(picked === exercise.answerIndex), 420);
        }}
        style={[styles.checkButton, compact && styles.checkButtonCompact]}
      />
    </View>
  );
}

function BuildExercise({
  exercise,
  colors,
  onAnswer,
  soundEnabled,
  compact = false,
}: {
  exercise: Exercise;
  colors: Palette;
  onAnswer: (ok: boolean) => void;
  soundEnabled: boolean;
  compact?: boolean;
}) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const words = exercise.words ?? [];

  return (
    <View>
      <AppText weight="semiBold" color={colors.muted} style={[styles.buildSub, compact && styles.buildSubCompact]}>
        {exercise.sub}
      </AppText>
      <View style={[styles.buildZone, compact && styles.buildZoneCompact, { borderColor: colors.line, backgroundColor: colors.surface }]}>
        {chosen.length === 0 ? (
          <AppText weight="semiBold" color={colors.muted} style={styles.buildPlaceholder}>
            Ketuk kata di bawah buat menyusun kalimatnya
          </AppText>
        ) : (
          chosen.map((wordIndex) => (
            <Pressable
              key={wordIndex}
              accessibilityRole="button"
              accessibilityLabel={`Hapus kata ${words[wordIndex]}`}
              disabled={checked}
              onPress={() => setChosen((current) => current.filter((item) => item !== wordIndex))}
              style={[styles.wordChip, compact && styles.wordChipCompact, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
              <AppText weight="bold" color={colors.ink} style={styles.wordText}>
                {words[wordIndex]}
              </AppText>
            </Pressable>
          ))
        )}
      </View>
      <View style={[styles.wordBank, compact && styles.wordBankCompact]}>
        {words.map((word, index) => {
          const used = chosen.includes(index);
          return (
            <Pressable
              key={`${word}-${index}`}
              accessibilityRole="button"
              accessibilityLabel={`Pilih kata ${word}`}
              disabled={used || checked}
              onPress={() => setChosen((current) => [...current, index])}
              style={[
                styles.wordChip,
                compact && styles.wordChipCompact,
                {
                  backgroundColor: used ? colors.surface2 : colors.surface,
                  borderColor: colors.line,
                  opacity: used ? 0.35 : 1,
                },
              ]}>
              <AppText weight="bold" color={colors.ink} style={styles.wordText}>
                {word}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <PrimaryButton
        title="Cek jawaban"
        colors={colors}
        disabled={chosen.length === 0 || checked}
        onPress={() => {
          if (checked) return;
          setChecked(true);
          const built = chosen.map((index) => words[index]);
          const ok = built.join(' ') === (exercise.answerTokens ?? []).join(' ');
          if (ok && soundEnabled) speak(built.join(' '));
          onAnswer(ok);
        }}
        style={[styles.checkButton, compact && styles.checkButtonCompact]}
      />
    </View>
  );
}

function MatchExercise({
  exercise,
  colors,
  onAnswer,
  soundEnabled,
  compact = false,
}: {
  exercise: Exercise;
  colors: Palette;
  onAnswer: (ok: boolean) => void;
  soundEnabled: boolean;
  compact?: boolean;
}) {
  const pairs = useMemo(() => exercise.pairs ?? [], [exercise.pairs]);
  const rightOrder = useMemo(() => {
    const preferred = [2, 4, 0, 3, 1].filter((index) => index < pairs.length);
    const rest = pairs.map((_, index) => index).filter((index) => !preferred.includes(index));
    return [...preferred, ...rest];
  }, [pairs]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [wrongPair, setWrongPair] = useState<[number, number] | null>(null);
  const [hadMistake, setHadMistake] = useState(false);
  const finished = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const choose = (side: 'left' | 'right', index: number) => {
    if (done.has(index) || finished.current || wrongPair) return;
    const left = side === 'left' ? index : selectedLeft;
    const right = side === 'right' ? index : selectedRight;
    if (side === 'left') setSelectedLeft(index);
    else setSelectedRight(index);
    if (left === null || right === null) return;

    if (left === right) {
      const nextDone = new Set(done).add(left);
      setDone(nextDone);
      setSelectedLeft(null);
      setSelectedRight(null);
      if (soundEnabled) speak(pairs[left][0]);
      if (nextDone.size === pairs.length) {
        finished.current = true;
        timers.current.push(setTimeout(() => onAnswer(!hadMistake), 450));
      }
    } else {
      setHadMistake(true);
      setWrongPair([left, right]);
      timers.current.push(
        setTimeout(() => {
          setWrongPair(null);
          setSelectedLeft(null);
          setSelectedRight(null);
        }, 420),
      );
    }
  };

  const chipStyle = (index: number, selected: boolean, isWrong: boolean) => ({
    backgroundColor: done.has(index)
      ? colors.primarySoft
      : isWrong
        ? colors.dangerSoft
        : selected
          ? colors.primarySoft
          : colors.surface,
    borderColor: done.has(index) || selected ? colors.primary : isWrong ? colors.red : colors.line,
    opacity: done.has(index) ? 0.72 : 1,
  });

  return (
    <View style={styles.matchGrid}>
      <View style={styles.matchColumn}>
        {pairs.map((pair, index) => (
          <Pressable
            key={pair[0]}
            accessibilityRole="button"
            accessibilityLabel={pair[0]}
            onPress={() => choose('left', index)}
            style={[styles.matchChip, compact && styles.matchChipCompact, chipStyle(index, selectedLeft === index, wrongPair?.[0] === index)]}>
            <AppText weight="bold" color={colors.ink} style={styles.matchText}>
              {pair[0]}
            </AppText>
          </Pressable>
        ))}
      </View>
      <View style={styles.matchColumn}>
        {rightOrder.map((index) => (
          <Pressable
            key={pairs[index][1]}
            accessibilityRole="button"
            accessibilityLabel={pairs[index][1]}
            onPress={() => choose('right', index)}
            style={[styles.matchChip, compact && styles.matchChipCompact, chipStyle(index, selectedRight === index, wrongPair?.[1] === index)]}>
            <AppText weight="bold" color={colors.ink} style={styles.matchText}>
              {pairs[index][1]}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function SpeakExercise({
  exercise,
  colors,
  onAnswer,
  compact = false,
}: {
  exercise: Exercise;
  colors: Palette;
  onAnswer: (ok: boolean, skipped?: boolean) => void;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<'speak' | 'type'>('speak');
  const [typed, setTyped] = useState('');
  const [practiced, setPracticed] = useState(false);
  const answered = useRef(false);
  const submit = (ok: boolean, skipped = false) => {
    if (answered.current) return;
    answered.current = true;
    onAnswer(ok, skipped);
  };

  return (
    <View>
      <SpeakerRow exercise={exercise} colors={colors} compact={compact} />
      {mode === 'speak' ? (
        <View style={styles.micWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mulai latihan bicara"
            onPress={() => {
              setPracticed(true);
              const example = exercise.say ?? exercise.phrase;
              if (example) speak(example);
            }}
            style={[
              styles.micButton,
              compact && styles.micButtonCompact,
              {
                backgroundColor: practiced ? colors.primary : colors.coral,
                shadowColor: practiced ? colors.primaryDark : colors.coralDark,
              },
            ]}>
            <Ionicons name={practiced ? 'checkmark' : 'mic-outline'} size={42} color="#fff" />
          </Pressable>
          <AppText weight="semiBold" color={colors.muted} style={styles.micStatus}>
            {practiced
              ? 'Sudah berlatih? Nilai sendiri dengan jujur, ya. Pengenalan suara otomatis belum aktif di Expo Go.'
              : 'Ketuk mikrofonnya, dengarkan contohnya, lalu ucapkan kalimatnya keras-keras.'}
          </AppText>
          <PrimaryButton
            title="Saya sudah mengucapkan"
            colors={colors}
            disabled={!practiced}
            onPress={() => submit(true)}
            style={[styles.checkButton, compact && styles.checkButtonCompact]}
          />
          <Pressable accessibilityRole="button" onPress={() => setMode('type')} style={styles.textButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Nggak bisa bicara sekarang? Ketik aja
            </AppText>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => submit(true, true)} style={styles.textButton}>
            <AppText weight="bold" color={colors.muted} style={styles.textButtonText}>
              Lewati dulu aja
            </AppText>
          </Pressable>
        </View>
      ) : (
        <View>
          <AppText weight="semiBold" color={colors.muted} style={styles.typeHint}>
            Ketik kalimat bahasa Inggrisnya. XP-nya tetap 20, sama seperti soal bicara.
          </AppText>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            placeholder="I would like…"
            placeholderTextColor={colors.muted}
            autoCapitalize="sentences"
            autoCorrect={false}
            multiline
            style={[
              styles.textInput,
              {
                backgroundColor: colors.surface,
                borderColor: colors.line,
                color: colors.ink,
              },
            ]}
          />
          <PrimaryButton
            title="Cek jawaban"
            colors={colors}
            disabled={typed.trim().length === 0}
            onPress={() => submit(normalize(typed) === normalize(exercise.phrase ?? ''))}
            style={[styles.checkButton, compact && styles.checkButtonCompact]}
          />
          <Pressable accessibilityRole="button" onPress={() => setMode('speak')} style={styles.textButton}>
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.textButtonText}>
              Balik ke latihan bicara
            </AppText>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  lessonRoot: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 190 },
  lessonTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { flex: 1, height: 14, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  streakMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  streakMiniText: { fontSize: 15 },
  questionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 24,
    marginBottom: 8,
  },
  questionKind: { flex: 1, fontSize: 13, lineHeight: 18 },
  questionTitle: { fontSize: 24, lineHeight: 31, marginBottom: 20 },
  speakerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
  speakerButton: {
    width: 74,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  slowButton: { width: 56, borderWidth: 2, shadowOpacity: 0, elevation: 0 },
  slowText: { fontSize: 10, marginTop: 1 },
  phrase: { fontSize: 21, lineHeight: 27, flexShrink: 1 },
  phraseSub: { marginTop: 4, fontSize: 14, lineHeight: 20 },
  listenHint: { fontSize: 15, lineHeight: 22 },
  answers: { gap: 12 },
  option: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionKey: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionKeyText: { fontSize: 13 },
  optionText: { flex: 1, fontSize: 16, lineHeight: 22 },
  checkButton: { marginTop: 24, alignSelf: 'stretch' },
  buildSub: { marginTop: -8, marginBottom: 18, fontSize: 15, lineHeight: 22 },
  buildZone: {
    minHeight: 92,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: 9,
  },
  buildPlaceholder: { fontSize: 14, lineHeight: 20 },
  wordBank: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 18 },
  wordChip: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  wordText: { fontSize: 15 },
  matchGrid: { flexDirection: 'row', gap: 12 },
  matchColumn: { flex: 1, gap: 12 },
  matchChip: {
    minHeight: 58,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  matchText: { fontSize: 15, textAlign: 'center' },
  micWrap: { alignItems: 'center', marginTop: 8 },
  micButton: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  micStatus: { marginTop: 16, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  textButton: { alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 12 },
  textButtonText: { fontSize: 14.5, textAlign: 'center' },
  typeHint: { fontSize: 14, lineHeight: 21, marginBottom: 14 },
  textInput: {
    minHeight: 92,
    borderWidth: 2,
    borderRadius: 20,
    padding: 16,
    fontSize: 17,
    lineHeight: 24,
    textAlignVertical: 'top',
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  feedback: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 3,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '64%',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 28,
  },
  feedbackScroll: { flexShrink: 1 },
  feedbackHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  feedbackIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  feedbackTitle: { flex: 1, fontSize: 19 },
  feedbackText: { marginTop: 12, marginBottom: 18, fontSize: 14.5, lineHeight: 22 },
  doneContent: { alignItems: 'center', paddingTop: 58, paddingBottom: 48 },
  confetti: { position: 'absolute', top: 0, left: 20, right: 20, height: 130 },
  confettiDot: { position: 'absolute', width: 10, height: 16, borderRadius: 3 },
  doneTitle: { marginTop: 24, fontSize: 28, textAlign: 'center' },
  doneText: { marginTop: 12, fontSize: 15, lineHeight: 23, textAlign: 'center' },
  doneStats: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 26 },
  doneStat: { flex: 1, borderRadius: 20, padding: 14, alignItems: 'center' },
  doneStatLabel: { fontSize: 11.5, textAlign: 'center' },
  doneStatInner: {
    marginTop: 8,
    width: '100%',
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 4,
  },
  doneStatValue: { fontSize: 16 },
  doneButton: { width: '100%', marginTop: 26 },
  // Versi ringkas buat tes penempatan satu layar: cukup rapat supaya
  // tombol konfirmasi tetap kelihatan, teks tetap gampang dibaca.
  speakerRowCompact: { marginBottom: 12 },
  speakerButtonCompact: { width: 62, height: 52, borderRadius: 17 },
  slowButtonCompact: { width: 50 },
  phraseCompact: { fontSize: 19, lineHeight: 24 },
  answersCompact: { gap: 8 },
  optionCompact: { minHeight: 52, paddingVertical: 10 },
  checkButtonCompact: { marginTop: 14 },
  buildSubCompact: { marginBottom: 10 },
  buildZoneCompact: { minHeight: 62, padding: 10 },
  wordBankCompact: { marginTop: 12, gap: 7 },
  wordChipCompact: { paddingHorizontal: 11, paddingVertical: 8 },
  matchChipCompact: { minHeight: 50, paddingVertical: 9 },
  micButtonCompact: { width: 88, height: 88, borderRadius: 44 },
});
