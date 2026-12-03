import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTetRentalLead } from '../api/_tet-rental-lead.js';
import { tetRentalCampaign } from '../src/data/tetRentalCampaign.ts';
import { validateTetDates, vietnamDateTime, vietnamToday } from '../src/data/tetRentalDates.mjs';

const dates = { pickup: '2027-02-05', pickupTime: '20:30', returnDate: '2027-02-06', returnTime: '09:00' };
const today = new Date('2026-12-03T14:00:00Z');
const key = 'test-tet-rental-2027';
const lead = {
  name: 'Khách kiểm thử', phone: '+84 900 000 000',
  tet_rental: {
    ...dates, kind: 'quote', slug: 'vinfast-vf5-2024', mode: 'self',
    area: 'times-city', passengers: 4, flex: 'exact', destination: 'Ninh Bình',
    utm: { utm_campaign: 'tet2027', unexpected: 'ignored' },
  },
};

test('uses the 20-day campaign calendar and validates local time independently of the host', () => {
  assert.equal(tetRentalCampaign.days.length, 20);
  assert.deepEqual(tetRentalCampaign.days.slice(9, 11), [['2027-02-05', '29 Chạp'], ['2027-02-06', 'Mùng 1']]);
  assert.equal(vietnamToday(new Date('2027-02-05T17:01:00Z')), '2027-02-06');
  assert.equal(vietnamDateTime(dates.pickup, dates.pickupTime).toISOString(), '2027-02-05T13:30:00.000Z');
  assert.equal(validateTetDates(dates, today), '');
  assert.equal(validateTetDates({ ...dates, pickup: '2027-01-20', returnDate: '2027-02-20' }, today), '');
  assert.match(validateTetDates({ ...dates, pickup: '2027-02-29' }, today), /Chọn đủ/);
  assert.match(validateTetDates({ ...dates, returnDate: dates.pickup, returnTime: '20:30' }, today), /trả sau/);
  assert.match(validateTetDates(dates, new Date('2027-02-05T13:31:00Z')), /tương lai/);
});

test('records quote leads and flexible waitlist leads without a price or confirmed booking', () => {
  const result = buildTetRentalLead(lead, key, today);
  assert.equal(result.insert.form_type, 'tet_rental_quote');
  assert.equal(result.insert.phone, '0900000000');
  assert.equal(result.insert.status, 'new');
  assert.equal(result.insert.attribution.source, 'tet_rental_2027');
  assert.equal(result.insert.attribution.landing_page, '/thue-xe-tu-lai-tet-ha-noi');
  assert.equal(result.insert.building, 'Times City');
  assert.match(result.insert.note, /Tự nhận tại Times City/);
  assert.deepEqual(result.insert.attribution.utm, { utm_campaign: 'tet2027' });
  assert.equal(result.insert.total_amount, undefined);
  assert.equal(result.requestRef, buildTetRentalLead(lead, key, today).requestRef);
  const find = buildTetRentalLead({ ...lead, tet_rental: {
    ...lead.tet_rental, kind: 'waitlist', passengers: 8, flex: 'two', slug: '', budget: '10 triệu',
    mode: 'delivery', area: 'delivery',
  } }, key, today);
  assert.notEqual(find.requestRef, result.requestRef);
  assert.equal(find.insert.form_type, 'tet_rental_waitlist');
  assert.equal(find.insert.quantity, '8+ người');
  assert.match(find.insert.note, /±2 ngày.*\nNgân sách: 10 triệu/s);
});

test('accepts incomplete trip details for a private quote while validating collection options', () => {
  const send = (overrides) => buildTetRentalLead({ ...lead, tet_rental: { ...lead.tet_rental, ...overrides } }, key, today);
  const undecided = send({ slug: '', passengers: 8, mode: 'delivery', area: 'delivery', preference: 'Xe 7 chỗ' });
  assert.equal(undecided.error, undefined);
  assert.equal(undecided.insert.car_slug, null);
  assert.equal(undecided.insert.car_model, 'Xe 7 chỗ');
  assert.equal(undecided.insert.building, 'Giao tận nơi');
  assert.equal(send({ mode: 'airport', area: 'noi-bai' }).insert.building, 'Sân bay Nội Bài');
  assert.ok(send({ passengers: 8 }).error);
  assert.ok(send({ mode: 'self', area: 'unknown' }).error);
  assert.ok(send({ mode: 'delivery', area: 'manor' }).error);
  assert.equal(send({ mode: 'airport', area: 'noi-bai', pickupAddress: 'T2', flight: '15:20', returnAddress: 'Cầu Giấy' }).error, undefined);
  assert.ok(buildTetRentalLead(lead, '', today).error);
});

