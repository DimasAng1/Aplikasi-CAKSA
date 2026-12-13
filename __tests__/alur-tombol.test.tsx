import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanup, configure, fireEvent, render, screen, userEvent } from '@testing-library/react-native';

configure({ asyncUtilTimeout: 8000 });
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import React from 'react';
import { Alert } from 'react-native';
import App from '../App';
import { exercisesForDay, FLASHCARDS, initialProgress, PLACEMENT_QUESTIONS } from '../src/data';
import { localDateKey } from '../src/progress';
import { lightPalette } from '../src/theme';
import type { Exercise, ProgressState } from '../src/types';
import { ExerciseBody } from '../src/screens/LessonScreen';

const user = userEvent.setup();
let alertSpy: jest.SpyInstance;

function onboarded(overrides: Partial<ProgressState> = {}): ProgressState {
  return {
    ...initialProgress,
    onboardingComplete: true,
    goal: 'umum',
    studyTime: '19.00',
    selfLevel: 'baru-mulai',
    lastActiveDate: localDateKey(),
    reminderAsked: true,
    ...overrides,
  };
}

async function renderApp(progress?: ProgressState) {
  await AsyncStorage.clear();
  if (progress) {
    await AsyncStorage.setItem('caksa-progress-v2', JSON.stringify(progress));
  }
  await render(<App />);
}

function lastAlertButtons(): { text?: string; onPress?: () => void }[] {
  const call = alertSpy.mock.calls[alertSpy.mock.calls.length - 1];
  return (call?.[2] ?? []) as { text?: string; onPress?: () => void }[];
}

beforeEach(() => {
  jest.clearAllMocks();
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});

afterEach(async () => {
  await cleanup();
  alertSpy.mockRestore();
});

describe('onboarding dan tes penempatan', () => {
  it('semua pilihan, tombol kembali, jawab tes, lalu lewati di tengah', async () => {
    await renderApp();
    expect(await screen.findByText('Yuk, mulai')).toBeTruthy();

    // Halaman pertama satu layar tanpa scroll; penjelasan tombol tengah
    // pindah ke halaman berikutnya, tombol kembali membawanya pulang.
    await user.press(screen.getByText('Yuk, mulai'));
    expect(await screen.findByText('Tombol tengah itu perjalanan 30 harimu.')).toBeTruthy();
    await user.press(screen.getByLabelText('Kembali'));
    expect(await screen.findByText('Yuk, mulai')).toBeTruthy();
    await user.press(screen.getByText('Yuk, mulai'));
    await user.press(await screen.findByText('Lanjut'));

    expect(await screen.findByText('Belajar Inggris buat apa?')).toBeTruthy();
    await user.press(screen.getByLabelText(/Kerja dan karier/));
    await user.press(screen.getByText('Lanjut'));

    expect(await screen.findByText('Kapan enaknya belajar?')).toBeTruthy();
    await user.press(screen.getByLabelText(/^Pagi\./));
    // Tombol kembali membawa ke langkah tujuan, lalu maju ke langkah jam.
    await user.press(screen.getByLabelText('Kembali'));
    expect(await screen.findByText('Belajar Inggris buat apa?')).toBeTruthy();
    await user.press(screen.getByText('Lanjut'));
    await user.press(screen.getByText('Lanjut'));

    expect(await screen.findByText(/Bahasa Inggrismu sekarang/)).toBeTruthy();
    await user.press(screen.getByLabelText(/Sedikit-sedikit/));
    await user.press(screen.getByText('Coba tes singkat'));

    expect(await screen.findByText('Santai aja, ini bukan ujian')).toBeTruthy();
    const first = PLACEMENT_QUESTIONS[0].exercise;
    const correct = first.options![first.answerIndex!];
    // Tombol konfirmasi ada sebelum menjawab, dan sesudah menjawab
    // panel umpan balik menempel di bawah layar (bukan ditumpuk di
    // bawah soal sampai tombol lanjutnya terdorong keluar layar).
    expect(screen.getByText('Cek jawaban')).toBeTruthy();
    expect(screen.queryByTestId('placement-feedback')).toBeNull();
    await user.press(screen.getByLabelText(correct));
    await user.press(screen.getByText('Cek jawaban'));
    expect(await screen.findByText('Tepat banget!')).toBeTruthy();
    const sheet = screen.getByTestId('placement-feedback');
    const sheetStyle = Object.assign({}, ...[].concat(sheet.props.style));
    expect(sheetStyle.position).toBe('absolute');
    expect(sheetStyle.bottom).toBe(0);
    await user.press(screen.getByText('Soal berikutnya'));

    expect(await screen.findByText(/Soal 2 dari 10/)).toBeTruthy();
    await user.press(screen.getByText('Lewati tes, mulai Day 1 saja'));
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();
    expect(screen.getByLabelText(/Perjalanan 30 hari, sekarang Day 1/)).toBeTruthy();
  });

  it('langsung mulai Day 1 tanpa tes', async () => {
    await renderApp();
    await user.press(await screen.findByText('Yuk, mulai'));
    await user.press(await screen.findByText('Lanjut'));
    await user.press(await screen.findByText('Lanjut'));
    await user.press(await screen.findByText('Lanjut'));
    await user.press(await screen.findByText('Langsung mulai Day 1 saja'));
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();
  });
});

