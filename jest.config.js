/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  // Alur Day 1 menekan belasan soal sungguhan, jadi butuh waktu lebih.
  testTimeout: 60000,
};