test('lead API rechecks the model across individual vehicles and persists a valid quote only once', async (t) => {
  const env = {
    VITE_SUPABASE_URL: 'http://127.0.0.1:1',
    SUPABASE_SERVICE_ROLE_KEY: 'local-tet-test',
    VERCEL_ENV: 'production',
  };
  const priorEnv = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => {
    for (const [name, prior] of Object.entries(priorEnv)) {
      if (prior === undefined) delete process.env[name];
      else process.env[name] = prior;
    }
  });
  t.mock.timers.enable({ apis: ['Date'], now: today });
  const company = 'd76b4049-6fcd-488b-80f4-5bb676b8761d';
  const leadId = '2aef2ccc-51f9-4f3a-8a49-5ae631377a46';
  const ids = ['c7c70b0a-82c3-420c-a50e-2d193ccb4731', 'ae5e62f7-5ecb-4b55-830f-8867bd567dd7'];
  const inserts = [];
  const idempotency = new Map();
  let modelReads = 0;
  let blockBoth = false;
  let failAvailability = false;
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async (input, options = {}) => {
    const url = new URL(input);
    assert.equal(url.origin, env.VITE_SUPABASE_URL);
    const body = options.body && JSON.parse(options.body);
    switch (url.pathname.split('/').at(-1)) {
      case 'companies': return Response.json({ id: company });
      case 'api_idempotency_keys': {
        const key = url.searchParams.get('idempotency_key')?.replace(/^eq\./, '');
        const id = url.searchParams.get('id')?.replace(/^eq\./, '');
        if (options.method === 'POST') {
          const row = { ...body, id: body.idempotency_key };
          idempotency.set(row.id, row);
          return Response.json({ id: row.id });
        }
        if (options.method === 'PATCH') {
          idempotency.set(id, { ...idempotency.get(id), ...body });
          return new Response(null, { status: 204 });
        }
        if (options.method === 'DELETE') {
          idempotency.delete(id);
          return new Response(null, { status: 204 });
        }
        return Response.json(idempotency.get(key) || null);
      }
      case 'vehicles':
        modelReads += 1;
        if (failAvailability) return Response.json({ message: 'Schedule check failed' }, { status: 503 });
        return Response.json(ids.map((id) => ({
          id, company_id: company, display_name: 'VinFast VF5', seo_slug: lead.tet_rental.slug,
          vehicle_models: { seats: 5 },
        })));
      case 'vehicle_schedule_events': return Response.json((blockBoth ? ids : [ids[0]]).map((id) => ({
        vehicle_id: id, event_type: 'rental', starts_at: '2027-02-05T12:00:00Z', ends_at: '2027-02-06T04:00:00Z',
      })));
      case 'booking_vehicles':
      case 'vehicle_reservations':
      case 'push_subscriptions': return Response.json([]);
      case 'website_leads':
        assert.equal(options.method, 'POST');
        inserts.push(...body);
        return Response.json({ id: leadId });
      default: throw new Error(`Unexpected test request ${url.pathname}`);
    }
  });
  const { default: receive } = await import('../api/leads.js');
  async function send(body, idempotencyKey) {
    const response = {
      status(code) { this.statusCode = code; return this; },
      json(payload) { this.payload = payload; return this; },
      setHeader() {},
    };
    await receive({ body, method: 'POST', headers: { 'idempotency-key': idempotencyKey }, socket: { remoteAddress: '127.0.0.1' } }, response);
    return response;
  }
  const first = await send(lead, key);
  assert.equal(first.statusCode, 200);
  assert.match(first.payload.request_id, /^TET-/);
  assert.equal(inserts[0].car_model, 'VinFast VF5');
  assert.equal(inserts[0].vehicle_id, undefined);
  assert.equal((await send(lead, key)).payload.duplicate, true);
  assert.equal(modelReads, 1);
  blockBoth = true;
  const rechecked = await send(lead, 'another-quote-tet-key');
  assert.equal(rechecked.statusCode, 409);
  assert.equal(rechecked.payload.code, 'tet_model_unavailable');
  assert.equal(inserts.length, 1);

  const waitlist = { ...lead, tet_rental: { ...lead.tet_rental, kind: 'waitlist', flex: 'one' } };
  assert.equal((await send(waitlist, 'waitlist-tet-rental-key')).statusCode, 200);
  assert.equal(modelReads, 2);
  assert.equal(inserts[1].form_type, 'tet_rental_waitlist');

  const noVehicle = { ...lead, tet_rental: { ...lead.tet_rental, slug: '', area: 'delivery', mode: 'delivery' } };
  const direct = await send(noVehicle, 'quote-without-vehicle-key');
  assert.equal(direct.statusCode, 200);
  assert.equal(modelReads, 2);
  assert.equal(inserts[2].form_type, 'tet_rental_quote');
  assert.equal(inserts[2].car_slug, null);
  assert.equal(inserts[2].total_amount, undefined);

  failAvailability = true;
  const manualCheck = await send(lead, 'quote-with-manual-calendar-check');
  assert.equal(manualCheck.statusCode, 200);
  assert.equal(inserts[3].form_type, 'tet_rental_quote');
  assert.equal(inserts[3].status, 'new');
  assert.match(inserts[3].note, /Lịch xe: Chờ nhân viên kiểm tra/);
});