describe('navigasi bawah dan Beranda', () => {
  it('semua tab berpindah, termasuk tombol tengah Kalender Berkilau', async () => {
    await renderApp(onboarded());
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();

    await user.press(screen.getByLabelText('Kartu Kata'));
    expect(await screen.findByText('Kartu kata')).toBeTruthy();

    await user.press(screen.getByLabelText(/Perjalanan 30 hari/));
    expect(await screen.findByText('Perjalanan 30 hari')).toBeTruthy();

    await user.press(screen.getByLabelText('Progres'));
    expect(await screen.findByText('Progres kamu')).toBeTruthy();

    await user.press(screen.getByLabelText('Profil'));
    expect(await screen.findByText('Pengguna CAKSA')).toBeTruthy();

    await user.press(screen.getByLabelText('Beranda'));
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();
  });

  it('chip bendera dan streak memberi penjelasan, chip hari beku tidak ada di baris atas', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');

    await user.press(screen.getByLabelText('Bahasa Inggris aktif'));
    expect(alertSpy).toHaveBeenLastCalledWith('Bahasa belajar', expect.any(String));

    // Chip hari beku sudah dihapus dari baris atas Beranda.
    expect(screen.queryByLabelText(/Hari beku tersisa/)).toBeNull();
    expect(screen.queryByText(/beku$/)).toBeNull();

    // Info sisa hari beku tetap bisa dilihat dari rincian streak.
    await user.press(screen.getByLabelText('0 hari streak'));
    expect(alertSpy).toHaveBeenLastCalledWith('Streak kamu', expect.stringContaining('Rekor streak'));
    expect(alertSpy).toHaveBeenLastCalledWith(
      'Streak kamu',
      expect.stringContaining('Hari beku minggu ini: masih ada 1'),
    );
  });

  it('kartu perjalanan, kartu ulangan jatuh tempo, dan tombol Yuk misi berpindah layar', async () => {
    const today = localDateKey();
    await renderApp(
      onboarded({
        cardSchedule: {
          Coffee: {
            intervalDays: 1,
            dueDate: today,
            lastReviewedDate: today,
            lastRating: 'Bagus',
            reviews: 1,
          },
        },
      }),
    );
    await screen.findByText('Mulai Day 1');

    await user.press(screen.getByLabelText(/Mulai ulangan 1 kartu/));
    expect(await screen.findByText('Kartu kata')).toBeTruthy();

    await user.press(screen.getByLabelText('Beranda'));
    await user.press(await screen.findByLabelText('Buka perjalanan 30 hari'));
    expect(await screen.findByText('Perjalanan 30 hari')).toBeTruthy();

    await user.press(screen.getByLabelText('Beranda'));
    await user.press(await screen.findByText('Yuk'));
    expect(await screen.findByText('Kartu kata')).toBeTruthy();
  });
});

