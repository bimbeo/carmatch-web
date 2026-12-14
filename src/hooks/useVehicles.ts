import { useState, useEffect } from 'react';
import type { Car } from '@/data/cars';
import { vehicleThumbnailSrcSet, vehicleThumbnailUrl } from '@/lib/imageUrl';

// Default conditions shown on every car (same as ops rental policy)
const DEFAULT_CONDITIONS = [
  'CCCD công dân (bản gốc)',
  'Giấy phép lái xe hạng B còn hạn',
  'Tài sản bảo đảm theo xe, xác nhận trước khi nhận',
];

// Default km/day allowance if not set
const DEFAULT_KM_PER_DAY = 300;

// Default placeholder image
const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1493238792000-8113da705763?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080';

function mapFuelType(raw: string): Car['fuel'] {
  const f = (raw || '').toLowerCase();
  if (f === 'electric' || f === 'điện' || f === 'dien') return 'Điện';
  if (f === 'diesel' || f === 'dầu' || f === 'dau') return 'Dầu';
  return 'Xăng';
}

function mapCategory(fuel: Car['fuel']): Car['category'] {
  if (fuel === 'Điện') return 'electric';
  if (fuel === 'Dầu') return 'diesel';
  return 'gasoline';
}

function mapTransmission(raw: string): string {
  const t = (raw || '').toLowerCase();
  if (t === 'manual' || t === 'số sàn' || t === 'so san') return 'Số sàn';
  return 'Tự động';
}

function slugify(text: string, fallback = ''): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || fallback;
}

function makeModelSlug(make: string, model: string, variant: string, id: string): string {
  return slugify([make, model, variant].filter(Boolean).join(' '), id);
}

function makeDisplaySlug(v: SupabaseVehicle, make: string, model: string, variant: string): string {
  const modelYear = v.model_year ? String(v.model_year) : '';
  return slugify(v.display_name || [make, model, variant, modelYear].filter(Boolean).join(' '), v.id);
}

function makeDuplicateSlug(car: Car): string {
  const suffix = car.id.slice(0, 8).toLowerCase();
  return `${car.slug}-${suffix}`;
}

interface SupabaseVehicle {
  id: string;
  slug?: string | null;
  slugAliases?: string[] | null;
  display_name: string | null;
  plate_number?: string | null;
  color: string | null;
  model_year: number | null;
  daily_base_price: number | null;
  monthly_sale_price?: number | null;
  current_km?: number | null;
  status?: string | null;
  published?: boolean | null;
  inventory_count?: number | null;
  available_inventory_count?: number | null;
  website_description?: string | null;
  km_per_day?: number | null;
  km_surcharge?: number | null;
  rental_conditions?: string[] | null;
  external_refs: Record<string, unknown> | null;
  thumbnailCoverUrl?: string;
  thumbnailSourceUrl?: string;
  vehicle_models: {
    make: string | null;
    model: string | null;
    variant: string | null;
    seats: number | null;
    fuel_type: string | null;
    transmission: string | null;
  } | null;
}

const STATIC_VEHICLE_CACHE_TTL_MS = 60 * 60 * 1000;
const LIVE_VEHICLE_CACHE_TTL_MS = 2 * 60 * 1000;
const vehicleJsonCache = new Map<string, { data: SupabaseVehicle[]; expiresAt: number }>();
const vehicleJsonRequests = new Map<string, Promise<SupabaseVehicle[]>>();

declare global {
  interface Window {
    __CM_INITIAL_VEHICLES__?: SupabaseVehicle[];
    __CM_TOTAL_VEHICLES__?: number;
  }

  // Used by the build-time React prerenderer.
  // eslint-disable-next-line no-var
  var __CM_INITIAL_VEHICLES__: SupabaseVehicle[] | undefined;
  var __CM_TOTAL_VEHICLES__: number | undefined;
}

interface VehicleMediaFile {
  category?: string | null;
  fileUrl?: string | null;
  mimeType?: string | null;
}

function isVehicleImageMedia(file: unknown): file is VehicleMediaFile {
  if (!file || typeof file !== 'object') return false;
  const media = file as VehicleMediaFile;
  return Boolean(
    media.fileUrl &&
      media.category === 'vehicle_photos' &&
      (!media.mimeType || media.mimeType.startsWith('image/'))
  );
}

function uniqueImages(urls: string[]): string[] {
  return Array.from(new Set(urls.map((url) => url.trim()).filter(Boolean)));
}

function hasVehicleImages(refs: Record<string, unknown> | null | undefined): boolean {
  if (!refs || typeof refs !== 'object') return false;
  if (typeof refs.coverImageUrl === 'string' && refs.coverImageUrl.trim()) return true;
  return Array.isArray(refs.mediaFiles) && refs.mediaFiles.some(isVehicleImageMedia);
}

