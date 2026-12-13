const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const migration = fs.readFileSync(path.join(root, 'database/migrations/1018_import_chhayabithi_medipoint_rate_list.sql'), 'utf8');
const service = fs.readFileSync(path.join(root, 'services/labService.js'), 'utf8');
const newOrder = fs.readFileSync(path.join(root, 'views/lab/new-order.ejs'), 'utf8');
const resultForm = fs.readFileSync(path.join(root, 'views/lab/result-form.ejs'), 'utf8');
const resultView = fs.readFileSync(path.join(root, 'views/lab/result.ejs'), 'utf8');
const printReport = fs.readFileSync(path.join(root, 'views/print/lab-report.ejs'), 'utf8');

test('Medipoint migration imports all 297 source rows with stable row-number codes', () => {
  const firstImport = migration.slice(migration.indexOf('FROM (\n'), migration.indexOf(') x\nJOIN laboratories'));
  const matches = [...firstImport.matchAll(/SELECT (\d+) AS row_no,'((?:''|[^'])*)' AS test_name,([\d.]+) AS amount/g)];
  assert.equal(matches.length, 297);
  assert.deepEqual(matches.map(m => Number(m[1])), Array.from({ length: 297 }, (_, i) => i + 1));
  assert.equal(new Set(matches.map(m => m[1])).size, 297);
  assert.ok(matches.some(m => m[2] === '20-Minute Whole Blood Clotting Test (20WBCT)' && Number(m[3]) === 150));
  assert.ok(matches.some(m => m[2] === 'Zinc' && Number(m[3]) === 1500));
});

test('source rates are preserved and low/zero entries are flagged, not rewritten', () => {
  assert.match(migration, /CASE WHEN x\.amount<=5 THEN 1 ELSE 0 END/);
  assert.match(migration, /source_amount DECIMAL\(10,2\) NOT NULL/);
  assert.match(migration, /source_row_number INT UNSIGNED NOT NULL/);
  assert.match(migration, /Imported \/ Unclassified/);
});

test('all imported tests are exposed to the existing catalogue and order workflow', () => {
  assert.match(service, /LEFT JOIN lab_test_rate_imports ri ON ri\.test_id=t\.id/);
  assert.match(newOrder, /Rate requires confirmation/);
  assert.match(newOrder, /name="testIds"/);
});

test('tests without configured parameters can still be resulted and reported', () => {
  assert.match(resultForm, /!test\.parameters\.length/);
  assert.match(resultForm, /Overall result \/ summary/);
  assert.match(resultView, /!parameters\.length/);
  assert.match(printReport, /!parameters\.length/);
});