async function answerExercise(exercise: Exercise, correctly = true) {
  if (exercise.type === 'choice' || exercise.type === 'listen') {
    const index = correctly
      ? exercise.answerIndex!
      : exercise.options!.findIndex((_, i) => i !== exercise.answerIndex);
    await user.press(screen.getByLabelText(exercise.options![index]));
    await user.press(screen.getByText('Cek jawaban'));
    return;
  }
  if (exercise.type === 'build') {
    const tokens = correctly ? exercise.answerTokens! : [...exercise.answerTokens!].reverse();
    for (const token of tokens) {
      const candidates = screen.getAllByLabelText(`Pilih kata ${token}`);
      const target =
        candidates.find((item) => item.props.accessibilityState?.disabled !== true) ??
        candidates[0];
      await user.press(target);
    }
    await user.press(screen.getByText('Cek jawaban'));
    return;
  }
  if (exercise.type === 'match') {
    for (const [left, right] of exercise.pairs!) {
      await user.press(screen.getByLabelText(left));
      await user.press(screen.getByLabelText(right));
    }
    return;
  }
  // bicara
  await user.press(screen.getByLabelText('Mulai latihan bicara'));
  await user.press(screen.getByText('Saya sudah mengucapkan'));
}

describe('sesi pelajaran', () => {
  it(
    'Day 1 tuntas dari awal sampai akhir; soal salah muncul kembali di akhir sesi',
    async () => {
      await renderApp(onboarded());
      await user.press(await screen.findByText('Mulai Day 1'));

      const exercises = exercisesForDay(1);
      const queue = exercises.map((_, index) => index);
      let first = true;
      for (let pointer = 0; pointer < queue.length; pointer += 1) {
        const exercise = exercises[queue[pointer]];
        expect(await screen.findByText(exercise.title)).toBeTruthy();
        if (first) {
          first = false;
          await answerExercise(exercise, false);
          expect(await screen.findByText('Hampir! Belum pas')).toBeTruthy();
          queue.push(queue[pointer]);
        } else {
          await answerExercise(exercise, true);
          expect(
            await screen.findByText(/Yeay, benar!|Tepat banget!|Kerja bagus!|Mantap, lanjut!/),
          ).toBeTruthy();
        }
        const nextLabel =
          pointer + 1 >= queue.length ? 'Lihat hasil sesi' : 'Lanjut, yuk';
        await user.press(screen.getByText(nextLabel));
      }

      expect(await screen.findByText('Day 1 tuntas!')).toBeTruthy();
      await user.press(screen.getByText('Balik ke beranda'));
      expect(await screen.findByText(/Day 1 sudah tuntas/)).toBeTruthy();
    },
    60_000,
  );

  it('tombol keluar: batal tetap belajar, yakin keluar menyimpan progres', async () => {
    await renderApp(onboarded());
    await user.press(await screen.findByText('Mulai Day 1'));
    await screen.findByText(exercisesForDay(1)[0].title);

    await user.press(screen.getByLabelText('Keluar pelajaran'));
    expect(alertSpy).toHaveBeenLastCalledWith(
      'Mau keluar dulu?',
      expect.any(String),
      expect.any(Array),
    );
    lastAlertButtons().find((b) => b.text === 'Lanjut belajar aja')?.onPress?.();
    expect(screen.getByText(exercisesForDay(1)[0].title)).toBeTruthy();

    await user.press(screen.getByLabelText('Keluar pelajaran'));
    lastAlertButtons().find((b) => b.text === 'Iya, keluar dulu')?.onPress?.();
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();
  });
});

