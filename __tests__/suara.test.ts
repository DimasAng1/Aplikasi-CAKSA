import * as Speech from 'expo-speech';
import type { Voice } from 'expo-speech';
import {
  ensureEnglishVoice,
  pickEnglishVoice,
  resetEnglishVoiceCache,
  speakEnglish,
} from '../src/voice';

function voice(
  identifier: string,
  language: string,
  quality: Voice['quality'] = 'Default' as Voice['quality'],
): Voice {
  return { identifier, name: identifier, quality, language };
}

const getVoices = Speech.getAvailableVoicesAsync as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  resetEnglishVoiceCache();
});

describe('pemilihan suara bahasa Inggris', () => {
  it('memilih en-US, bukan suara Bahasa Indonesia', () => {
    const choice = pickEnglishVoice([
      voice('id-id-voice', 'id-ID', 'Enhanced' as Voice['quality']),
      voice('en-gb-voice', 'en-GB', 'Enhanced' as Voice['quality']),
      voice('en-us-voice', 'en-US'),
    ]);
    expect(choice).toEqual({ identifier: 'en-us-voice', language: 'en-us' });
  });

  it('tanpa en-US memakai en-GB, lalu bahasa Inggris lain', () => {
    expect(
      pickEnglishVoice([
        voice('en-au-voice', 'en-AU', 'Enhanced' as Voice['quality']),
        voice('en-gb-voice', 'en_GB'),
      ]),
    ).toEqual({ identifier: 'en-gb-voice', language: 'en-gb' });
    expect(pickEnglishVoice([voice('en-au-voice', 'en-AU')])).toEqual({
      identifier: 'en-au-voice',
      language: 'en-au',
    });
  });

  it('di bahasa yang sama memilih kualitas Enhanced dan suara local', () => {
    const choice = pickEnglishVoice([
      voice('en-us-x-abc-network', 'en-US', 'Enhanced' as Voice['quality']),
      voice('en-us-x-abc-local', 'en-US', 'Enhanced' as Voice['quality']),
      voice('en-us-default', 'en-US'),
    ]);
    expect(choice?.identifier).toBe('en-us-x-abc-local');
  });

  it('tidak ada suara Inggris berarti kosong', () => {
    expect(
      pickEnglishVoice([
        voice('id-id-voice', 'id-ID', 'Enhanced' as Voice['quality']),
        voice('ms-my-voice', 'ms-MY'),
      ]),
    ).toBeNull();
    expect(pickEnglishVoice([])).toBeNull();
  });
});

describe('speakEnglish', () => {
  it('berbicara memakai identifier voice Inggris terpilih', async () => {
    await speakEnglish('Good morning');
    expect(Speech.speak).toHaveBeenCalledWith(
      'Good morning',
      expect.objectContaining({
        language: 'en-us',
        voice: 'en-us-voice',
        rate: 0.9,
        pitch: 1,
      }),
    );
  });

  it('tombol pelan jauh lebih pelan dari suara biasa', async () => {
    await speakEnglish('Good morning', { slow: true });
    expect(Speech.speak).toHaveBeenCalledWith(
      'Good morning',
      expect.objectContaining({ voice: 'en-us-voice', rate: 0.55 }),
    );
  });

  it('pilihan suara disimpan, daftar suara tidak dicari berulang-ulang', async () => {
    await speakEnglish('Hello');
    await speakEnglish('Thank you');
    expect(getVoices).toHaveBeenCalledTimes(1);
    expect(Speech.speak).toHaveBeenCalledTimes(2);
  });

  it('tanpa suara Inggris tetap berusaha berbunyi dengan en-US', async () => {
    getVoices.mockResolvedValueOnce([
      voice('id-id-voice', 'id-ID', 'Enhanced' as Voice['quality']),
    ]);
    await speakEnglish('Hello');
    expect(Speech.speak).toHaveBeenCalledWith(
      'Hello',
      expect.objectContaining({ language: 'en-US', voice: undefined }),
    );
    expect(await ensureEnglishVoice()).toBeNull();
  });

  it('daftar suara gagal dibaca tidak membuat aplikasi macet', async () => {
    getVoices.mockRejectedValueOnce(new Error('mesin suara sibuk'));
    await speakEnglish('Hello');
    expect(Speech.speak).toHaveBeenCalledWith(
      'Hello',
      expect.objectContaining({ language: 'en-US' }),
    );
  });
});
