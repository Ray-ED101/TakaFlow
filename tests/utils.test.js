import assert from 'node:assert/strict';
import test from 'node:test';

import {
  escapeHtml,
  formatMoney,
  parseFirebaseConfig,
  safeId,
  sanitizeAmount,
  sanitizeDate,
  sanitizeText,
  validateFirebaseConfig,
} from '../src/utils.js';

test('escapeHtml escapes markup and quotes', () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;&#x2F;script&gt;',
  );
  assert.equal(escapeHtml(null), '');
});

test('safeId removes characters unsafe for inline handlers', () => {
  assert.equal(safeId("tx_1');alert(1);//"), 'tx_1alert1');
  assert.equal(safeId('wallet-2'), 'wallet-2');
});

test('sanitizeText trims and limits imported text', () => {
  assert.equal(sanitizeText('  bus fare  ', 20), 'bus fare');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
  assert.equal(sanitizeText(undefined), '');
});

test('sanitizeDate accepts real dates and rejects impossible dates', () => {
  assert.equal(sanitizeDate('2026-02-28', 'fallback'), '2026-02-28');
  assert.equal(sanitizeDate('2026-02-30', 'fallback'), 'fallback');
  assert.equal(sanitizeDate('10/12/2026', 'fallback'), 'fallback');
});

test('sanitizeAmount only returns finite numbers', () => {
  assert.equal(sanitizeAmount('125.50'), 125.5);
  assert.equal(sanitizeAmount('not-a-number'), 0);
  assert.equal(sanitizeAmount(Number.POSITIVE_INFINITY), 0);
});

test('formatMoney formats taka amounts with up to two decimals', () => {
  assert.equal(formatMoney(1250), '৳1,250');
  assert.equal(formatMoney(1250.5), '৳1,250.5');
  assert.equal(formatMoney(-99.25), '-৳99.25');
  assert.equal(formatMoney('invalid'), '৳0');
});

const validConfig = {
  apiKey: 'test-api-key',
  authDomain: 'example.firebaseapp.com',
  projectId: 'example-project',
  storageBucket: 'example-project.firebasestorage.app',
  messagingSenderId: '1234567890',
  appId: '1:1234567890:web:abcdef',
};

test('validateFirebaseConfig accepts and trims a complete config', () => {
  const result = validateFirebaseConfig({ ...validConfig, projectId: ' example-project ' });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.config.projectId, 'example-project');
});

test('validateFirebaseConfig rejects missing and placeholder fields', () => {
  const result = validateFirebaseConfig({
    ...validConfig,
    apiKey: 'PASTE-YOUR-API-KEY-HERE',
    appId: '',
  });
  assert.equal(result.valid, false);
  assert.equal(result.config, null);
  assert.match(result.errors.join(' '), /placeholder for apiKey/);
  assert.match(result.errors.join(' '), /missing appId/);
});

test('parseFirebaseConfig parses JSON and rejects malformed input', () => {
  assert.deepEqual(parseFirebaseConfig(JSON.stringify(validConfig)), validConfig);
  assert.equal(parseFirebaseConfig('{not-json'), null);
  assert.equal(parseFirebaseConfig(null), null);
});
