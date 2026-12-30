import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSummary } from '../src/format.js';

test('a stalled parcel is shown as "Stalled" with its last depot and scan time', () => {
  const line = formatSummary({
    parcel: 'PT-10442',
    status: 'stalled',
    depot: 'Millbrook hub',
    since: new Date('2026-12-14T17:40:00Z'),
    attempts: 0,
  });
  assert.equal(line, 'PT-10442  Stalled (Millbrook hub) since 2026-12-14 17:40');
});
