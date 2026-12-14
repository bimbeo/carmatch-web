export type Bag = { name: string; count: number; width: number; depth: number; height: number };
export const exampleBags: Bag[] = [
  { name: 'Vali cabin', count: 2, width: 36, depth: 55, height: 23 },
  { name: 'Vali lớn', count: 1, width: 50, depth: 75, height: 30 },
  { name: 'Xe đẩy đã gấp', count: 0, width: 48, depth: 80, height: 34 },
];
export const models = [
  ['vinfast-vf3-2025', 'VF3 2025', 'Giữ hai ghế sau khi đi 3–4 người. Đo cả miệng cốp.'],
  ['vinfast-vf5-2025', 'VF5 2025', 'Đo ngang giữa hai hốc bánh trước khi đặt hai vali cạnh nhau.'],
  ['vinfast-vf6', 'VF6', 'Kiểm tra mép trên của vali khi cửa sau khép lại.'],
  ['mitsubishi-xpander-2023', 'Xpander 2023', 'Đo từ lưng hàng ghế ba tới mép cửa khi đi đủ 7 người.'],
  ['vinfast-limo-green-2025', 'Limo Green 2025', 'Đo cả bánh xe đẩy sau khi gấp và thử đưa qua cửa cốp.'],
  ['kia-carnival', 'Kia Carnival', 'Xác nhận vị trí ghế cuối trước khi đo chiều sâu còn lại.'],
] as const;

// One layer, flat bags. Try every partition into rows and both horizontal orientations.
// Keep only layouts with a distinct trade-off between width and depth.
export function luggagePlans(bags: Bag[]) {
  if (
    bags.some(
      (b) =>
        !Number.isInteger(b.count) ||
        b.count < 0 ||
        b.count > 6 ||
        (b.count && [b.width, b.depth, b.height].some((x) => !Number.isInteger(x) || x < 1 || x > 250)),
    )
  )
    return null;
  const n = bags.reduce((sum, b) => sum + b.count, 0);
  if (!n || n > 6) return null;
  const pieces = bags
    .flatMap((b, i) => Array.from({ length: b.count }, () => ({ ...b, i })))
    .sort((a, b) => b.depth - a.depth);
  const height = Math.max(...pieces.map((b) => b.height));
  type Tile = { i: number; x: number; y: number; w: number; d: number };
  const best = new Map<number, { width: number; depth: number; height: number; tiles: Tile[] }>();
  // Try adding each item to any existing row, or open one new row. Restricting
  // row breaks to adjacent items would miss layouts mixing large and small bags.
  // At the six-bag limit there are 203 partitions and at most 64 rotations.
  type Row = { width: number; depth: number; tiles: Tile[] };
  const rows: Row[] = [];
  function arrange(index: number) {
    if (index === n) {
      const width = Math.max(...rows.map((r) => r.width));
      const depth = rows.reduce((sum, r) => sum + r.depth, 0);
      if ((best.get(width)?.depth ?? Infinity) <= depth) return;
      const tiles: Tile[] = [];
      let y = 0;
      for (const row of rows) {
        for (const tile of row.tiles) tiles.push({ ...tile, y });
        y += row.depth;
      }
      best.set(width, { width, depth, height, tiles });
      return;
    }
    const b = pieces[index];
    const rowCount = rows.length;
    for (let r = 0; r <= rowCount; r++) {
      if (r === rowCount) rows.push({ width: 0, depth: 0, tiles: [] });
      const row = rows[r];
      const x = row.width,
        previousDepth = row.depth;
      for (const turn of [false, true]) {
        if (turn && b.width === b.depth) continue;
        const w = turn ? b.depth : b.width;
        const d = turn ? b.width : b.depth;
        row.tiles.push({ i: b.i, x, y: 0, w, d });
        row.width = x + w;
        row.depth = Math.max(previousDepth, d);
        arrange(index + 1);
        row.tiles.pop();
      }
      row.width = x;
      row.depth = previousDepth;
      if (r === rowCount) rows.pop();
    }
  }
  arrange(0);
  let shortest = Infinity;
  return [...best.values()]
    .sort((a, b) => a.width - b.width)
    .filter((p) => {
      if (p.depth >= shortest) return false;
      shortest = p.depth;
      return true;
    })
    .sort((a, b) => Math.max(a.width, 1.25 * a.depth) - Math.max(b.width, 1.25 * b.depth));
}