describe('jenis soal satu per satu', () => {
  const byType = (type: Exercise['type']) =>
    exercisesForDay(12).find((exercise) => exercise.type === type) ??
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]
      .flatMap((day) => exercisesForDay(day))
      .find((exercise) => exercise.type === type)!;

  it('pilihan ganda dan mendengar: speaker, pelan, pilih, cek', async () => {
    const onAnswer = jest.fn();
    const exercise = byType('listen');
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onAnswer} />);
    await user.press(screen.getByLabelText('Dengarkan'));
    await user.press(screen.getByLabelText('Dengarkan pelan'));
    expect(Speech.speak).toHaveBeenCalled();
    await user.press(screen.getByLabelText(exercise.options![exercise.answerIndex!]));
    await user.press(screen.getByText('Cek jawaban'));
    expect(await screen.findByText('Cek jawaban')).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(true);
  });

  it('urutan pilihan diacak, kunci jawaban tetap benar', async () => {
    // Di data soal jawaban benar hampir tidak pernah di posisi
    // terakhir, jadi urutan tampil harus diacak supaya posisi tidak
    // bisa ditebak. Math.random dibuat selalu 0 supaya hasil acakan
    // bisa diramal: [1, 2, 3, 0].
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const onAnswer = jest.fn();
      const exercise = byType('choice');
      await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onAnswer} />);
      const shown = screen
        .getAllByRole('button')
        .map((button) => button.props.accessibilityLabel as string)
        .filter((label) => exercise.options!.includes(label));
      expect(shown).toEqual([1, 2, 3, 0].map((index) => exercise.options![index]));
      await user.press(screen.getByLabelText(exercise.options![exercise.answerIndex!]));
      await user.press(screen.getByText('Cek jawaban'));
      await new Promise((resolve) => setTimeout(resolve, 600));
      expect(onAnswer).toHaveBeenCalledWith(true);
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('menyusun kalimat: pilih kata, hapus kata, cek hanya menjawab sekali', async () => {
    const onAnswer = jest.fn();
    const exercise = byType('build');
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onAnswer} />);
    const firstToken = exercise.answerTokens![0];
    await user.press(screen.getAllByLabelText(`Pilih kata ${firstToken}`)[0]);
    await user.press(screen.getByLabelText(`Hapus kata ${firstToken}`));
    for (const token of exercise.answerTokens!) {
      await user.press(screen.getAllByLabelText(`Pilih kata ${token}`)[0]);
    }
    await user.press(screen.getByText('Cek jawaban'));
    await user.press(screen.getByText('Cek jawaban'));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(true);
  });

  it('memasangkan kata: pasangan salah tercatat, pasangan benar menuntaskan', async () => {
    const onAnswer = jest.fn();
    const exercise = byType('match');
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onAnswer} />);
    const pairs = exercise.pairs!;
    // Pasangan yang sengaja keliru dulu.
    await user.press(screen.getByLabelText(pairs[0][0]));
    await user.press(screen.getByLabelText(pairs[1][1]));
    await new Promise((resolve) => setTimeout(resolve, 600));
    for (const [left, right] of pairs) {
      await user.press(screen.getByLabelText(left));
      await user.press(screen.getByLabelText(right));
    }
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(false);
  });

  it('bicara: ketik sebagai ganti, lalu cek jawaban', async () => {
    const exercise = byType('speak');
    const onAnswer = jest.fn();
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onAnswer} />);
    await user.press(screen.getByText(/Nggak bisa bicara sekarang/));
    await user.type(screen.getByPlaceholderText(/I would like/), exercise.phrase!);
    await user.press(screen.getByText('Balik ke latihan bicara'));
    await user.press(screen.getByText(/Nggak bisa bicara sekarang/));
    await user.press(screen.getByText('Cek jawaban'));
    expect(onAnswer).toHaveBeenCalledWith(true, false);
  });

  it('bicara: lewati memberi XP setara', async () => {
    const exercise = byType('speak');
    const onSkip = jest.fn();
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={onSkip} />);
    await user.press(screen.getByText('Lewati dulu aja'));
    expect(onSkip).toHaveBeenCalledWith(true, true);
  });
});

describe('Kartu Kata', () => {
  it('balik kartu, speaker tidak membalik, nilai kartu lanjut ke kartu berikutnya', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Kartu Kata'));
    expect(await screen.findByText('Kartu kata')).toBeTruthy();

    const firstWord = screen.getByLabelText(/Dengarkan kata/).props.accessibilityLabel.replace(
      'Dengarkan kata ',
      '',
    );
    // Sisi belakang yang tak terlihat tidak boleh menelan ketukan:
    // dulu lapisan itu menutupi tombol speaker, jadi kartu berbalik
    // dan suara tidak keluar di HP sungguhan.
    expect(screen.getByTestId('card-front').props.pointerEvents).toBe('auto');
    expect(screen.getByTestId('card-back').props.pointerEvents).toBe('none');

    await user.press(screen.getByLabelText(`Dengarkan kata ${firstWord}`));
    expect(Speech.speak).toHaveBeenCalledWith(
      firstWord,
      expect.objectContaining({ language: 'en-us', voice: 'en-us-voice' }),
    );
    expect(screen.queryByText(/Kamu ingat kata ini/)).toBeNull();

    await user.press(screen.getByLabelText('Balik kartu'));
    expect(await screen.findByText(/Kamu ingat kata ini/)).toBeTruthy();
    expect(screen.getByTestId('card-front').props.pointerEvents).toBe('none');
    expect(screen.getByTestId('card-back').props.pointerEvents).toBe('auto');
    await user.press(screen.getByLabelText(/Bagus, ulangan berikutnya/));

    const nextWord = await screen.findByLabelText(/Dengarkan kata/);
    expect(nextWord.props.accessibilityLabel).not.toBe(`Dengarkan kata ${firstWord}`);
  });

  it('semua kartu terjadwal menampilkan keadaan selesai', async () => {
    const today = localDateKey();
    const future = new Date(Date.now() + 3 * 24 * 3600 * 1000);
    const dueDate = localDateKey(future);
    const cardSchedule = Object.fromEntries(
      FLASHCARDS.map((card) => [
        card.word,
        {
          intervalDays: 3,
          dueDate,
          lastReviewedDate: today,
          lastRating: 'Bagus' as const,
          reviews: 1,
        },
      ]),
    );
    await renderApp(onboarded({ cardSchedule }));
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Kartu Kata'));
    expect(await screen.findByText('Ulangan hari ini beres!')).toBeTruthy();
  });
});

