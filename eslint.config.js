import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const browserOnly = [
  'window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'indexedDB',
  'location', 'history', 'fetch', 'Blob', 'File', 'FileReader', 'URL', 'HTMLElement',
  'speechSynthesis', 'crypto', 'setTimeout', 'setInterval', 'requestAnimationFrame',
].map((name) => ({ name, message: 'Domäne und Inhalte bleiben frei von Browser-/DOM-APIs (siehe docs/ARCHITECTURE.md).' }));

export default defineConfig(
  { ignores: ['dist', 'dist-preview', 'node_modules', 'coverage', 'playwright-report', 'test-results', 'public'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: 'Inhalte und Importe werden nie als HTML gerendert.' },
        { selector: "AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]", message: 'Kein innerHTML: Texte sind Daten.' },
      ],
    },
  },
  {
    // Reine Lernlogik und Inhaltsdaten: keine DOM-/React-/IndexedDB-Abhängigkeit, keine versteckte Systemzeit.
    files: ['src/domain/**/*.ts', 'src/content/**/*.ts'],
    ignores: ['**/*.test.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-globals': ['error', ...browserOnly],
      'no-restricted-imports': ['error', { patterns: [
        { group: ['react', 'react-dom', 'react/*', 'react-dom/*', 'idb', '**/platform/**', '**/features/**', '**/app/**', '**/ui/**'], message: 'Die Domäne importiert weder UI noch Plattform.' },
      ] }],
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: 'Zeit wird als Parameter übergeben (testbar).' },
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'Zeit wird als Parameter übergeben (testbar).' },
        { selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']", message: 'Keine versteckte Zufälligkeit in der Domäne.' },
      ],
    },
  },
  {
    files: ['**/*.test.ts', 'tests/**/*.ts', 'scripts/**/*.{js,mjs,ts}', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
);
