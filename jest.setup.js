// Tiruan modul perangkat supaya pengujian tombol bisa jalan di komputer,
// tanpa HP. Yang diuji adalah alur ketuk dan perpindahan layarnya;
// suara, notifikasi, dan sentuhan nyata tetap perlu dibuktikan di HP.

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({
  PlusJakartaSans_400Regular: 'PlusJakartaSans_400Regular',
  PlusJakartaSans_500Medium: 'PlusJakartaSans_500Medium',
  PlusJakartaSans_600SemiBold: 'PlusJakartaSans_600SemiBold',
  PlusJakartaSans_700Bold: 'PlusJakartaSans_700Bold',
  PlusJakartaSans_800ExtraBold: 'PlusJakartaSans_800ExtraBold',
  useFonts: () => [true, null],
}));

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const Ionicons = ({ name }) => React.createElement(Text, null, name);
  Ionicons.glyphMap = new Proxy({}, { get: () => 0 });
  return { Ionicons };
});

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  // Tiruan daftar suara HP: ada suara Indonesia dan Inggris,
  // pembantu suara harus memilih yang Inggris.
  getAvailableVoicesAsync: jest.fn(async () => [
    { identifier: 'id-id-voice', name: 'id-id-voice', quality: 'Enhanced', language: 'id-ID' },
    { identifier: 'en-gb-voice', name: 'en-gb-voice', quality: 'Enhanced', language: 'en-GB' },
    { identifier: 'en-us-voice', name: 'en-us-voice', quality: 'Default', language: 'en-US' },
  ]),
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true, status: 'granted' })),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'caksa-reminder-test'),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));
