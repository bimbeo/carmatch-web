import { useState, type FormEvent } from 'react';
import {
  lunarLabels, tetDateLabel, tetDayLabel, tetPickupAreas, tetRentalCampaign, tetRentalPresets,
  type TetRentalSelection,
} from '@/data/tetRentalCampaign';
import { vietnamDateTime } from '@/data/tetRentalDates.mjs';

const { days, peak, newYear } = tetRentalCampaign;
const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const leadingDays = (new Date(days[0][0] + 'T00:00:00Z').getUTCDay() + 6) % 7;
const times = Array.from({ length: 48 }, (_, index) => {
  return `${String(Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`;
});

interface Props {
  selection: TetRentalSelection;
  activePreset: string;
  today: string;
  error: string;
  onChange: (change: Partial<TetRentalSelection>) => void;
  onPreset: (preset: typeof tetRentalPresets[number]) => void;
  onSearch: (event: FormEvent) => void;
}

function RentalTime({ label, date, time, min, onDate, onTime }: {
  label: string; date: string; time: string; min: string;
  onDate: (date: string) => void; onTime: (time: string) => void;
}) {
  return (
    <div className="tet-field">
      <div className="tet-datepair">
        <label>{label}<input type="date" lang="vi-VN" min={min} value={date} onChange={(event) => onDate(event.target.value)} required /></label>
        <label>Giờ<select value={time} onChange={(event) => onTime(event.target.value)} aria-label={label === 'Nhận xe' ? 'Giờ nhận' : 'Giờ trả'}>{times.map((value) => <option key={value}>{value}</option>)}</select></label>
      </div>
      {date && <small>{tetDateLabel(date)}</small>}
    </div>
  );
}

export default function TetRentalCalendar({ selection, activePreset, today, error, onChange, onPreset, onSearch }: Props) {
  const [choosingReturn, setChoosingReturn] = useState(false);
  const { pickup, pickupTime, returnDate, returnTime, area, passengers } = selection;
  const from = vietnamDateTime(pickup, pickupTime);
  const to = vietnamDateTime(returnDate, returnTime);
  const minutes = from && to && to > from ? (+to - +from) / 60_000 : 0;
  const duration = [Math.floor(minutes / 1440) && `${Math.floor(minutes / 1440)} ngày`,
    Math.floor(minutes % 1440 / 60) && `${Math.floor(minutes % 1440 / 60)} giờ`,
    minutes % 60 && `${minutes % 60} phút`].filter(Boolean).join(' ');

  function chooseDay(date: string) {
    if (choosingReturn && date >= pickup) {
      onChange({ returnDate: date });
      setChoosingReturn(false);
    } else {
      onChange({ pickup: date, returnDate: '' });
      setChoosingReturn(true);
    }
  }

  return (
    <div className="tet-planner-layout">
      <form className="tet-panel tet-search" id="tim-xe" onSubmit={onSearch} noValidate>
        <h3>Tìm xe cho kỳ nghỉ Tết</h3>
        <p className="tet-intro"><a href="#calendar">Chọn nhanh lịch 7 hoặc 10 ngày</a> hoặc nhập ngày riêng.</p>
        <label className="tet-field">Khu vực nhận xe
          <select value={area} onChange={(event) => onChange({ area: event.target.value })}>
            {tetPickupAreas.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <RentalTime label="Nhận xe" date={pickup} time={pickupTime} min={today}
          onDate={(date) => { setChoosingReturn(false); onChange({ pickup: date }); }} onTime={(time) => onChange({ pickupTime: time })} />
        <RentalTime label="Trả xe" date={returnDate} time={returnTime} min={pickup > today ? pickup : today}
          onDate={(date) => { setChoosingReturn(false); onChange({ returnDate: date }); }} onTime={(time) => onChange({ returnTime: time })} />
        <label className="tet-field">Số người, kể cả người lái
          <select value={passengers} onChange={(event) => onChange({ passengers: Number(event.target.value) })}>
            {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>{count === 8 ? '8+' : count} người</option>
            ))}
          </select>
        </label>
        <a className="tet-btn" href="#booking">Gửi lịch nhận báo giá →</a>
        <button className="tet-btn tet-btn-outline" type="submit">Xem xe phù hợp</button>
        {error ? <p className="tet-error" role="alert">{error}</p> : <p className="tet-hint">Bạn có thể đổi xe mà không cần nhập lại lịch. Giờ nhận và trả theo giờ Việt Nam.</p>}
      </form>
      <div className="tet-panel tet-calendar" id="calendar">
        <div className="tet-calendar-head">
          <h3>27/01 – 15/02/2027</h3>
          <span aria-live="polite">{choosingReturn ? 'Chọn ngày trả xe' : 'Chạm để chọn ngày nhận xe'}</span>
        </div>
        <div className="tet-pills" aria-label="Lịch thuê gợi ý">
          {tetRentalPresets.map((preset) => (
            <button className="tet-pill" disabled={Boolean(today && preset.pickup < today)} type="button" key={preset.label}
              aria-pressed={activePreset ? activePreset === preset.label : pickup === preset.pickup && returnDate === preset.returnDate} onClick={() => { setChoosingReturn(false); onPreset(preset); }}>{preset.label}</button>
          ))}
        </div>
        <p className="tet-hint">Tính cả ngày nhận và ngày trả. Số ngày tính tiền theo báo giá của từng xe.</p>
        <div className="tet-days" aria-label="Lịch Tết âm dương">
          {weekdays.map((day) => <span className="tet-weekday" key={day}>{day}</span>)}
          {Array.from({ length: leadingDays }, (_, index) => <span key={index} aria-hidden="true" />)}
          {days.map(([date, lunar]) => {
            const edge = date === pickup || date === returnDate;
            const inRange = date > pickup && Boolean(pickup && returnDate) && date < returnDate;
            const holiday = date >= peak[0] && date <= peak[1];
            return (
              <button key={date} className="tet-day" type="button" data-holiday={holiday} data-edge={edge}
                disabled={Boolean(today && date < today)} aria-pressed={edge || inRange}
                aria-label={`${tetDayLabel(date)} · ${lunar}${date === newYear ? ' Tết' : ''}${edge ? date === pickup ? ' · Nhận xe' : ' · Trả xe' : ''}`}
                onClick={() => chooseDay(date)}>
                <strong>{date.slice(8)}/{date.slice(5, 7)}</strong><span>{lunar}</span>
              </button>
            );
          })}
        </div>
        <div className="tet-legend">
          <span><i /> Khoảng ngày đang chọn</span><span><i /> Mốc Tết: 28 Chạp – mùng 5</span>
        </div>
        <dl className="tet-calendar-selection">
          <div><dt>Nhận xe</dt><dd>{pickup ? `${tetDayLabel(pickup).slice(0, 5)}${lunarLabels.has(pickup) ? ` · ${lunarLabels.get(pickup)}` : ''}` : '—'}</dd></div>
          <div><dt>Trả xe</dt><dd>{returnDate ? `${tetDayLabel(returnDate).slice(0, 5)}${lunarLabels.has(returnDate) ? ` · ${lunarLabels.get(returnDate)}` : ''}` : '—'}</dd></div>
          <div><dt>Thời lượng</dt><dd>{duration || '—'}</dd></div>
        </dl>
      </div>
    </div>
  );
}
