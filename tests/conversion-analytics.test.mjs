import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildConversionEventInsert,
  buildLeadStatusUpdate,
  sanitizeAttribution,
  summarizeConversionData,
} from '../api/_conversion.js';
import { AIRPORT_PATH, AIRPORT_WEB_EVENTS } from '../src/data/airportTransfer.mjs';

test('airport website funnel metadata is allowlisted and only CRM can write lifecycle events', () => {
  const body = {
    event_id: 'cme_123456789012', page_path: AIRPORT_PATH,
    attribution: { session_id: 'cms_123456789012' },
    metadata: { direction: 'round_trip', vehicle_class: 'mpv', placement: 'sticky', phone: '+12025550123' },
    booking_ref: 'private', vehicle_id: '11111111-1111-4111-8111-111111111111',
  };
  for (const event_name of AIRPORT_WEB_EVENTS) {
    const insert = buildConversionEventInsert({ companyId: 'company', body: { ...body, event_name } });
    assert.deepEqual(insert.metadata, { direction: 'round_trip', vehicle_class: 'mpv', placement: 'sticky' });
    assert.equal(insert.booking_ref, null);
    assert.equal(insert.vehicle_id, null);
  }
  for (const event_name of ['airport_lead_created', 'airport_quote_sent', 'airport_booking_confirmed']) {
    assert.throws(() => buildConversionEventInsert({ companyId: 'company', body: { ...body, event_name } }), /Unsupported event/);
  }
  assert.throws(() => buildConversionEventInsert({
    companyId: 'company', body: { ...body, event_name: 'airport_quote_step_view', page_path: '/another-page' },
  }), /Invalid airport event page/);
});

test('sanitizeAttribution keeps campaign fields and excludes unknown data', () => {
  assert.deepEqual(sanitizeAttribution({
    visitor_id: 'cmv_123456789012',
    session_id: 'cms_123456789012',
    first_seen_at: '2026-10-04T01:00:00.000Z',
    landing_page: '/xe/vinfast-vf3-2025?utm_source=google',
    booking_page: '/thue-xe-tu-lai-cau-giay?car=kia-carnival',
    referrer_host: 'google.com',
    traffic_source: 'google',
    traffic_medium: 'organic',
    traffic_campaign: 'vf3',
    device_type: 'mobile',
    customer_phone: '0900000000',
  }), {
    session_id: 'cms_123456789012',
    first_seen_at: '2026-10-04T01:00:00.000Z',
    landing_page: '/xe/vinfast-vf3-2025?utm_source=google',
    booking_page: '/thue-xe-tu-lai-cau-giay?car=kia-carnival',
    referrer_host: 'google.com',
    traffic_source: 'google',
    traffic_medium: 'organic',
    traffic_campaign: 'vf3',
    traffic_term: null,
    traffic_content: null,
    gclid: null,
    fbclid: null,
    device_type: 'mobile',
  });
});

test('buildConversionEventInsert accepts funnel/contact events and strips invalid vehicle ids', () => {
  const insert = buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    receivedAt: new Date('2026-10-04T02:00:00.000Z'),
    body: {
      event_id: 'cme_123456789012',
      event_name: 'view_item',
      page_path: '/xe/vf3',
      vehicle_id: 'not-a-uuid',
      attribution: {
        session_id: 'cms_123456789012',
        traffic_source: 'google',
        traffic_medium: 'organic',
      },
      metadata: { rental_days: 2, customer_phone: { unsafe: true } },
    },
  });
  assert.equal(insert.event_name, 'view_item');
  assert.equal(insert.vehicle_id, null);
  assert.deepEqual(insert.metadata, { rental_days: 2 });
  assert.equal(buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789013',
      event_name: 'cm_zalo_click',
      attribution: { session_id: 'cms_123456789012' },
      metadata: { source: 'booking_widget_contact' },
    },
  }).event_name, 'cm_zalo_click');
  assert.equal(buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789012',
      event_name: 'page_view',
      attribution: { session_id: 'cms_123456789012' },
    },
  }).event_name, 'page_view');

  assert.equal(buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789014',
      event_name: 'cm_lead_submit_success',
      attribution: { session_id: 'cms_123456789012' },
      metadata: { lead_type: 'b2b' },
    },
  }).event_name, 'cm_lead_submit_success');

  const availability = buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789015',
      event_name: 'cm_availability_check_success',
      attribution: { session_id: 'cms_123456789012', device_type: 'mobile' },
      metadata: { duration_ms: 842, blocked_ranges: 2, requires_confirmation: false },
    },
  });
  assert.equal(availability.event_name, 'cm_availability_check_success');
  assert.deepEqual(availability.metadata, {
    duration_ms: 842,
    blocked_ranges: 2,
    requires_confirmation: false,
  });

  const webVital = buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789016',
      event_name: 'cm_web_vital',
      page_path: '/xe/vf3',
      attribution: { session_id: 'cms_123456789012', device_type: 'mobile' },
      metadata: { metric_name: 'LCP', metric_value: 2180, metric_rating: 'good' },
    },
  });
  assert.equal(webVital.event_name, 'cm_web_vital');
  assert.deepEqual(webVital.metadata, {
    metric_name: 'LCP',
    metric_value: 2180,
    metric_rating: 'good',
  });

  const experiment = buildConversionEventInsert({
    companyId: '11111111-1111-4111-8111-111111111111',
    body: {
      event_id: 'cme_123456789017',
      event_name: 'cm_experiment_exposure',
      attribution: { session_id: 'cms_123456789012' },
      metadata: { experiment_id: 'vehicle-detail-cta-trust-v1', variant_id: 'price-trust' },
    },
  });
  assert.equal(experiment.event_name, 'cm_experiment_exposure');
  assert.deepEqual(experiment.metadata, {
    experiment_id: 'vehicle-detail-cta-trust-v1',
    variant_id: 'price-trust',
  });

  for (const [index, eventName] of [
    'cm_partner_mode_select',
    'cm_partner_calculator_use',
    'cm_partner_document_open',
    'cm_partner_form_open',
    'cm_partner_vehicle_assessed',
  ].entries()) {
    const partnerEvent = buildConversionEventInsert({
      companyId: '11111111-1111-4111-8111-111111111111',
      body: {
        event_id: `cme_partner_${String(index).padStart(2, '0')}_123456789012`,
        event_name: eventName,
        page_path: '/hop-tac',
        attribution: { session_id: 'cms_123456789012' },
        metadata: { lead_source: 'partner' },
      },
    });
    assert.equal(partnerEvent.event_name, eventName);
  }
});

