import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { BOOKING_PICKUP_LOCATIONS } from '../src/data/bookingPickupLocations.ts';
import { familyForm } from '../server/blog/family-form.js';

test('the public Blog handler loads as plain JavaScript without a TypeScript loader', () => {
  const handler = new URL('../api/posts.js', import.meta.url).href;
  const flag = '--no-experimental-strip-types';
  execFileSync(process.execPath, [
    ...(process.allowedNodeEnvironmentFlags.has('--experimental-strip-types') ? [flag] : []),
    '--input-type=module', '-e', 'import handler from ' + JSON.stringify(handler) + '; if (typeof handler !== "function") process.exit(1);',
  ], { stdio: 'pipe' });
});

test('the Blog handover form uses exactly the same self-pickup points as booking', () => {
  const html = familyForm('nhan-xe-tu-lai-tai-khach-san-ha-noi');
  const options = html.match(/<select name="point">([\s\S]*?)<\/select>/)[1];
  const points = [...options.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)];
  assert.deepEqual(points.map(([, id, label]) => [id, label]), BOOKING_PICKUP_LOCATIONS.map(
    ({ id, name }) => [id, id === 'ocean-park' ? name + ' · Gia Lâm' : name],
  ));
});
