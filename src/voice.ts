import * as Speech from 'expo-speech';
import type { Voice } from 'expo-speech';

/**
 * Pembantu suara bersama buat semua pelafalan bahasa Inggris.
 *
 * Masalah yang diperbaiki: dulu suara hanya diminta dengan
 * language 'en-US' tanpa memilih voice. Di HP yang mesin suaranya
 * berbahasa Indonesia, teks Inggris akhirnya dibaca memakai suara
 * Bahasa Indonesia, jadi aksen dan pengucapannya meleset.
 *
 * Sekarang daftar suara yang benar-benar terpasang di HP dibaca,
 * suara bahasa Inggris terbaik dipilih (en-US, lalu en-GB, lalu
 * en-* lain), dan identifier-nya dipakai pada setiap ucapan.
 */

export interface EnglishVoiceChoice {
  identifier: string;
  language: string;
}

function normalizeLanguage(language: string): string {
  return language.toLowerCase().replace(/_/g, '-');
}

/** Skor kecil = lebih dipilih. Bukan bahasa Inggris = tidak dipilih. */
function voiceScore(voice: Voice): number | null {
  const language = normalizeLanguage(voice.language ?? '');
  if (language !== 'en' && !language.startsWith('en-')) return null;

  let score = language === 'en-us' ? 0 : language === 'en-gb' ? 100 : 200;
  // Suara Enhanced terdengar lebih jernih daripada Default.
  if (voice.quality !== 'Enhanced') score += 10;
  // Di Android, suara network butuh internet; suara local selalu siap.
  const name = `${voice.identifier} ${voice.name}`.toLowerCase();
  if (name.includes('network')) score += 5;
  if (name.includes('local')) score -= 1;
  return score;
}

export function pickEnglishVoice(voices: Voice[]): EnglishVoiceChoice | null {
  let best: { voice: Voice; score: number } | null = null;
  for (const voice of voices) {
    const score = voiceScore(voice);
    if (score === null) continue;
    if (!best || score < best.score) best = { voice, score };
  }
  if (!best) return null;
  return {
    identifier: best.voice.identifier,
    language: normalizeLanguage(best.voice.language),
  };
}

let cachedChoice: EnglishVoiceChoice | null = null;
let cachedAt = 0;
let pendingLookup: Promise<EnglishVoiceChoice | null> | null = null;

/**
 * Cari suara bahasa Inggris di HP. Hasil yang ketemu disimpan
 * selama aplikasi hidup; hasil kosong boleh dicari ulang sesudah
 * semenit (atau langsung bila force), siapa tahu pengguna baru
 * memasang data suaranya lewat pengaturan HP.
 */
export async function ensureEnglishVoice(
  force = false,
): Promise<EnglishVoiceChoice | null> {
  if (cachedChoice) return cachedChoice;
  if (!force && cachedAt > 0 && Date.now() - cachedAt < 60_000) return null;
  if (pendingLookup) return pendingLookup;

  pendingLookup = (async () => {
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      cachedChoice = pickEnglishVoice(voices);
    } catch {
      cachedChoice = null;
    }
    cachedAt = Date.now();
    pendingLookup = null;
    return cachedChoice;
  })();
  return pendingLookup;
}

// Ketukan cepat berurutan: hanya ucapan terakhir yang boleh bunyi.
let speakToken = 0;

/**
 * Ucapkan teks bahasa Inggris memakai suara Inggris terbaik di HP.
 * Bila suara Inggris belum terpasang, tetap berusaha berbunyi
 * dengan language en-US memakai suara yang ada.
 */
export async function speakEnglish(
  text: string,
  options: { slow?: boolean } = {},
): Promise<void> {
  const token = ++speakToken;
  Speech.stop();
  const choice = await ensureEnglishVoice();
  if (token !== speakToken) return;
  Speech.speak(text, {
    language: choice?.language ?? 'en-US',
    voice: choice?.identifier,
    // Sedikit lebih pelan dari bawaan biar jelas buat pelajar;
    // tombol pelan jauh lebih pelan dari itu.
    rate: options.slow ? 0.55 : 0.9,
    pitch: 1,
  });
}

/** Khusus pengujian: kosongkan ingatan pilihan suara. */
export function resetEnglishVoiceCache(): void {
  cachedChoice = null;
  cachedAt = 0;
  pendingLookup = null;
  speakToken = 0;
}
