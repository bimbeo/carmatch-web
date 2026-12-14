import { createHash } from 'node:crypto';
import {
  AIRPORT_DIRECTIONS, AIRPORT_QUOTE_PATHS, AIRPORT_PATH, AIRPORT_SERVICE, AIRPORT_TIME_ZONE, AIRPORT_VEHICLES,
  airportLocalTime, normalizeAirportPhone, validateAirportContact, validateAirportTrip,
} from '../src/data/airportTransfer.mjs';
import { sanitizeAttribution } from './_conversion.js';

const requestKeyPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const productionProjectHost = 'ohuibfpxlxqvqistycrc.supabase.co';
const hash = (value) => createHash('sha256').update(value).digest('hex');
const clean = (value) => typeof value === 'string' ? value.trim() : '';

export function airportStagingOrigin(stagingUrl, baseUrl, { hosted = false } = {}) {
  const staging = URL.parse(stagingUrl);
  const base = URL.parse(baseUrl);
  if (!staging || !base || staging.origin === base.origin || staging.username || staging.password
    || staging.pathname !== '/' || staging.search || staging.hash) return null;

  const supabaseProject = staging.protocol === 'https:' && !staging.port
    && /^[a-z0-9]{20}\.supabase\.co$/.test(staging.hostname) && staging.hostname !== productionProjectHost;
  const local = !hosted && staging.protocol === 'http:'
    && ['127.0.0.1', 'localhost', '[::1]'].includes(staging.hostname);
  return supabaseProject || local ? staging.origin : null;
}

export async function storeAirportLead(supabase, request, key, { staging = false, now = new Date() } = {}) {
  const invalid = (message, code = 'invalid') => ({ status: 400, body: { ok: false, code, error: message } });
  if (!request || typeof request !== 'object' || !requestKeyPattern.test(key) || request.website) {
    return invalid('Yêu cầu chưa hợp lệ. Kiểm tra thông tin hoặc liên hệ qua Zalo.');
  }
  const errors = { ...validateAirportTrip(request, null), ...validateAirportContact(request) };
  if (Object.keys(errors).length) return invalid(Object.values(errors)[0]);

  const requestRef = 'HAN-' + hash(key.toLowerCase()).slice(0, 20).toUpperCase();
  const legs = request.legs.map(({ direction, address, terminal, date, time, flight_code }) => ({
    direction, address: clean(address), terminal,
    [direction === 'to_airport' ? 'pickup_at' : 'arrival_at']: airportLocalTime(date, time),
    flight_code: clean(flight_code).toUpperCase() || null,
  }));
  const contact = { name: clean(request.name) || null, phone: normalizeAirportPhone(request.phone), email: clean(request.email) || null, channel: request.channel };
  const sourcePage = AIRPORT_QUOTE_PATHS.includes(request.source_page) ? request.source_page : AIRPORT_PATH;
  const details = {
    service_type: AIRPORT_SERVICE, source: 'website', source_page: sourcePage, airport_code: 'HAN',
    time_zone: AIRPORT_TIME_ZONE, direction: request.direction, legs, passengers: request.passengers,
    large_bags: request.large_bags, cabin_bags: request.cabin_bags ?? null, vehicle_preference: request.vehicle_preference ?? null,
    ...(request.strollers || request.child_seats ? {
      travel_needs: { strollers: request.strollers || 0, child_seats: request.child_seats || 0 },
    } : {}),
    contact, notes: clean(request.notes) || null,
    ...(request.consent === true ? { consent: true } : { contact_intent: 'quote_request' }),
    owner_queue: 'web-leads/airport',
    ...(staging ? { test: true } : {}),
  };
  const requestHash = hash(JSON.stringify(details));
  const lookup = async () => {
    const { data, error } = await supabase.from('website_leads')
      .select('airport_request_ref,airport_request_hash').eq('airport_request_ref', requestRef).maybeSingle();
    if (error) throw error;
    return data;
  };
  const received = (duplicate) => ({ status: duplicate ? 200 : 201, body: { ok: true, request_id: requestRef, duplicate } });
  const replay = (row) => row?.airport_request_hash === requestHash
    ? received(true)
    : row ? { status: 409, body: { ok: false, code: 'request_conflict', error: 'Mã gửi đã được dùng cho thông tin khác. Kiểm tra lại trước khi gửi.' } } : null;

  const existing = replay(await lookup());
  if (existing) return existing;

  const timeError = Object.values(validateAirportTrip(request, now))[0];
  if (timeError) return invalid(timeError, 'invalid_schedule');
  const { data: lead, error } = await supabase.from('website_leads').insert({
    source: AIRPORT_SERVICE, form_type: AIRPORT_SERVICE, status: 'new',
    name: contact.name || 'Khách xe sân bay', phone: contact.phone,
    building: legs[0].address, car_model: AIRPORT_VEHICLES[request.vehicle_preference] || null,
    quantity: request.passengers + ' khách · ' + request.large_bags + ' vali lớn',
    duration: AIRPORT_DIRECTIONS[request.direction], note: details.notes,
    airport_request_ref: requestRef, airport_request_hash: requestHash, airport_transfer: details,
    attribution: { ...sanitizeAttribution(request.attribution), booking_page: sourcePage },
  }).select('airport_request_ref').single();

  if (error?.code === '23505') {
    const raced = replay(await lookup());
    if (raced) return raced;
  }
  if (error || lead?.airport_request_ref !== requestRef) throw error || new Error('Unconfirmed airport lead insert');
  return received(false);
}
