import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliveryStatus } from '../src/status.js';

const scan = (type, at, depot = 'Northgate') => ({ type, depot, at: new Date(at) });

// Shortly after the scans below, so none of them is stalled.
const NOW = new Date('2026-12-04T09:00:00Z');

test('no scans is unknown', () => {
  assert.equal(deliveryStatus([]).status, 'unknown');
});

test('latest scan decides the status', () => {
  const result = deliveryStatus([
    scan('collected', '2026-12-01T09:00:00Z'),
    scan('arrived', '2026-12-01T18:00:00Z', 'Eastfield'),
  ], NOW);
  assert.equal(result.status, 'at_depot');
  assert.equal(result.depot, 'Eastfield');
});

test('delivered stays delivered even if a stray scan follows', () => {
  const result = deliveryStatus([
    scan('delivered', '2026-12-02T10:00:00Z'),
    scan('arrived', '2026-12-02T12:00:00Z'),
  ], NOW);
  assert.equal(result.status, 'delivered');
});

test('counts failed attempts', () => {
  const result = deliveryStatus([
    scan('delivery_failed', '2026-12-02T10:00:00Z'),
    scan('delivery_failed', '2026-12-03T10:00:00Z'),
  ], NOW);
  assert.equal(result.status, 'awaiting_redelivery');
  assert.equal(result.attempts, 2);
});

test('no scan for 5 days (120 hours) is stalled', () => {
  const result = deliveryStatus(
    [scan('arrived', '2026-12-01T09:00:00Z', 'Millbrook hub')],
    new Date('2026-12-06T09:00:00Z'),
  );
  assert.equal(result.status, 'stalled');
});

test('a stalled parcel keeps the depot and time of its last scan', () => {
  const result = deliveryStatus(
    [
      scan('collected', '2026-11-30T09:00:00Z', 'Northgate'),
      scan('arrived', '2026-12-01T09:00:00Z', 'Millbrook hub'),
    ],
    new Date('2026-12-08T09:00:00Z'),
  );
  assert.equal(result.status, 'stalled');
  assert.equal(result.depot, 'Millbrook hub');
  assert.deepEqual(result.since, new Date('2026-12-01T09:00:00Z'));
});

test('just under 5 days keeps its normal status', () => {
  const result = deliveryStatus(
    [scan('arrived', '2026-12-01T09:00:00Z', 'Millbrook hub')],
    new Date('2026-12-06T08:59:59Z'),
  );
  assert.equal(result.status, 'at_depot');
});

test('delivered and returned parcels are never stalled', () => {
  const longAfter = new Date('2027-01-31T00:00:00Z');
  assert.equal(deliveryStatus([scan('delivered', '2026-12-01T09:00:00Z')], longAfter).status, 'delivered');
  assert.equal(deliveryStatus([scan('returned', '2026-12-01T09:00:00Z')], longAfter).status, 'returned');
});
