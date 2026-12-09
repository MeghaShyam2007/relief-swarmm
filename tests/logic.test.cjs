const test = require('node:test');
const assert = require('node:assert/strict');
const { equityScore, roadTrust, chooseSafeRoute, allocate } = require('../lib/logic.ts');
test('equity score prioritizes urgency, vulnerability, and wait time', () => {
  assert.ok(equityScore({ place: 'A', demand: 20, urgency: 4, vulnerability: 4, waitedHours: 12 }) > equityScore({ place: 'B', demand: 20, urgency: 2, vulnerability: 2, waitedHours: 0 }));
});
test('road trust falls near hazards and rises with driver confirmations', () => {
  assert.ok(roadTrust(80, 90, 2, 0) < roadTrust(5, 0, 0, 3));
});
test('safe routing can prefer a trusted route over the fastest route', () => {
  assert.equal(chooseSafeRoute([{ name: 'fast', minutes: 40, trust: 25 }, { name: 'safe', minutes: 65, trust: 95 }]).name, 'safe');
});
test('allocation stays within available stock and favors equitable need', () => {
  const got = allocate(10, [{ place: 'low', demand: 10, urgency: 1, vulnerability: 1, waitedHours: 0 }, { place: 'urgent', demand: 10, urgency: 4, vulnerability: 4, waitedHours: 8 }]);
  assert.equal(got[0].place, 'urgent'); assert.equal(got.reduce((sum, x) => sum + x.amount, 0), 10);
});
