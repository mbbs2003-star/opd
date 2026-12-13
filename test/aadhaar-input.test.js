const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const aadhaarUtil = require('../utils/aadhaarUtil');

test('Aadhaar input with visual spaces is normalized to 12 digits', () => {
  assert.equal(aadhaarUtil.normalize('1234 5678 9012'), '123456789012');
  assert.equal(aadhaarUtil.isValid('1234 5678 9012'), true);
});

test('registration and edit validators normalize Aadhaar before checking its length', () => {
  const routes = fs.readFileSync(path.join(__dirname, '..', 'routes', 'patientRoutes.js'), 'utf8');
  const aadhaarValidators = routes.split('\n').filter(line => line.includes("body('aadhaar')"));
  assert.equal(aadhaarValidators.length, 2);
  for (const validator of aadhaarValidators) {
    assert.match(validator, /customSanitizer\(value => String\(value\)\.replace\(\/\\s\+\/g, ''\)\)/);
    assert.match(validator, /matches\(\/\^\\d\{12\}\$\/\)/);
  }
});
