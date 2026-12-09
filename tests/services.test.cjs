const test = require('node:test');
const assert = require('node:assert/strict');
const { places, warehouses, shelters, vehicles, allRequests, supplies } = require('../lib/seed.ts');
const { fallbackDecision, validDecision } = require('../agents/policy.ts');
const { publish, subscribe, recentMessages } = require('../lib/bus/bus.ts');
const { appendAudit, readAudit, verifyAudit } = require('../lib/audit/chain.ts');

test('Telangana demo seed has the requested deterministic fleet and supply shape', () => {
  assert.equal(places.length, 30);
  assert.equal(warehouses.length, 6);
  assert.equal(shelters.length, 10);
  assert.equal(vehicles.length, 15);
  assert.equal(allRequests.length, 40);
  assert.equal(supplies.length, 12);
});

test('agent decisions enforce the expected contract and deterministic fallback', () => {
  const decision = fallbackDecision('Guardian', 'veto', 'Unsafe road trust score.', true);
  assert.equal(validDecision(decision), true);
  assert.equal(decision.requiresApproval, true);
  assert.equal(validDecision({ agent: 'Guardian', confidence: 1.2 }), false);
});

test('agents can exchange messages through the shared bus subscription', () => {
  let received;
  const unsubscribe = subscribe((message) => { received = message; });
  const published = publish({ from: 'Sentinel', type: 'hazard', payload: { district: 'Khammam' } });
  unsubscribe();
  assert.equal(received.id, published.id);
  assert.equal(recentMessages().at(-1).payload.district, 'Khammam');
});

test('audit entries are chained and verify after append', () => {
  const first = appendAudit('test event one', 'test');
  const second = appendAudit('test event two', 'test');
  assert.equal(second.previousHash, first.hash);
  assert.equal(verifyAudit(), true);
  assert.ok(readAudit().length >= 2);
});
