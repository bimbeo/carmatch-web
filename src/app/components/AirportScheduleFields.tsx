import { lazy, Suspense, useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarDays, Clock3 } from 'lucide-react';
import { AIRPORT_TIME_ZONE, airportLocalTime } from '@/data/airportTransfer.mjs';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

const Calendar = lazy(() => import('./ui/calendar').then((module) => ({ default: module.Calendar })));
const vietnamDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: AIRPORT_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});
const calendarClasses = {
  months: 'airport-calendar-months',
  month: 'airport-calendar-month',
  caption: 'airport-calendar-caption',
  caption_label: 'airport-calendar-title',
  nav: 'airport-calendar-nav',
  nav_button: 'airport-calendar-arrow',
  nav_button_previous: 'airport-calendar-prev',
  nav_button_next: 'airport-calendar-next',
  table: 'airport-calendar-table',
  head_row: 'airport-calendar-row',
  head_cell: 'airport-calendar-weekday',
  row: 'airport-calendar-row',
  cell: 'airport-calendar-cell',
  day: 'airport-calendar-day',
  day_today: 'airport-calendar-today',
  day_selected: 'airport-calendar-selected',
  day_disabled: 'airport-calendar-disabled',
  day_hidden: 'airport-calendar-hidden',
};

type ScheduleControl = {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function AirportDatePicker({ label, value, onChange, earliest, ...props }: ScheduleControl & { earliest?: string }) {
  const [open, setOpen] = useState(false);
  const today = vietnamDate.format(new Date());
  const minimum = parseISO(earliest && earliest > today ? earliest : today);
  const selected = value ? parseISO(value) : undefined;
  const choose = (day: Date) => {
    onChange(format(day, 'yyyy-MM-dd'));
    setOpen(false);
  };
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger {...props} className="airport-schedule-trigger" type="button" aria-label={label + ' · ' + (value ? format(parseISO(value), 'dd/MM/yyyy') : 'Chọn ngày')}>
      <CalendarDays aria-hidden="true" size={19} />
      <span data-empty={!value}>{value ? format(parseISO(value), 'dd/MM/yyyy') : 'Chọn ngày'}</span>
    </PopoverTrigger>
    <PopoverContent className="airport-picker airport-calendar-picker" data-airport-picker align="start"
      collisionPadding={12} aria-label={label} onOpenAutoFocus={(event) => event.preventDefault()}>
      <div className="airport-picker-shortcuts">
        {[['Hôm nay', 0], ['Ngày mai', 1]].map(([title, offset]) => {
          const date = addDays(parseISO(today), Number(offset));
          return <button type="button" key={title} disabled={date < minimum} onClick={() => choose(date)}>{title}</button>;
        })}
      </div>
      <Suspense fallback={<p role="status">Đang mở lịch…</p>}>
        <Calendar mode="single" className="airport-calendar" classNames={calendarClasses} locale={vi} weekStartsOn={1} today={parseISO(today)} selected={selected}
          defaultMonth={selected && selected >= minimum ? selected : minimum} fromMonth={minimum} toYear={2099}
          disabled={{ before: minimum }} showOutsideDays={false} initialFocus
          labels={{ labelPrevious: () => 'Tháng trước', labelNext: () => 'Tháng sau' }}
          formatters={{ formatCaption: (date) => format(date, "'Tháng' M, yyyy"), formatWeekdayName: (date) => date.getDay() === 0 ? 'CN' : 'T' + (date.getDay() + 1) }}
          onSelect={(day) => { if (day) choose(day); }} />
      </Suspense>
    </PopoverContent>
  </Popover>;
}

const shortcutHours = ['06:00', '08:00', '10:00', '13:00', '16:00', '19:00', '21:00', '23:00'];

export function AirportTimePicker({ label, value, onChange, date, earliest, ...props }: ScheduleControl & { date: string; earliest?: string | null }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const errorId = props.id + '-picker-error';
  const limit = Math.max(Date.now(), earliest ? Date.parse(earliest) : 0);
  const isPast = (time: string) => Boolean(date && Date.parse(airportLocalTime(date, time) || '') <= limit);
  function commit(time: string) {
    const digits = time.trim().match(/^(\d{1,2}):?(\d{2})$/);
    const normalized = digits ? digits[1].padStart(2, '0') + ':' + digits[2] : '';
    if (!airportLocalTime('2000-01-01', normalized)) {
      setError('Nhập giờ và phút, ví dụ 0845.');
      return;
    }
    if (isPast(normalized)) {
      setError('Chọn giờ muộn hơn hoặc đổi ngày.');
      return;
    }
    onChange(normalized);
    setOpen(false);
  }
  return <Popover open={open} onOpenChange={(next) => {
    if (next) {
      setDraft(value);
      setError('');
    }
    setOpen(next);
  }}>
    <PopoverTrigger {...props} className="airport-schedule-trigger" type="button" aria-label={label + ' · ' + (value || 'Chọn giờ')}>
      <Clock3 aria-hidden="true" size={19} />
      <span data-empty={!value}>{value || 'Chọn giờ'}</span>
    </PopoverTrigger>
    <PopoverContent className="airport-picker airport-time-picker" data-airport-picker align="end" collisionPadding={12} aria-label={label}>
      <p>Giờ Việt Nam (24 giờ)</p>
      <div className="airport-picker-shortcuts airport-time-shortcuts" role="group" aria-label="Chọn nhanh giờ">
        {shortcutHours.map((time) => <button type="button" key={time} disabled={isPast(time)} aria-pressed={value === time}
          onClick={() => commit(time)}>{time}</button>)}
      </div>
      <label htmlFor={props.id + '-manual'}>Nhập giờ khác</label>
      <div className="airport-time-manual">
        <input type="text" id={props.id + '-manual'} inputMode="numeric" autoComplete="off" maxLength={5} placeholder="Ví dụ 0845"
          value={draft} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}
          onChange={(event) => { setDraft(event.target.value); setError(''); }}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit(draft); } }} />
        <button type="button" onClick={() => commit(draft)}>Chọn giờ</button>
      </div>
      {error && <p className="airport-error" id={errorId} role="alert">{error}</p>}
    </PopoverContent>
  </Popover>;
}
