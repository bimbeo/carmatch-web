import { publicModelSlug } from './vehicles.js';

const validSlug = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

function modelKey(value) {
  return String(value || '').toLowerCase().normalize('NFD')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
}

// A page may group several physical cars. Never pick one of multiple different pages.
export function reviewSlug(assignments, vehicles, requested) {
  let matches;
  if (assignments.length) {
    const assigned = assignments.filter(row => row.assignment_status === 'assigned');
    matches = assigned.map(row => vehicles.find(v => v.id === row.vehicle_id));
    if (matches.some(v => !v)) return null;
  } else {
    // Imported bookings may only have a model name, with no assignment history.
    const key = modelKey(requested);
    if (!key) return null;
    matches = vehicles.filter(v => {
      const { make, model, variant } = v.vehicle_models || {};
      const labels = [v.display_name, v.seo_slug, model];
      if (make && model) labels.push([make, model].join(' '), [make, model, variant].join(' '));
      return labels.some(label => modelKey(label) === key);
    });
  }
  const pages = new Set(matches.map(publicModelSlug));
  const [slug] = pages;
  return pages.size === 1 && validSlug(slug) ? slug : null;
}

export async function bookingReviewSlug(db, booking) {
  const [links, fleet] = await Promise.all([
    db.from('booking_vehicles').select('assignment_status,vehicle_id')
      .eq('company_id', booking.company_id).eq('booking_id', booking.id),
    db.from('vehicles').select('id,seo_slug,display_name,model_year,vehicle_models(make,model,variant)')
      .eq('company_id', booking.company_id).eq('published', true),
  ]);
  if (links.error || fleet.error) {
    console.error('[reviews:POST] Vehicle lookup failed', links.error?.code || fleet.error?.code);
    return null;
  }
  return reviewSlug(links.data, fleet.data, booking.requested_vehicle_text);
}

// Old reviews can still point to a physical car's former URL.
export function reviewPageSlugs(slug, vehicles) {
  const aliases = new Set();
  const blocked = new Set();
  for (const vehicle of vehicles) {
    const target = vehicle.seo_slug === slug ? aliases : blocked;
    blocked.add(vehicle.seo_slug);
    if (Array.isArray(vehicle.seo_slug_aliases)) {
      for (const alias of vehicle.seo_slug_aliases) {
        if (validSlug(alias)) target.add(alias);
      }
    }
  }
  return [slug, ...[...aliases].filter(alias => !blocked.has(alias))];
}