function vehiclePayloadSlug(vehicle: SupabaseVehicle): string {
  if (typeof vehicle.slug === 'string' && vehicle.slug.trim()) return vehicle.slug.trim();
  const model = vehicle.vehicle_models;
  return makeDisplaySlug(
    vehicle,
    model?.make || '',
    model?.model || '',
    model?.variant || '',
  );
}

export function mergeLiveVehicles(
  liveVehicles: SupabaseVehicle[],
  snapshotVehicles: SupabaseVehicle[],
  preservedVehicles: SupabaseVehicle[] = [],
): SupabaseVehicle[] {
  const snapshotById = new Map(snapshotVehicles.map((vehicle) => [vehicle.id, vehicle]));
  const snapshotBySlug = new Map(snapshotVehicles.map((vehicle) => [vehiclePayloadSlug(vehicle), vehicle]));
  const liveIds = new Set(liveVehicles.map((vehicle) => vehicle.id));
  const liveSlugs = new Set(liveVehicles.map(vehiclePayloadSlug));

  const merged = liveVehicles.map((liveVehicle) => {
    const snapshot = snapshotById.get(liveVehicle.id) || snapshotBySlug.get(vehiclePayloadSlug(liveVehicle));
    if (!snapshot) return liveVehicle;

    const hasLiveImages = hasVehicleImages(liveVehicle.external_refs);
    const thumbnailMatches = snapshot.id === liveVehicle.id && (
      !hasLiveImages ||
      liveVehicle.thumbnailCoverUrl === snapshot.thumbnailCoverUrl ||
      (snapshot.thumbnailSourceUrl && snapshot.thumbnailSourceUrl === liveVehicle.external_refs?.coverImageUrl)
    );
    return {
      ...snapshot,
      ...liveVehicle,
      slug: snapshot.slug || liveVehicle.slug,
      slugAliases: snapshot.slugAliases || liveVehicle.slugAliases,
      external_refs: hasLiveImages ? liveVehicle.external_refs : snapshot.external_refs,
      thumbnailCoverUrl: thumbnailMatches ? snapshot.thumbnailCoverUrl : undefined,
    };
  });

  for (const vehicle of preservedVehicles) {
    if (!liveIds.has(vehicle.id) && !liveSlugs.has(vehiclePayloadSlug(vehicle))) merged.push(vehicle);
  }

  return merged;
}

export function upsertVehicleDetail(
  vehicles: SupabaseVehicle[],
  detailVehicle: SupabaseVehicle | null,
): SupabaseVehicle[] {
  if (!detailVehicle) return vehicles;
  const detailSlug = vehiclePayloadSlug(detailVehicle);
  return [
    ...vehicles.filter((vehicle) => (
      vehicle.id !== detailVehicle.id
      && (!detailSlug || vehiclePayloadSlug(vehicle) !== detailSlug)
    )),
    detailVehicle,
  ];
}

function uniquifyCarSlugs(cars: Car[]): Car[] {
  const counts = new Map<string, number>();
  cars.forEach((car) => counts.set(car.slug, (counts.get(car.slug) || 0) + 1));

  const used = new Set<string>();
  return cars.map((car) => {
    const baseSlug = car.slug;
    let nextSlug = baseSlug;

    if ((counts.get(baseSlug) || 0) > 1) {
      nextSlug = makeDuplicateSlug(car);
      let index = 2;
      while (used.has(nextSlug)) {
        nextSlug = `${makeDuplicateSlug(car)}-${index}`;
        index += 1;
      }
    }

    used.add(nextSlug);
    if (nextSlug === baseSlug) return car;

    return {
      ...car,
      slug: nextSlug,
      slugAliases: Array.from(new Set([...(car.slugAliases || []), baseSlug])),
    };
  });
}

function hasRealVehicleImage(car: Car): boolean {
  return car.images.some((image) => image !== PLACEHOLDER_IMAGE);
}

export function findVehicleBySlug(cars: Car[], slug: string | undefined): Car | null {
  if (!slug) return null;

  const exact = cars.find((car) => car.slug === slug);
  if (exact) return exact;

  const aliasMatches = cars.filter((car) => car.slugAliases?.includes(slug));
  if (aliasMatches.length === 0) return null;
  if (aliasMatches.length === 1) return aliasMatches[0];

  return (
    aliasMatches.find((car) => car.slug.startsWith(`${slug}-`) && hasRealVehicleImage(car)) ||
    aliasMatches.find((car) => car.slug.startsWith(`${slug}-`)) ||
    aliasMatches.find(hasRealVehicleImage) ||
    aliasMatches[0]
  );
}

