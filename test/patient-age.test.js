const test = require('node:test');
const assert = require('node:assert/strict');
const { formatPatientAge } = require('../utils/age');

test('formats complete patient age in years, months and days', () => {
  assert.equal(formatPatientAge('2000-01-15', '2026-12-13'), '26 years, 10 months, 28 days');
  assert.equal(formatPatientAge('2024-11-13', '2026-12-13'), '2 years, 1 month, 0 days');
  assert.equal(formatPatientAge('2026-12-12', '2026-12-13'), '0 years, 0 months, 1 day');
});

test('uses the prescription date when calculating age', () => {
  assert.equal(formatPatientAge('2000-01-15', '2024-01-14'), '23 years, 11 months, 30 days');
});

test('returns null for invalid or future dates', () => {
  assert.equal(formatPatientAge('2024-02-30', '2026-12-13'), null);
  assert.equal(formatPatientAge('2027-01-01', '2026-12-13'), null);
  assert.equal(formatPatientAge(null, '2026-12-13'), null);
});