test('buildLeadStatusUpdate preserves first response and records lost reason', () => {
  const now = new Date('2026-10-04T02:10:00.000Z');
  assert.deepEqual(buildLeadStatusUpdate(
    { first_response_at: null },
    'lost',
    { now, outcomeReason: 'Hết xe' },
  ), {
    status: 'lost',
    last_status_at: now.toISOString(),
    first_response_at: now.toISOString(),
    outcome_reason: 'Hết xe',
  });

  const existingResponse = '2026-10-04T02:05:00.000Z';
  assert.deepEqual(buildLeadStatusUpdate(
    { first_response_at: existingResponse },
    'converted',
    { now },
  ), {
    status: 'converted',
    last_status_at: now.toISOString(),
    outcome_reason: null,
  });
});

test('summarizeConversionData calculates funnel, sources and response SLA', () => {
  const events = [
    { event_name: 'view_item', session_id: 'a' },
    { event_name: 'view_item', session_id: 'a' },
    { event_name: 'view_item', session_id: 'b' },
    { event_name: 'begin_checkout', session_id: 'a' },
    { event_name: 'generate_lead', session_id: 'a', booking_ref: 'CM1' },
    { event_name: 'cm_phone_click', session_id: 'a' },
    { event_name: 'cm_phone_click', session_id: 'a' },
    { event_name: 'cm_zalo_click', session_id: 'b' },
    { event_name: 'cm_cta_click', session_id: 'a' },
  ];
  const bookings = [
    {
      booking_ref: 'CM1',
      status: 'converted',
      created_at: '2026-10-04T02:00:00.000Z',
      first_response_at: '2026-10-04T02:08:00.000Z',
      total_amount: 1_200_000,
      attribution: { traffic_source: 'google' },
    },
    {
      booking_ref: 'CM2',
      status: 'new',
      created_at: '2026-10-04T01:30:00.000Z',
      first_response_at: null,
      total_amount: 800_000,
      attribution: { traffic_source: 'direct' },
    },
  ];
  const summary = summarizeConversionData(events, bookings, new Date('2026-10-04T02:30:00.000Z'));
  assert.deepEqual(summary.funnel, {
    vehicle_views: 2,
    checkout_starts: 1,
    lead_submits: 1,
    converted_bookings: 1,
    view_to_checkout_rate: 50,
    checkout_to_lead_rate: 100,
    lead_to_converted_rate: 100,
  });
  assert.deepEqual(summary.contact, {
    phone_sessions: 1,
    zalo_sessions: 1,
    cta_sessions: 1,
    contact_sessions: 2,
    view_to_contact_rate: 100,
  });
  assert.equal(summary.sla.average_response_minutes, 8);
  assert.equal(summary.sla.within_10_minutes_rate, 100);
  assert.equal(summary.sla.overdue_open_count, 1);
  assert.deepEqual(summary.sources.map((source) => source.source), ['google', 'direct']);
});
