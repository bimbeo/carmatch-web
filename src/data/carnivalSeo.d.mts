export function carnivalSeo(vehicle: {
  slug?: string;
  name?: string;
  seats?: number | string;
  dailyPrice?: number | string;
}): { title: string; description: string } | null;
