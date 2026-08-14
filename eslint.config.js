import js from '@eslint/js';
import globals from 'globals';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // Method stubs intentionally declare their full signature via JSDoc
      // before the body is implemented, so unused params are expected.
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['arrays/test/**/*.test.js'],
    rules: {
      // Sparse-array literals (e.g. `[1, , 3]`) are the most direct way to
      // exercise the hole-handling behaviour these tests assert against.
      'no-sparse-arrays': 'off',
    },
  },
  eslintConfigPrettier,
];
