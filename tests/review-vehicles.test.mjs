import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewPageSlugs, reviewSlug } from '../api/_review-vehicles.js';

const fadil = {
  id: 'a', seo_slug: 'vinfast-fadil-2021', display_name: 'Vinfast Fadil 2021',
  vehicle_models: { make: 'Vinfast', model: 'Fadil', variant: 'Base' },
};
const vf3 = {
  id: 'b', seo_slug: 'vinfast-vf3-2024', seo_slug_aliases: ['old-vf3'],
  vehicle_models: { make: 'Vinfast', model: 'VF 3' },
};
const fleet = [fadil, vf3];
const assigned = vehicle_id => ({ vehicle_id, assignment_status: 'assigned' });

test('imported trips match only one distinct page by exact model or label', () => {
  assert.equal(reviewSlug([], fleet, ' FADIL '), fadil.seo_slug);
  assert.equal(reviewSlug([], fleet, 'VinFast VF-3'), vf3.seo_slug);
  assert.equal(reviewSlug([], [...fleet, { ...fadil, id: 'c' }], 'Fadil'), fadil.seo_slug);
  assert.equal(reviewSlug([], [...fleet, { ...fadil, seo_slug: 'fadil-2022' }], 'Fadil'), null);
  for (const name of [null, ' ', 'Vinfast', 'Fadi', 'Fadil hoặc VF3']) {
    assert.equal(reviewSlug([], fleet, name), null);
  }
});

test('actual assignment wins and unresolved or conflicting links never guess', () => {
  const cancelled = { ...assigned('a'), assignment_status: 'cancelled' };
  assert.equal(reviewSlug([cancelled, assigned('b')], fleet, 'Fadil'), vf3.seo_slug);
  assert.equal(reviewSlug([cancelled], fleet, 'Fadil'), null);
  assert.equal(reviewSlug([assigned('x')], fleet, 'Fadil'), null);
  assert.equal(reviewSlug([assigned('a'), assigned('b')], fleet, 'Fadil'), null);
});

test('legacy aliases must belong to only one model and cannot shadow another page', () => {
  const cars = [fadil, vf3, { ...vf3, seo_slug_aliases: ['old-vf3', fadil.seo_slug, 'dup', 'bad,value'] },
    { seo_slug: 'other', seo_slug_aliases: ['dup'] }];
  assert.deepEqual(reviewPageSlugs(vf3.seo_slug, cars), [vf3.seo_slug, 'old-vf3']);
  assert.deepEqual(reviewPageSlugs(fadil.seo_slug, cars), [fadil.seo_slug]);
});

process.env.VITE_SUPABASE_URL = 'https://mock.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'local-only';
const { default: handler } = await import('../api/reviews.js');

async function request(t, method, tables, slug = fadil.seo_slug) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { pathname, searchParams, host } = new URL(url);
    const name = pathname.split('/').pop();
    assert.equal(host, 'mock.invalid');
    const body = init.body && JSON.parse(init.body);
    calls.push({ name, params: Object.fromEntries(searchParams), body });
    if (body) return new Response(null, { status: 201 });
    const data = tables[name] || [];
    return Response.json(data);
  });
  const req = { method, headers: {}, query: { slug }, body: {
    booking_ref: 'CRM-EXAMPLE', phone: '0900000000', rating: 5, reviewer_name: 'Test', car_slug: vf3.seo_slug,
  } };
  const res = {
    setHeader() {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; },
  };
  await handler(req, res);
  return { calls, res };
}
const trip = {
  bookings: [{ id: '1', company_id: 'cm', customer_id: '2', return_date: '2021-03-01',
    status: 'confirmed', requested_vehicle_text: 'Fadil' }],
  customers: [{ id: '2', company_id: 'cm' }], vehicles: fleet,
};

test('CRM POST scopes lookup, ignores supplied slug and keeps moderation pending', async t => {
  const { calls, res } = await request(t, 'POST', trip);
  assert.equal(res.code, 201);
  const insert = calls.find(c => c.body)?.body;
  assert.equal(insert.car_slug, fadil.seo_slug);
  assert.equal(insert.status, 'pending');
  const links = calls.find(c => c.name === 'booking_vehicles');
  assert.equal(links.params.company_id, 'eq.cm');
  assert.equal(links.params.booking_id, 'eq.1');
  const cars = calls.find(c => c.name === 'vehicles');
  assert.equal(cars.params.company_id, 'eq.cm');
  assert.equal(cars.params.published, 'eq.true');
});

test('duplicate submissions do not insert or issue points', async t => {
  const { calls, res } = await request(t, 'POST', { ...trip, vehicle_reviews: [{ id: '3' }] });
  assert.equal(res.code, 409);
  assert(!calls.some(c => c.body));
});

test('public GET includes previous URLs but only approved public review fields', async t => {
  const { calls, res } = await request(t, 'GET', trip, vf3.seo_slug);
  assert.equal(res.code, 200);
  const { params } = calls.find(c => c.name === 'vehicle_reviews');
  assert.equal(params.status, 'eq.approved');
  assert.equal(params.car_slug, 'in.(vinfast-vf3-2024,old-vf3)');
  assert.equal(params.select, 'reviewer_name,rating,comment,trip_date,created_at');
});

test('CRM submissions open at midnight Vietnam time after the return date', async t => {
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2021-03-01T16:59:59Z')})
  assert.equal((await request(t,'POST',trip)).res.code,400)
  t.mock.timers.tick(1000)
  assert.equal((await request(t,'POST',trip)).res.code,201)
})
test('only approved reviews actually present among the ten public items link to a car', async () => {
  const { visibleReviews } = await import('../api/_account07-status.js')
  const db={from(table){return {
    select(){return this},
    eq(k,v){
      if(table==='vehicles')return {data:[{seo_slug:'fadil',seo_slug_aliases:['old-fadil']}]}
      assert.equal(k,'status')
      assert.equal(v,'approved')
      return this
    },
    in(){return this},order(){return this},
    limit(n){assert.equal(n,10);return {data:[{id:1},{id:3}]}}
  }}}
  const reviews=[{id:1,status:'approved',car_slug:'old-fadil'}, {id:2,status:'approved',car_slug:'fadil'},
    {id:3,status:'pending',car_slug:'fadil'}, {id:4,status:'approved',car_slug:'retired'}]
  assert.deepEqual([...await visibleReviews(db,reviews)],[[1,'fadil']])
})