function mapToCar(v: SupabaseVehicle): Car {
  const vm = v.vehicle_models;
  const make = vm?.make || '';
  const model = vm?.model || '';
  const variant = vm?.variant || '';
  const externalRefs =
    v.external_refs && typeof v.external_refs === 'object' ? v.external_refs : {};
  const coverImage =
    (externalRefs.coverImageUrl as string) ||
    (externalRefs.vehiclePhotoUrl as string) ||
    (externalRefs.imageUrl as string) ||
    '';
  const mediaFiles = Array.isArray(externalRefs.mediaFiles) ? externalRefs.mediaFiles : [];
  const galleryImages = uniqueImages([
    coverImage,
    ...mediaFiles.filter(isVehicleImageMedia).map((file) => file.fileUrl || ''),
  ]);

  const fuel = mapFuelType(vm?.fuel_type || '');
  const seats = vm?.seats || (/^vf\s*3$/i.test(model.trim()) ? 4 : 5);
  const modelSlug = makeModelSlug(make, model, variant, v.id);
  const displaySlug = makeDisplaySlug(v, make, model, variant);
  const serverSlug = typeof v.slug === 'string' && v.slug.trim() ? v.slug : '';
  const primarySlug = serverSlug || displaySlug;
  const slugAliases = Array.from(
    new Set([
      ...(Array.isArray(v.slugAliases) ? v.slugAliases : []),
      modelSlug,
      displaySlug,
    ].filter((slug) => slug && slug !== primarySlug)),
  );
  const isBookable = v.status !== 'inactive' && v.status !== 'retired' && v.published !== false;

  return {
    id: v.id,
    slug: primarySlug,
    slugAliases,
    plateNumber: undefined,
    color: v.color?.trim() || undefined,
    name: (v.display_name || `${make} ${model}`.trim() || 'Xe').replace(/\bvinfast\b/gi, 'VinFast'),
    brand: make,
    model: [make, model].filter(Boolean).join(' '),
    variant: variant.trim() || undefined,
    price: v.daily_base_price || 0,
    priceMonth: v.monthly_sale_price || undefined,
    seats,
    hasVerifiedSeats: Boolean(vm?.seats) || /^vf\s*3$/i.test(model.trim()),
    hasVerifiedFuel: Boolean(vm?.fuel_type),
    hasVerifiedTransmission: Boolean(vm?.transmission),
    hasVehiclePhoto: galleryImages.length > 0 || Boolean(v.thumbnailCoverUrl),
    fuel,
    transmission: mapTransmission(vm?.transmission || ''),
    kmPerDay: v.km_per_day ?? DEFAULT_KM_PER_DAY,
    kmSurcharge: v.km_surcharge ?? 3000,
    model_year: v.model_year ?? undefined,
    amenities: [],
    conditions: Array.isArray(v.rental_conditions) && v.rental_conditions.length > 0
      ? v.rental_conditions
      : DEFAULT_CONDITIONS,
    available: isBookable,
    inventoryCount: v.inventory_count ?? 1,
    availableInventoryCount: v.available_inventory_count ?? (isBookable ? 1 : 0),
    images: galleryImages.length > 0 ? galleryImages : [v.thumbnailCoverUrl ? vehicleThumbnailUrl(v.thumbnailCoverUrl, 720) : PLACEHOLDER_IMAGE],
    thumbnail: v.thumbnailCoverUrl ? {
      src: vehicleThumbnailUrl(v.thumbnailCoverUrl, 720),
      srcSet: vehicleThumbnailSrcSet(v.thumbnailCoverUrl),
    } : undefined,
    category: mapCategory(fuel),
    description: v.website_description?.trim() || undefined,
    useCases: undefined,
  };
}

export interface UseVehiclesResult {
  cars: Car[];
  loading: boolean;
  error: string | null;
  fetched: boolean;
}

