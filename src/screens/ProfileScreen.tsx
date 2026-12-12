import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { reminderPermissionGranted, requestReminderPermission } from '../reminders';
import { dayPlan } from '../data';
import type { Palette } from '../theme';
import type { ProgressState, StudyTime } from '../types';
import { AppText, Card, FlagUK, PrimaryButton, SectionTitle } from '../components/ui';
import { ensureEnglishVoice } from '../voice';

export function ProfileScreen({
  progress,
  colors,
  updateProgress,
  resetProgress,
}: {
  progress: ProgressState;
  colors: Palette;
  updateProgress: (patch: Partial<ProgressState>) => void;
  resetProgress: () => void;
}) {
  const info = (title: string, message: string) => Alert.alert(title, message);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [englishVoiceMissing, setEnglishVoiceMissing] = useState(false);

  // Cek suara bahasa Inggris di HP tiap Profil dibuka, siapa tahu
  // pengguna baru memasang data suaranya lewat pengaturan HP.
  useEffect(() => {
    let active = true;
    ensureEnglishVoice(true)
      .then((choice) => {
        if (active) setEnglishVoiceMissing(choice === null);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    reminderPermissionGranted()
      .then((granted) => {
        if (active) setPermissionGranted(granted);
      })
      .catch(() => {
        if (active) setPermissionGranted(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enableReminder = () => {
    Alert.alert(
      'Pengingat belajar harian',
      `CAKSA akan mengingatkanmu 1 kali sehari sekitar jam ${progress.studyTime ?? '19.00'}, menyebut Day berikutnya. Bisa dimatikan kapan saja dari sini.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Aktifkan',
          onPress: () => {
            requestReminderPermission()
              .catch(() => false)
              .then((granted) => {
                setPermissionGranted(granted);
                updateProgress({ reminderAsked: true, reminder: granted });
                if (!granted) {
                  Alert.alert(
                    'Izin belum diberikan',
                    'Pengingat belum bisa dijadwalkan. Kalau mau, izinkan notifikasi CAKSA lewat pengaturan HP, lalu kembali ke sini.',
                    [
                      { text: 'Nanti saja', style: 'cancel' },
                      { text: 'Buka pengaturan', onPress: () => Linking.openSettings().catch(() => undefined) },
                    ],
                  );
                }
              });
          },
        },
      ],
    );
  };

  const toggleReminder = (value: boolean) => {
    if (!value) {
      updateProgress({ reminder: false });
      return;
    }
    if (permissionGranted) {
      updateProgress({ reminder: true });
      return;
    }
    enableReminder();
  };

  const reminderSub = !progress.reminder
    ? 'Mati · nyalakan biar tidak lupa sesi harianmu'
    : permissionGranted === false
      ? 'Izin notifikasi belum diberikan · ketuk sakelar buat mengaktifkan'
      : `Nyala · tiap hari sekitar jam ${progress.studyTime ?? '19.00'}, 1 kali sehari`;
  const goalLabel =
    progress.goal === 'sekolah'
      ? 'Sekolah atau kuliah'
      : progress.goal === 'kerja'
        ? 'Kerja dan karier'
        : progress.goal === 'perjalanan'
          ? 'Perjalanan'
          : 'Umum';

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.profileHead}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <AppText weight="extraBold" color="#fff" style={styles.avatarText}>
            C
          </AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText weight="extraBold" color={colors.ink} style={styles.name}>
            Pengguna CAKSA
          </AppText>
          <AppText weight="semiBold" color={colors.muted} style={styles.joined}>
            {progress.programComplete
              ? 'Program 30 hari sudah tuntas'
              : `Sedang di Day ${progress.currentDay} · tahap ${dayPlan(progress.currentDay).stage}`}
          </AppText>
          <View style={[styles.levelChip, { backgroundColor: colors.primarySoft }]}>
            <FlagUK width={18} />
            <AppText weight="extraBold" color={colors.primaryDark} style={styles.levelText}>
              Inggris · {progress.completedDays} sesi tuntas
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.premium}>
        <View style={styles.premiumTitleRow}>
          <Ionicons name="ribbon-outline" size={24} color="#fff" />
          <AppText weight="extraBold" color="#fff" style={styles.premiumTitle}>
            CAKSA Premium
          </AppText>
        </View>
        <AppText weight="semiBold" color="rgba(255,255,255,0.92)" style={styles.premiumText}>
          Fitur tambahan menyusul setelah pengguna cukup banyak, termasuk teman belajar AI. Jalur belajar utama tetap terbuka buat semua.
        </AppText>
        <PrimaryButton
          title="Lihat rencana Premium"
          colors={colors}
          variant="light"
          onPress={() =>
            info('CAKSA Premium', 'Premium belum dijual pada tahap ini. Fitur AI direncanakan hadir setelah pengguna cukup banyak.')
          }
          style={styles.premiumButton}
        />
      </View>

      <SectionTitle title="Pengaturan" colors={colors} />
      <Card colors={colors} style={styles.settingsCard}>
        <SettingRow
          colors={colors}
          icon="notifications-outline"
          title="Pengingat harian"
          sub={reminderSub}
          right={
            <Switch
              value={progress.reminder && permissionGranted !== false}
              onValueChange={toggleReminder}
              trackColor={{ false: colors.line, true: colors.primary }}
              thumbColor="#fff"
              accessibilityLabel="Pengingat harian"
            />
          }
        />
        <View style={[styles.timeRow, { borderBottomColor: colors.line }]}>
          <View style={{ flex: 1 }}>
            <AppText weight="extraBold" color={colors.ink} style={styles.rowTitle}>
              Jam pengingat
            </AppText>
            <AppText weight="semiBold" color={colors.muted} style={styles.rowSub}>
              Pilih jam yang paling pas buat rutinitasmu
            </AppText>
          </View>
          <View style={styles.timeChips}>
            {(['07.00', '12.00', '19.00'] as StudyTime[]).map((time) => {
              const selected = (progress.studyTime ?? '19.00') === time;
              return (
                <Pressable
                  key={time}
                  accessibilityRole="button"
                  accessibilityLabel={`Pengingat jam ${time}`}
                  accessibilityState={{ selected }}
                  onPress={() => updateProgress({ studyTime: time })}
                  style={[
                    styles.timeChip,
                    {
                      backgroundColor: selected ? colors.primary : colors.surface2,
                      borderColor: selected ? colors.primary : colors.line,
                    },
                  ]}>
                  <AppText
                    weight="extraBold"
                    color={selected ? '#fff' : colors.muted}
                    style={styles.timeChipText}>
                    {time}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <SettingRow
          colors={colors}
          icon="moon-outline"
          title="Mode gelap"
          sub="Lebih adem di mata pas malam"
          right={
            <Switch
              value={progress.darkMode}
              onValueChange={(value) => updateProgress({ darkMode: value })}
              trackColor={{ false: colors.line, true: colors.primary }}
              thumbColor="#fff"
              accessibilityLabel="Mode gelap"
            />
          }
        />
        <SettingRow
          colors={colors}
          icon="volume-high-outline"
          title="Efek suara"
          sub="Suara contoh otomatis saat soal dibuka dan dijawab benar; tombol speaker tetap selalu bisa"
          right={
            <Switch
              value={progress.sound}
              onValueChange={(value) => updateProgress({ sound: value })}
              trackColor={{ false: colors.line, true: colors.primary }}
              thumbColor="#fff"
              accessibilityLabel="Efek suara"
            />
          }
        />
        {englishVoiceMissing ? (
          <SettingRow
            colors={colors}
            icon="language-outline"
            title="Suara bahasa Inggris belum terpasang"
            right={<View />}
            sub="Biar pelafalannya pas, buka Pengaturan HP → Bahasa & masukan → Keluaran teks-ke-ucapan, lalu pasang data suara bahasa Inggris (English). Nama menunya bisa sedikit berbeda tiap merek HP. Selama belum terpasang, CAKSA tetap berusaha berbunyi dengan suara yang ada."
          />
        ) : null}
        <SettingRow
          colors={colors}
          icon="download-outline"
          title="Unduh buat offline"
          sub="Materi tersimpan di HP · tetap bisa belajar tanpa internet"
          onPress={() => info('Mode offline', 'Soal Day 1–30 dan progresmu tersimpan lokal di HP. Paket audio offline khusus menyusul.')}
        />
        <SettingRow
          colors={colors}
          icon="locate-outline"
          title="Program 30 hari"
          sub={`Tujuan ${goalLabel} · 1 sesi per hari · 100 XP`}
          onPress={() =>
            info('Program 30 hari', 'Targetnya tetap 100 XP per sesi. Soal mudah memberi poin kecil, soal sulit dan bicara memberi poin besar.')
          }
          last
        />
      </Card>

      <SectionTitle title="Akun" colors={colors} />
      <Card colors={colors} style={styles.settingsCard}>
        <SettingRow
          colors={colors}
          icon="person-outline"
          title="Ubah profil"
          sub="Nama, foto, dan bahasa yang kamu pelajari"
          onPress={() => info('Profil', 'Akun dan ubah profil menyusul di milestone berikutnya.')}
        />
        <SettingRow
          colors={colors}
          icon="lock-closed-outline"
          title="Privasi & data"
          sub="Atur datamu, termasuk hapus akun"
          onPress={() => info('Privasi & data', 'Pengaturan privasi dan hapus akun disiapkan sebelum rilis ke toko aplikasi.')}
          last
        />
      </Card>

      <PrimaryButton
        title="Atur ulang progres dan sambutan"
        colors={colors}
        variant="ghost"
        onPress={() =>
          Alert.alert(
            'Atur ulang progres?',
            'Semua progres belajar, XP, streak, riwayat sesi, dan kartu kata dihapus. Kamu kembali ke layar sambutan dan bisa memilih titik mulai dari awal. Pilihan mode gelap, suara, dan pengingat tetap dipertahankan.',
            [
              { text: 'Batal', style: 'cancel' },
              { text: 'Atur ulang', style: 'destructive', onPress: resetProgress },
            ],
          )
        }
        style={styles.resetButton}
      />
      <AppText weight="semiBold" color={colors.muted} style={styles.version}>
        CAKSA — Cakap Kuasai Bahasa · versi 0.1, masih prototipe ya
      </AppText>
    </ScrollView>
  );
}

function SettingRow({
  colors,
  icon,
  title,
  sub,
  right,
  onPress,
  last,
}: {
  colors: Palette;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
  right?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const content = (
    <View style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.line }]}>
      <View style={[styles.rowIcon, { backgroundColor: colors.surface2 }]}>
        <Ionicons name={icon} size={22} color={colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="extraBold" color={colors.ink} style={styles.rowTitle}>
          {title}
        </AppText>
        <AppText weight="semiBold" color={colors.muted} style={styles.rowSub}>
          {sub}
        </AppText>
      </View>
      {right ?? <Ionicons name="chevron-forward" size={21} color={colors.muted} />}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 118 },
  profileHead: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30 },
  name: { fontSize: 23 },
  joined: { marginTop: 3, fontSize: 13.5 },
  levelChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 10,
  },
  levelText: { fontSize: 12 },
  premium: {
    marginTop: 24,
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#6d4bd8',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  premiumTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  premiumTitle: { fontSize: 19 },
  premiumText: { marginTop: 9, fontSize: 14, lineHeight: 21 },
  premiumButton: { marginTop: 16 },
  settingsCard: { paddingTop: 4, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 14 },
  rowIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15 },
  rowSub: { marginTop: 2, fontSize: 12.5, lineHeight: 17 },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  timeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeChip: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 12,
  },
  timeChipText: { fontSize: 12.5 },
  resetButton: { marginTop: 24 },
  version: { marginTop: 20, textAlign: 'center', fontSize: 12.5, lineHeight: 18 },
});
