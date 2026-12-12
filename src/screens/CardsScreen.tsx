import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FLASHCARDS } from '../data';
import {
  currentTimeMillis,
  dueFlashcards,
  localDateKey,
  masteredWordCount,
  newFlashcardCount,
  nextCardDueDate,
  nextCardInterval,
  orderedFlashcards,
  rateFlashcard,
} from '../progress';
import type { Palette } from '../theme';
import type { CardRating, ProgressState } from '../types';
import { AppText, Mascot } from '../components/ui';

const ratings: { label: CardRating; bg: string; fg: string }[] = [
  { label: 'Ulang', bg: '#e85a3c', fg: '#ffffff' },
  { label: 'Sulit', bg: '#d97706', fg: '#ffffff' },
  { label: 'Bagus', bg: '#0a7d5f', fg: '#ffffff' },
  { label: 'Mudah', bg: '#0b84a0', fg: '#ffffff' },
];

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatDateKey(dateKey: string | null): string {
  if (!dateKey) return 'belum terjadwal';
  const [year, month, day] = dateKey.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function CardsScreen({
  progress,
  colors,
  updateProgress,
}: {
  progress: ProgressState;
  colors: Palette;
  updateProgress: (patch: Partial<ProgressState>) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [flipValue] = useState(() => new Animated.Value(0));
  const cardStartedAt = useRef<number | null>(null);
  const ratingLock = useRef(0);
  const todayKey = localDateKey();
  const total = FLASHCARDS.length;
  const due = dueFlashcards(progress, todayKey);
  const freshCount = newFlashcardCount(progress, todayKey);
  const actionableCount = due.length + freshCount;
  const queue = orderedFlashcards(progress, todayKey);
  const card = queue[0];
  const schedule = progress.cardSchedule?.[card.word];
  const mastered = masteredWordCount(progress);

  useEffect(() => {
    if (cardStartedAt.current === null) cardStartedAt.current = currentTimeMillis();
  }, []);

  useEffect(() => {
    Animated.timing(flipValue, {
      toValue: flipped ? 1 : 0,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [flipValue, flipped]);

  const frontRotate = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  if (actionableCount === 0) {
    const nextDue = nextCardDueDate(progress, todayKey);
    return (
      <ScrollView contentContainerStyle={[styles.content, styles.doneContent]} showsVerticalScrollIndicator={false}>
        <Mascot size={120} />
        <AppText weight="extraBold" color={colors.ink} style={styles.doneTitle}>
          Ulangan hari ini beres!
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.doneText}>
          Semua kartu sudah terjadwal. Jadwal ulanganmu mengikuti jeda 1, 3, 7, 14, lalu 30 hari
          sesuai penilaianmu, dan ulangan berikutnya jatuh tempo pada {formatDateKey(nextDue)}.
          Sejauh ini {mastered} kata sudah kamu kuasai dari {total} kartu. Sekarang istirahat dulu, ya.
        </AppText>
      </ScrollView>
    );
  }

  const rate = (label: CardRating) => {
    // Ketukan ganda tidak boleh menilai kartu berikutnya tanpa sengaja.
    const now = currentTimeMillis();
    if (now - ratingLock.current < 500) return;
    ratingLock.current = now;
    const studySeconds = Math.min(
      300,
      Math.floor((currentTimeMillis() - (cardStartedAt.current ?? currentTimeMillis())) / 1000),
    );
    const next = rateFlashcard(progress, card.word, label, todayKey, studySeconds);
    updateProgress({
      cardsDone: next.cardsDone,
      cardRatings: next.cardRatings,
      cardSchedule: next.cardSchedule,
      studySecondsByDate: next.studySecondsByDate,
      achievements: next.achievements,
      longestStreak: next.longestStreak,
    });
    cardStartedAt.current = currentTimeMillis();
    setFlipped(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.title}>
          Kartu kata
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
          Kata dan frasa kunci dari Day 1–30. Kartu jatuh tempo tampil paling dulu, sesudah itu
          kartu baru. Ketuk kartunya buat lihat artinya.
        </AppText>
      </View>

      <View style={styles.metaRow}>
        <AppText weight="bold" color={colors.muted} style={styles.meta}>
          {due.length} jatuh tempo · {freshCount} kartu baru
        </AppText>
        <AppText weight="bold" color={colors.muted} style={styles.meta}>
          {mastered} kata dikuasai
        </AppText>
      </View>
      <View style={[styles.bar, { backgroundColor: colors.surface2 }]}>
        <View
          style={[
            styles.barFill,
            { width: `${((total - actionableCount) / total) * 100}%`, backgroundColor: colors.primary },
          ]}
        />
      </View>

      {/* Kedua sisi kartu bertumpuk; sisi yang sedang tidak tampil harus
          pointerEvents="none", kalau tidak lapisan belakang yang tak
          terlihat menelan ketukan tombol speaker di sisi depan dan
          kartunya malah berbalik tanpa suara. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Balik kartu"
        onPress={() => setFlipped((value) => !value)}
        style={styles.flipWrap}>
        <Animated.View
          testID="card-front"
          pointerEvents={flipped ? 'none' : 'auto'}
          style={[
            styles.face,
            styles.front,
            {
              zIndex: flipped ? 0 : 1,
              transform: [{ perspective: 1000 }, { rotateY: frontRotate }],
            },
          ]}>
          <AppText weight="extraBold" color="rgba(255,255,255,0.82)" style={styles.tag}>
            {schedule ? 'Jatuh tempo hari ini' : 'Kartu baru'} · Bahasa Inggris
          </AppText>
          <AppText weight="extraBold" color="#fff" style={styles.word} numberOfLines={2} adjustsFontSizeToFit>
            {card.word}
          </AppText>
          <AppText weight="semiBold" color="rgba(255,255,255,0.82)" style={styles.phonetic}>
            {card.phonetic}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Dengarkan kata ${card.word}`}
            onPress={(event) => {
              event.stopPropagation();
              Speech.stop();
              Speech.speak(card.word, { language: 'en-US', rate: 0.9 });
            }}
            style={styles.speaker}>
            <Ionicons name="volume-high" size={30} color="#fff" />
          </Pressable>
          <View style={styles.hint}>
            <Ionicons name="repeat-outline" size={17} color="rgba(255,255,255,0.88)" />
            <AppText weight="bold" color="rgba(255,255,255,0.88)" style={styles.hintText}>
              Ketuk buat membalik
            </AppText>
          </View>
        </Animated.View>

        <Animated.View
          testID="card-back"
          pointerEvents={flipped ? 'auto' : 'none'}
          style={[
            styles.face,
            styles.back,
            {
              backgroundColor: colors.surface,
              borderColor: colors.line,
              zIndex: flipped ? 1 : 0,
              transform: [{ perspective: 1000 }, { rotateY: backRotate }],
            },
          ]}>
          <AppText weight="extraBold" color={colors.muted} style={styles.tag}>
            Artinya
          </AppText>
          <AppText weight="extraBold" color={colors.ink} style={styles.meaning} numberOfLines={2} adjustsFontSizeToFit>
            {card.meaning}
          </AppText>
          <View style={[styles.exampleBox, { backgroundColor: colors.surface2 }]}>
            <AppText weight="bold" color={colors.ink} style={styles.example}>
              {card.example}
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.exampleId}>
              {card.exampleId}
            </AppText>
          </View>
          <View style={styles.hint}>
            <Ionicons name="repeat-outline" size={17} color={colors.muted} />
            <AppText weight="bold" color={colors.muted} style={styles.hintText}>
              Ketuk untuk kembali ke depan
            </AppText>
          </View>
        </Animated.View>
      </Pressable>

      {flipped ? (
        <>
          <View style={styles.ratingRow}>
            {ratings.map((rating) => {
              const interval = nextCardInterval(schedule?.intervalDays, rating.label);
              return (
                <Pressable
                  key={rating.label}
                  accessibilityRole="button"
                  accessibilityLabel={`${rating.label}, ulangan berikutnya ${interval} hari`}
                  onPress={() => rate(rating.label)}
                  style={({ pressed }) => [
                    styles.rating,
                    { backgroundColor: rating.bg, transform: [{ translateY: pressed ? 2 : 0 }] },
                  ]}>
                  <AppText weight="extraBold" color={rating.fg} style={styles.ratingLabel}>
                    {rating.label}
                  </AppText>
                  <AppText weight="bold" color={rating.fg} style={styles.ratingSub}>
                    {interval} hari
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <AppText weight="semiBold" color={colors.muted} style={styles.question}>
            Kamu ingat kata ini seberapa kuat?
          </AppText>
        </>
      ) : (
        <AppText weight="semiBold" color={colors.muted} style={styles.question}>
          Coba ingat-ingat dulu artinya, baru balik kartunya, ya.
        </AppText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 118 },
  doneContent: { alignItems: 'center', paddingTop: 72 },
  greet: { marginTop: 14, marginBottom: 16 },
  title: { fontSize: 25, letterSpacing: -0.3 },
  sub: { marginTop: 4, fontSize: 14.5, lineHeight: 21 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, marginBottom: 10 },
  meta: { fontSize: 13 },
  bar: { height: 12, borderRadius: 99, overflow: 'hidden', marginBottom: 20 },
  barFill: { height: '100%', borderRadius: 99 },
  flipWrap: { height: 368 },
  face: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 30,
    padding: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  front: { backgroundColor: '#0d9272' },
  back: { borderWidth: 2 },
  tag: { fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center' },
  word: { marginTop: 18, fontSize: 42, lineHeight: 48, textAlign: 'center' },
  phonetic: { marginTop: 8, fontSize: 16, textAlign: 'center' },
  speaker: {
    width: 74,
    height: 64,
    borderRadius: 20,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 28 },
  hintText: { fontSize: 13 },
  meaning: { marginTop: 18, fontSize: 30, lineHeight: 36, textAlign: 'center' },
  exampleBox: { width: '100%', borderRadius: 20, padding: 18, marginTop: 26, alignItems: 'center' },
  example: { fontSize: 17, lineHeight: 24, textAlign: 'center' },
  exampleId: { marginTop: 5, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', gap: 8, marginTop: 20 },
  rating: {
    flex: 1,
    minHeight: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  ratingLabel: { fontSize: 14, textAlign: 'center' },
  ratingSub: { marginTop: 3, fontSize: 11 },
  question: { marginTop: 16, textAlign: 'center', fontSize: 13.5, lineHeight: 20 },
  doneTitle: { marginTop: 22, fontSize: 24, textAlign: 'center' },
  doneText: { marginTop: 10, fontSize: 14.5, lineHeight: 22, textAlign: 'center' },
  doneButton: { width: '100%', marginTop: 26 },
});