describe('Perjalanan dan panel Day', () => {
  it('Day terkunci, Day hari ini, dan tutup panel', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText(/Perjalanan 30 hari/));
    await screen.findByText('Perjalanan 30 hari');

    await user.press(screen.getByLabelText(/Day 30:/));
    expect((await screen.findAllByText(/Masih terkunci/)).length).toBeGreaterThan(0);
    await user.press(screen.getByLabelText('Tutup rincian'));

    await user.press(screen.getByLabelText(/Day 1:/));
    const startButtons = await screen.findAllByText('Mulai Day 1');
    await user.press(startButtons[startButtons.length - 1]);
    expect(await screen.findByText(exercisesForDay(1)[0].title)).toBeTruthy();
  });

  it('Day selesai dan Day dilewati tes bisa dimainkan sebagai ulangan', async () => {
    await renderApp(
      onboarded({
        currentDay: 6,
        startDay: 6,
        completedDays: 0,
        skippedDays: [1, 2, 3, 4, 5],
        placementScore: 5,
      }),
    );
    await screen.findByText('Mulai Day 6');
    await user.press(screen.getByLabelText(/Perjalanan 30 hari/));
    await user.press(await screen.findByLabelText(/Day 1:/));
    expect(await screen.findByText('Mainkan Day 1 sebagai ulangan')).toBeTruthy();
    await user.press(screen.getByText('Mainkan Day 1 sebagai ulangan'));
    expect(await screen.findByText(exercisesForDay(1)[0].title)).toBeTruthy();
  });
});

describe('Progres dan rincian XP', () => {
  it('box XP membuka rincian; Nanti saja menutup; tombol lanjut masuk sesi', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Progres'));
    await screen.findByText('Progres kamu');

    await user.press(screen.getByLabelText(/XP sesi terakhir/));
    expect(await screen.findByText('XP yang sudah terkumpul')).toBeTruthy();
    await user.press(screen.getByText('Nanti saja'));
    expect(await screen.findByText('Progres kamu')).toBeTruthy();

    await user.press(screen.getByLabelText(/XP sesi terakhir/));
    await user.press(await screen.findByText('Mulai Day 1'));
    expect(await screen.findByText(exercisesForDay(1)[0].title)).toBeTruthy();
  });
});

