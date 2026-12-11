import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FLASHCARDS } from '../data';
import type { Palette } from '../theme';
import type { ProgressState } from '../types';
import { AppText, Mascot, PrimaryButton } from '../components/ui';

const ratings = [
  { label: 'Ulang', sub: '< 1 mnt', bg: '#ffe9e2', fg: '#c2410c' },
  { label: 'Sulit', sub: '10 mnt', bg: '#fff3d6', fg: '#92600a' },
  { label: 'Bagus', sub: '1 hari', bg: '#e0f4fa', fg: '#0b84a0' },
  { label: 'Mudah', sub: '4 hari', bg: '#d3f2e4', fg: '#0a7d5f' },
];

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
  const total = FLASHCARDS.length;
  const card = FLASHCARDS[Math.min(progress.cardIndex, total - 1)];

  useEffect(() => {
    Animated.timing(flipValue, {
      toValue: flipped ? 1 : 0,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [flipValue, flipped]);

  const frontRotate = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  if (progress.cardIndex >= total) {
    return (
      <ScrollView contentContainerStyle={[styles.content, styles.doneContent]} showsVerticalScrollIndicator={false}>
        <Mascot size={120} />
        <AppText weight="extraBold" color={colors.ink} style={styles.doneTitle}>
          Yeay, semua kartu beres!
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.doneText}>
          Semua kartu sudah kamu lewati satu putaran. Penilaianmu tersimpan, jadi nanti kartu bisa
          diatur urutannya mengikuti yang paling perlu diulang. Sekarang istirahat dulu, ya.
        </AppText>
        <PrimaryButton
          title="Ulang dari awal"
          colors={colors}
          onPress={() => {
            setFlipped(false);
            updateProgress({ cardIndex: 0, cardsDone: 0, cardRatings: {} });
          }}
          style={styles.doneButton}
        />
      </ScrollView>
    );
  }

  const rate = (label: string) => {
    updateProgress({
      cardIndex: progress.cardIndex + 1,
      cardsDone: progress.cardsDone + 1,
      cardRatings: { ...progress.cardRatings, [card.word]: label },
    });
    setFlipped(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.greet}>
        <AppText weight="extraBold" color={colors.ink} style={styles.title}>
          Kartu kata
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.sub}>
          Kata dan frasa kunci dari Day 1–30. Ketuk kartunya buat lihat artinya.
        </AppText>
      </View>

      <View style={styles.metaRow}>
        <AppText weight="bold" color={colors.muted} style={styles.meta}>
          Kartu {progress.cardIndex + 1} dari {total}
        </AppText>
        <AppText weight="bold" color={colors.muted} style={styles.meta}>
          {progress.cardsDone} kartu sudah diulang
        </AppText>
      </View>
      <View style={[styles.bar, { backgroundColor: colors.surface2 }]}>
        <View
          style={[
            styles.barFill,
            { width: `${(progress.cardIndex / total) * 100}%`, backgroundColor: colors.primary },
          ]}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Balik kartu"
        onPress={() => setFlipped((value) => !value)}
        style={styles.flipWrap}>
        <Animated.View
          style={[
            styles.face,
            styles.front,
            { transform: [{ perspective: 1000 }, { rotateY: frontRotate }] },
          ]}>
          <AppText weight="extraBold" color="rgba(255,255,255,0.82)" style={styles.tag}>
            Bahasa Inggris
          </AppText>
          <AppText weight="extraBold" color="#fff" style={styles.word}>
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
          style={[
            styles.face,
            styles.back,
            {
              backgroundColor: colors.surface,
              borderColor: colors.line,
              transform: [{ perspective: 1000 }, { rotateY: backRotate }],
            },
          ]}>
          <AppText weight="extraBold" color={colors.muted} style={styles.tag}>
            Artinya
          </AppText>
          <AppText weight="extraBold" color={colors.ink} style={styles.meaning}>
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
            {ratings.map((rating) => (
              <Pressable
                key={rating.label}
                accessibilityRole="button"
                accessibilityLabel={`${rating.label}, tampil ${rating.sub}`}
                onPress={() => rate(rating.label)}
                style={({ pressed }) => [
                  styles.rating,
                  { backgroundColor: rating.bg, transform: [{ translateY: pressed ? 2 : 0 }] },
                ]}>
                <AppText weight="extraBold" color={rating.fg} style={styles.ratingLabel}>
                  {rating.label}
                </AppText>
                <AppText weight="bold" color={rating.fg} style={styles.ratingSub}>
                  {rating.sub}
                </AppText>
              </Pressable>
            ))}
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
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 10 },
  meta: { fontSize: 13 },
  bar: { height: 12, borderRadius: 99, overflow: 'hidden', marginBottom: 20 },
  barFill: { height: '100%', borderRadius: 99 },
  flipWrap: { height: 390 },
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
  tag: { fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  word: { marginTop: 18, fontSize: 44, lineHeight: 50, textAlign: 'center' },
  phonetic: { marginTop: 8, fontSize: 16 },
  speaker: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 28 },
  hintText: { fontSize: 13 },
  meaning: { marginTop: 18, fontSize: 34, lineHeight: 40, textAlign: 'center' },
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
  ratingLabel: { fontSize: 14 },
  ratingSub: { marginTop: 3, fontSize: 11 },
  question: { marginTop: 16, textAlign: 'center', fontSize: 13.5, lineHeight: 20 },
  doneTitle: { marginTop: 22, fontSize: 24, textAlign: 'center' },
  doneText: { marginTop: 10, fontSize: 14.5, lineHeight: 22, textAlign: 'center' },
  doneButton: { width: '100%', marginTop: 26 },
});
