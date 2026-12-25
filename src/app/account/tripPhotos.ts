import { vehicleThumbnailUrl } from '../../lib/imageUrl.ts';

type FleetCar = {
  id: string;
  published: boolean;
  slug?: string;
  display_name?: string;
  thumbnailCoverUrl?: string;
  vehicle_models?: { make?: string; model?: string; variant?: string };
};

const normalize = (value?: string | null) =>
  typeof value === 'string' ? value.toLowerCase().replace(/[\s._-]+/g, '') : '';

export type RentalCar = { id: string; name: string; path: string; cover?: string };
export function indexPhotos(rows: FleetCar[]) {
  const vehicles = new Map<string, RentalCar>();
  const aliases = new Map<string, RentalCar | null>();
  const byId = new Map<string, string>();
  const byName = new Map<string, { model: string; url: string } | null>();
  for (const row of rows) {
    const url = row?.thumbnailCoverUrl;
    if (
      row?.published === true &&
      typeof row.id === 'string' &&
      /^[\w-]+$/.test(row.id) &&
      typeof row.slug === 'string' &&
      /^[a-z0-9-]+$/.test(row.slug) &&
      row.display_name
    ) {
      const car = {
        id: row.id,
        name: row.display_name,
        path: '/xe/' + row.slug,
        cover:
          url === '/generated/vehicle-covers/' + row.id + '.webp' ? vehicleThumbnailUrl(url, 320) : undefined,
      };
      vehicles.set(row.id, car);
      const { make, model, variant } = row.vehicle_models || {};
      const names = [normalize(row.display_name)];
      if (normalize(make) && normalize(model)) {
        const short = normalize(model);
        const full = normalize(make) + short;
        names.push(short, full, short + normalize(variant), full + normalize(variant));
      }
      for (const key of new Set(names)) {
        if (!key || /^\d+$/.test(key)) continue;
        aliases.set(key, aliases.has(key) ? null : car);
      }
    }
    if (
      row?.published !== true ||
      !url ||
      typeof row.id !== 'string' ||
      !/^[\w-]+$/.test(row.id) ||
      url !== '/generated/vehicle-covers/' + row.id + '.webp'
    )
      continue;
    byId.set(row.id, url);
    const { make, model, variant } = row.vehicle_models || {};
    const name = normalize(model);
    if (!name || !normalize(make)) continue;
    const full = normalize(make) + name;
    const keys = [
      normalize(row.display_name),
      name,
      full,
      name + normalize(variant),
      full + normalize(variant),
    ];
    for (const key of keys) {
      if (!key || /^\d+$/.test(key)) continue;
      // A name shared by different models is not enough to identify a car.
      if (!byName.has(key)) byName.set(key, { model: full, url });
      else if (byName.get(key)?.model !== full) byName.set(key, null);
    }
  }
  return { byId, byName, vehicles, aliases };
}

type Fleet = ReturnType<typeof indexPhotos>;
let catalog: Promise<Fleet> | undefined;
let snapshot: Fleet | undefined;
let retryAfter = 0;
export const cachedFleetPhotos = () => snapshot;

// Share only the public snapshot. Account data never enters this cache.
export function fleetPhotos() {
  if (Date.now() < retryAfter) return Promise.resolve(indexPhotos([]));
  return (catalog ??= fetch('/data/vehicles.json', { credentials: 'omit' })
    .then(async (response) => {
      if (!response.ok) throw new Error('Vehicle catalog unavailable');
      snapshot = indexPhotos(await response.json());
      return snapshot;
    })
    .catch(() => {
      retryAfter = Date.now() + 60_000;
      catalog = undefined;
      return indexPhotos([]);
    }));
}

type PhotoTrip = { vehicle: string | null; image?: string | null; vehicleId?: string | null };

export function tripPhoto(trip: PhotoTrip, fleet: Fleet | undefined, failed: ReadonlySet<string>) {
  const cover = trip.vehicleId && fleet?.byId.get(trip.vehicleId);
  const model = fleet?.byName.get(normalize(trip.vehicle))?.url;
  const usable = (src?: string | null): src is string => !!src && !failed.has(src);
  const local = (url: string) => [vehicleThumbnailUrl(url, 320), url].find(usable);
  const exact = (cover && local(cover)) || (usable(trip.image) && trip.image);
  if (exact) return { src: exact, sameModel: false };
  const src = model && local(model);
  return src ? { src, sameModel: true } : null;
}

export function rentalCar(trip: PhotoTrip, fleet?: Fleet) {
  return (
    (trip.vehicleId && fleet?.vehicles.get(trip.vehicleId)) ||
    fleet?.aliases.get(normalize(trip.vehicle)) ||
    null
  );
}