describe('Profil dan pengaturan', () => {
  it('sakelar mode gelap, suara, pengingat, chip jam, dan baris info', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Profil'));
    await screen.findByText('Pengguna CAKSA');

    const darkSwitch = screen.getByLabelText('Mode gelap');
    expect(darkSwitch.props.value).toBe(false);
    await fireEvent(darkSwitch, 'valueChange', true);
    expect(screen.getByLabelText('Mode gelap').props.value).toBe(true);

    const soundSwitch = screen.getByLabelText('Efek suara');
    await fireEvent(soundSwitch, 'valueChange', false);
    expect(screen.getByLabelText('Efek suara').props.value).toBe(false);

    const reminderSwitch = screen.getByLabelText('Pengingat harian');
    await fireEvent(reminderSwitch, 'valueChange', false);
    expect(screen.getByLabelText('Pengingat harian').props.value).toBe(false);
    await fireEvent(screen.getByLabelText('Pengingat harian'), 'valueChange', true);
    expect(screen.getByLabelText('Pengingat harian').props.value).toBe(true);

    await user.press(screen.getByLabelText('Pengingat jam 07.00'));
    expect(screen.getByLabelText('Pengingat jam 07.00').props.accessibilityState.selected).toBe(true);

    await user.press(screen.getByText('Lihat rencana Premium'));
    expect(alertSpy).toHaveBeenLastCalledWith('CAKSA Premium', expect.any(String));
    await user.press(screen.getByLabelText('Unduh buat offline'));
    expect(alertSpy).toHaveBeenLastCalledWith('Mode offline', expect.any(String));
    await user.press(screen.getByLabelText('Program 30 hari'));
    expect(alertSpy).toHaveBeenLastCalledWith('Program 30 hari', expect.any(String));
    await user.press(screen.getByLabelText('Ubah profil'));
    expect(alertSpy).toHaveBeenLastCalledWith('Profil', expect.any(String));
    await user.press(screen.getByLabelText('Privasi & data'));
    expect(alertSpy).toHaveBeenLastCalledWith('Privasi & data', expect.any(String));
  });

  it('atur ulang: batal tetap di Profil, yakin kembali ke sambutan', async () => {
    await renderApp(onboarded());
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Profil'));
    await screen.findByText('Pengguna CAKSA');

    await user.press(screen.getByText('Atur ulang progres dan sambutan'));
    lastAlertButtons().find((b) => b.text === 'Batal')?.onPress?.();
    expect(screen.getByText('Pengguna CAKSA')).toBeTruthy();

    await user.press(screen.getByText('Atur ulang progres dan sambutan'));
    lastAlertButtons().find((b) => b.text === 'Atur ulang')?.onPress?.();
    expect(await screen.findByText('Yuk, mulai')).toBeTruthy();
  });
});