async function fetchVehicleJson(path: string, init?: RequestInit): Promise<SupabaseVehicle[]> {
  const cached = vehicleJsonCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const pending = vehicleJsonRequests.get(path);
  if (pending) return pending;

  const request = (async () => {
    const res = await fetch(path, init);
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${path}`);

    const contentType = res.headers.get('content-type') || '';
    const body = await res.text();
    if (!contentType.includes('json') && body.trimStart().startsWith('<')) {
      throw new Error(`Expected JSON from ${path}, received HTML`);
    }

    const data = JSON.parse(body) as unknown;
    if (!Array.isArray(data)) throw new Error(`Expected vehicle array from ${path}`);

    const rows = data as SupabaseVehicle[];
    const ttl = path.startsWith('/data/')
      ? STATIC_VEHICLE_CACHE_TTL_MS
      : LIVE_VEHICLE_CACHE_TTL_MS;
    vehicleJsonCache.set(path, { data: rows, expiresAt: Date.now() + ttl });
    return rows;
  })();

  vehicleJsonRequests.set(path, request);
  try {
    return await request;
  } finally {
    if (vehicleJsonRequests.get(path) === request) vehicleJsonRequests.delete(path);
  }
}

async function fetchVehicleDetailJson(slug: string): Promise<SupabaseVehicle | null> {
  const path = `/api/vehicles?slug=${encodeURIComponent(slug)}`;
  const res = await fetch(path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${path}`);
  const data = await res.json() as { vehicle?: SupabaseVehicle };
  return data.vehicle || null;
}

export function useVehicles({ preferInitialSnapshot = false } = {}): UseVehiclesResult {
  const initialVehiclePayload =
    typeof window !== 'undefined'
      ? window.__CM_INITIAL_VEHICLES__
      : globalThis.__CM_INITIAL_VEHICLES__;
  const initialVehicles =
    Array.isArray(initialVehiclePayload)
      ? uniquifyCarSlugs(initialVehiclePayload.map(mapToCar))
      : [];
  const [cars, setCars] = useState<Car[]>(initialVehicles);
  const [loading, setLoading] = useState(initialVehicles.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);
  const detailSlug = typeof window !== 'undefined'
    ? window.location.pathname.match(/^\/xe\/([^/]+)\/?$/)?.[1] || ''
    : '';
  const preserveInitialVehicle = Boolean(detailSlug);

  useEffect(() => {
    let cancelled = false;

    async function loadVehicles() {
      let snapshotRows: SupabaseVehicle[] = Array.isArray(initialVehiclePayload)
        ? initialVehiclePayload
        : [];
      let hasFallback = initialVehicles.length > 0;

      // Render the optimized build snapshot immediately, then reconcile it
      // with the live Vehicle Master below. This keeps first paint fast without
      // making Ops changes wait for the next public-web deployment.
      try {
        const data = preferInitialSnapshot && snapshotRows.length > 0
          ? snapshotRows
          : await fetchVehicleJson('/data/vehicles.json');
        if (cancelled) return;
        snapshotRows = data;
        hasFallback = data.length > 0;
        const mergedSnapshot = mergeLiveVehicles(
          data,
          snapshotRows,
          preserveInitialVehicle && Array.isArray(initialVehiclePayload) ? initialVehiclePayload : [],
        );
        setCars(uniquifyCarSlugs(mergedSnapshot.map(mapToCar)));
        setLoading(false);
      } catch (staticError) {
        if (cancelled) return;
        console.error('[useVehicles] Static vehicle data failed, continuing with live API', staticError);
      }

      // Refresh mutable fleet data through the short-lived edge cache. The
      // build snapshot still renders immediately, while repeated visitors no
      // longer force a new database query on every page load.
      try {
        const [catalogData, detailVehicle] = await Promise.all([
          fetchVehicleJson('/api/vehicles'),
          detailSlug
            ? fetchVehicleDetailJson(detailSlug).catch((detailError) => {
                console.error('[useVehicles] Vehicle detail refresh failed, keeping prerendered detail', detailError);
                return null;
              })
            : Promise.resolve(null),
        ]);
        if (cancelled) return;
        const data = upsertVehicleDetail(catalogData, detailVehicle);
        const merged = mergeLiveVehicles(
          data,
          snapshotRows,
          preserveInitialVehicle && Array.isArray(initialVehiclePayload) ? initialVehiclePayload : [],
        );
        setCars(uniquifyCarSlugs(merged.map(mapToCar)));
        setLoading(false);
        setFetched(true);
        return;
      } catch (apiError) {
        if (cancelled) return;
        console.error('[useVehicles] Live vehicle refresh failed, keeping static fallback', apiError);
      }

      if (hasFallback) {
        setLoading(false);
        setFetched(true);
        return;
      }

      if (!cancelled) {
        setError('Không thể tải danh sách xe. Vui lòng thử lại sau.');
        setLoading(false);
        setFetched(true);
      }
    }

    void loadVehicles();

    return () => {
      cancelled = true;
    };
  }, [detailSlug, preferInitialSnapshot]);

  return { cars, loading, error, fetched };
}

// Hook for a single vehicle by slug
export function useVehicle(slug: string | undefined): {
  car: Car | null;
  loading: boolean;
  fetched: boolean;
} {
  const { cars, loading, fetched } = useVehicles();
  const car = findVehicleBySlug(cars, slug);
  return { car, loading, fetched };
}
