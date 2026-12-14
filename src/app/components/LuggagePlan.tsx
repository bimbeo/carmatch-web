import { useMemo, useState } from 'react';
import { Minus, Plus, Ruler } from 'lucide-react';
import { exampleBags, luggagePlans } from '@/lib/luggage';

const colors = ['#275eac', '#117564', '#975416'];
const input = 'mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2 text-base text-slate-900';
function Counter({
  text,
  value,
  max,
  min = 0,
  change,
}: {
  text: string;
  value: number;
  max: number;
  min?: number;
  change: (n: number) => void;
}) {
  const btn =
    'grid size-11 place-items-center rounded-xl bg-slate-100 text-brand-700 disabled:opacity-35 hover:bg-indigo-100';
  return (
    <div className="flex items-center justify-between gap-1">
      <span className="text-sm font-semibold">{text}</span>
      <div className="flex items-center">
        <button
          aria-label={'Giảm ' + text}
          disabled={value <= min}
          onClick={() => change(value - 1)}
          className={btn}
        >
          <Minus size={16} />
        </button>
        <strong className="w-9 text-center">{value}</strong>
        <button
          aria-label={'Tăng ' + text}
          disabled={value >= max}
          onClick={() => change(value + 1)}
          className={btn}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
export default function LuggagePlan({ people, setPeople }: { people: number; setPeople: (n: number) => void }) {
  const [bags, setBags] = useState(exampleBags);
  const [choice, setChoice] = useState(0);
  const plans = useMemo(() => luggagePlans(bags), [bags]);
  const plan = plans?.[choice];
  const count = bags.reduce((a, b) => a + b.count, 0);
  const [space, setSpace] = useState(['', '', '']);
  const limits = space.map(Number);
  const measured = limits.every((x) => Number.isFinite(x) && x > 0 && x <= 500);
  const fits =
    plans?.findIndex((p) => p.width <= limits[0] && p.depth <= limits[1] && p.height <= limits[2]) ?? -1;
  const change = (i: number, key: 'count' | 'width' | 'depth' | 'height', n: number) => {
    setChoice(0);
    setBags(bags.map((b, j) => (i === j ? { ...b, [key]: n } : b)));
  };
  const captions = ['Rộng', 'Sâu', 'Cao'];
  return (
    <div className="grid min-w-0 items-start gap-6 md:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <Counter text="Người đi, kể cả lái xe" value={people} min={1} max={7} change={setPeople} />
        <div className="h-px bg-slate-200" />
        {bags.map((b, i) => (
          <Counter
            key={b.name}
            text={b.name}
            value={b.count}
            max={Math.min(i === 2 ? 1 : 6, 6 - count + b.count)}
            change={(n) => change(i, 'count', n)}
          />
        ))}
        <details className="rounded-xl border border-slate-200 px-3 py-2.5">
          <summary className="cursor-pointer text-sm font-bold text-brand-700">
            Sửa kích thước từng loại (cm)
          </summary>
          <p className="mt-2 text-sm text-slate-600">
            Đo cả bánh và tay cầm. Các kiện cùng loại dùng chung số đo khi đặt nằm.
          </p>
          {bags.map((b, i) => (
            <fieldset key={i} className="mt-3 grid min-w-0 grid-cols-3 gap-2 text-sm">
              <legend className="mb-1 font-bold">{b.name}</legend>
              {(['width', 'depth', 'height'] as const).map((key, k) => (
                <label key={key}>
                  {captions[k]}
                  <input
                    className={input}
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="250"
                    value={b[key] || ''}
                    onChange={(e) => change(i, key, Number(e.target.value))}
                  />
                </label>
              ))}
            </fieldset>
          ))}
        </details>
        <p className="text-sm leading-5 text-slate-600">
          Tối đa 6 kiện, xếp một lớp. Số đo ban đầu là ví dụ, hãy sửa theo hành lý của bạn.
        </p>
      </div>
      <div className="min-w-0 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
        {plan && plans ? (
          <>
            <div aria-live="polite">
              <div className="flex items-center gap-2 text-sm font-semibold text-teal-800">
                <Ruler size={17} />
                Khoảng trống cần có
              </div>
              <strong className="mt-1 block text-2xl tracking-tight">
                {plan.width} × {plan.depth} × {plan.height} cm
              </strong>
              <p className="text-sm text-slate-600">Rộng × sâu × cao · Chưa tính khe hở</p>
            </div>
            <svg
              viewBox={`0 0 ${plan.width} ${plan.depth}`}
              role="img"
              aria-label={'Sơ đồ ' + count + ' kiện nhìn từ trên xuống'}
              className="my-4 h-40 w-full"
            >
              {plan.tiles.map(({ x, y, w, d, i }, j) => (
                <g key={j}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={d}
                    fill={colors[i]}
                    rx={Math.min(w, d) * 0.1}
                    stroke="#f8fafc"
                    strokeWidth=".9"
                  />
                  <text
                    x={x + w / 2}
                    y={y + d / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={Math.min(w, d) * 0.24}
                    fontWeight="bold"
                    fill="white"
                  >
                    {['Cabin', 'Lớn', 'Đẩy'][i]}
                  </text>
                </g>
              ))}
            </svg>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span>
                Cách {choice + 1}/{plans.length}
              </span>
              {plans.length > 1 && (
                <button
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-bold text-brand-700"
                  onClick={() => setChoice((choice + 1) % plans.length)}
                >
                  Đổi cách xếp
                </button>
              )}
            </div>
            <details className="mt-2 border-t border-slate-200 pt-3">
              <summary className="cursor-pointer text-sm font-semibold">Đã đo cốp? Nhập để đối chiếu</summary>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {space.map((val, i) => (
                  <label key={i} className="text-sm">
                    {captions[i]} (cm)
                    <input
                      className={input}
                      min="1"
                      max="500"
                      type="number"
                      value={val}
                      onChange={(e) => setSpace(space.map((s, j) => (i === j ? e.target.value : s)))}
                    />
                  </label>
                ))}
              </div>
              <div className="mt-2 text-sm" aria-live="polite">
                {!measured ? (
                  'Nhập ba số đo từ 1 đến 500 cm ở phần hẹp nhất.'
                ) : fits < 0 ? (
                  'Chưa tìm thấy cách xếp trong khoảng đã nhập. Thử giảm đồ hoặc hỏi cấu hình ghế khác.'
                ) : (
                  <>
                    Cách {fits + 1} nằm trong khung chữ nhật đã nhập. Cần thử cửa cốp, hốc bánh và khoảng hở
                    thực tế.
                    {choice !== fits && (
                      <button
                        className="block min-h-11 font-bold text-teal-800 underline"
                        onClick={() => setChoice(fits)}
                      >
                        Xem cách {fits + 1}
                      </button>
                    )}
                  </>
                )}
              </div>
            </details>
          </>
        ) : (
          <p role="status">
            {count
              ? 'Nhập kích thước nguyên từ 1 đến 250 cm cho từng kiện đã chọn.'
              : 'Chọn hành lý để xem sơ đồ xếp.'}
          </p>
        )}
      </div>
    </div>
  );
}