describe('alur tambahan yang juga harus hidup', () => {
  it('tes penempatan tuntas semua benar membuka hasil dan pilihan Day 1', async () => {
    await renderApp();
    await user.press(await screen.findByText('Yuk, mulai'));
    await user.press(await screen.findByText('Lanjut'));
    // Tekan semua pilihan tujuan, jam, dan tingkat satu per satu.
    for (const label of [/Sekolah atau kuliah/, /Perjalanan\./, /Umum\./]) {
      await user.press(screen.getByLabelText(label));
    }
    await user.press(screen.getByText('Lanjut'));
    for (const label of [/^Siang\./, /^Malam\./]) {
      await user.press(screen.getByLabelText(label));
    }
    await user.press(screen.getByText('Lanjut'));
    for (const label of [/Sudah lumayan/, /Baru mulai/]) {
      await user.press(screen.getByLabelText(label));
    }
    await user.press(screen.getByText('Coba tes singkat'));

    for (let i = 0; i < PLACEMENT_QUESTIONS.length; i += 1) {
      const exercise = PLACEMENT_QUESTIONS[i].exercise;
      await screen.findByText(exercise.title);
      await answerExercise(exercise, true);
      expect(await screen.findByText('Tepat banget!')).toBeTruthy();
      await user.press(
        screen.getByText(
          i + 1 >= PLACEMENT_QUESTIONS.length ? 'Lihat titik mulai saya' : 'Soal berikutnya',
        ),
      );
    }
    expect(await screen.findByText('Titik mulai kamu Day 21')).toBeTruthy();
    await user.press(screen.getByText('Saya mau mulai Day 1 saja'));
    expect(await screen.findByText('Mulai Day 1')).toBeTruthy();
  }, 60_000);

  it('layar selesai sesi bisa lanjut ke Kartu Kata', async () => {
    await renderApp(
      onboarded({
        currentDay: 30,
        completedDays: 29,
        completedDayList: Array.from({ length: 29 }, (_, i) => i + 1),
        questionsDone: 9,
        sessionXp: 80,
        xpToday: 80,
        xpTotal: 2900 + 80,
        streak: 29,
        longestStreak: 29,
        lastCompletedDate: localDateKey(new Date(Date.now() - 24 * 3600 * 1000)),
      }),
    );
    await user.press(await screen.findByText(/Lanjut belajar/));
    const exercises = exercisesForDay(30);
    // Sisa satu soal bicara.
    await answerExercise(exercises[9], true);
    await user.press(await screen.findByText('Lihat hasil sesi'));
    expect(await screen.findByText('Day 30 tuntas!')).toBeTruthy();
    await user.press(screen.getByText('Ulang kartu kata'));
    expect(await screen.findByText('Kartu kata')).toBeTruthy();
  });

  it('hero Perjalanan saat sesi tuntas membuka panel Day besok; Beranda program selesai mengulang Day 30', async () => {
    await renderApp(
      onboarded({
        todayDone: true,
        questionsDone: 15,
        sessionXp: 100,
        xpToday: 100,
        xpTotal: 100,
        streak: 1,
        completedDays: 1,
        completedDayList: [1],
        lastCompletedDate: localDateKey(),
        sessionHistory: [{ day: 1, xp: 100, date: localDateKey() }],
      }),
    );
    await screen.findByText(/Day 1 sudah tuntas/);
    await user.press(screen.getByLabelText(/Perjalanan 30 hari/));
    await user.press(await screen.findByText(/Intip Day 2 buat besok/));
    expect(await screen.findByText('Mulai besok')).toBeTruthy();
    await user.press(screen.getByLabelText('Tutup rincian'));
    // Day yang sudah tuntas bisa diulang dari peta.
    await user.press(screen.getByLabelText(/Day 1:/));
    expect(await screen.findByText('Ulangi materi Day 1')).toBeTruthy();
  });

  it('rincian XP sesudah sesi tuntas ditutup tombol Paham', async () => {
    await renderApp(
      onboarded({
        todayDone: true,
        questionsDone: 15,
        sessionXp: 100,
        xpToday: 100,
        xpTotal: 100,
        streak: 1,
        completedDays: 1,
        completedDayList: [1],
        lastCompletedDate: localDateKey(),
        sessionHistory: [{ day: 1, xp: 100, date: localDateKey() }],
      }),
    );
    await screen.findByText(/Day 1 sudah tuntas/);
    await user.press(screen.getByLabelText('Progres'));
    await user.press(await screen.findByLabelText(/XP sesi terakhir/));
    await user.press(await screen.findByText('Paham, makasih!'));
    expect(await screen.findByText('Progres kamu')).toBeTruthy();
  });

  it('mengaktifkan pengingat dari Profil melewati penjelasan dan izin', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: false,
      status: 'denied',
    });
    await renderApp(onboarded({ reminder: false, reminderAsked: false }));
    await screen.findByText('Mulai Day 1');
    await user.press(screen.getByLabelText('Profil'));
    await screen.findByText('Pengguna CAKSA');
    await fireEvent(screen.getByLabelText('Pengingat harian'), 'valueChange', true);
    expect(alertSpy).toHaveBeenLastCalledWith(
      'Pengingat belajar harian',
      expect.any(String),
      expect.any(Array),
    );
    lastAlertButtons().find((b) => b.text === 'Aktifkan')?.onPress?.();
    await screen.findByText(/Nyala · tiap hari/);
    expect(screen.getByLabelText('Pengingat harian').props.value).toBe(true);
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
      status: 'granted',
    });
  });

  it('sakelar suara mati menghentikan suara otomatis, speaker manual tetap bunyi', async () => {
    const exercise = exercisesForDay(1).find((item) => item.type === 'listen')!;
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} soundEnabled={false} onAnswer={jest.fn()} />);
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(Speech.speak).not.toHaveBeenCalled();
    await user.press(screen.getByLabelText('Dengarkan'));
    expect(Speech.speak).toHaveBeenCalledTimes(1);
  });

  it('mikrofon soal bicara memutar contoh kalimatnya', async () => {
    const exercise = exercisesForDay(1).find((item) => item.type === 'speak')!;
    await render(<ExerciseBody exercise={exercise} colors={lightPalette} onAnswer={jest.fn()} />);
    await user.press(screen.getByLabelText('Mulai latihan bicara'));
    expect(Speech.speak).toHaveBeenCalledWith(
      exercise.say ?? exercise.phrase,
      expect.anything(),
    );
    await user.press(screen.getByText('Saya sudah mengucapkan'));
  });
});
