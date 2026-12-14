export const batteryExample = {
  distance: 300,
  capacity: 40,
  start: 80,
  reserve: 20,
  target: 80,
  low: 15,
  high: 20,
  rate: 0,
};
export type BatteryInputs = typeof batteryExample;
export const batteryBounds: Record<keyof BatteryInputs, [number, number]> = {
  distance: [1, 10000],
  capacity: [1, 300],
  start: [1, 100],
  reserve: [1, 99],
  target: [1, 100],
  low: [1, 100],
  high: [1, 100],
  rate: [0, 100000],
};

// The rate is optional, in VND per kWh. No vehicle specifications or charger coverage are inferred.
export function batteryBudget(input: BatteryInputs) {
  const { distance, capacity, start, reserve, target, low, high, rate } = input;
  for (const key of Object.keys(batteryBounds) as (keyof BatteryInputs)[]) {
    const [min, max] = batteryBounds[key];
    if (!Number.isFinite(input[key]) || input[key] < min || input[key] > max)
      return { error: key, message: `Nhập giá trị từ ${min} đến ${max}.` } as const;
  }
  if (start < reserve)
    return {
      error: 'start',
      message: 'Pin ban đầu dưới mức dự phòng. Hãy tính lại với mức pin sau khi sạc trước lúc đi.',
    } as const;
  if (target <= reserve)
    return { error: 'target', message: 'Mức sạc mỗi lần phải cao hơn mức dự phòng.' } as const;
  if (high < low)
    return { error: 'high', message: 'Mức tiêu thụ cao phải bằng hoặc lớn hơn mức thấp.' } as const;
  const available = (capacity * (start - reserve)) / 100;
  const perStop = (capacity * (target - reserve)) / 100;
  function range(consumption: number) {
    const used = (distance * consumption) / 100;
    const needed = Math.max(0, used - available);
    return {
      initialKm: (available * 100) / consumption,
      stops: Math.max(0, Math.ceil(needed / perStop - 1e-10)),
      used,
      needed,
      fee: Math.round(needed * rate),
    };
  }
  return { available, perStop, low: range(low), high: range(high) } as const;
}
