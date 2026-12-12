'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Moon, Sun, Sunset } from 'lucide-react';

export interface SlotOption {
  id: string;
  date: string;
  time: string;
  capacity: number;
  remaining: number;
}

export interface TimePreference {
  id: 'afternoon' | 'sunset' | 'evening' | 'flexible';
  label: string;
  preferredTime: string;
}

export const TIME_PREFERENCES: readonly TimePreference[] = [
  { id: 'afternoon', label: 'Afternoon', preferredTime: '15:00' },
  { id: 'sunset', label: 'Around sunset', preferredTime: '16:00' },
  { id: 'evening', label: 'Evening', preferredTime: '16:00' },
  { id: 'flexible', label: "I'm flexible", preferredTime: '10:00' },
] as const;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function formatDisplayDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function formatAriaDate(year: number, monthIndex: number, day: number): string {
  return `${day} ${MONTH_NAMES[monthIndex]} ${year}`;
}

function getLocalTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function renderTimeIcon(id: TimePreference['id']) {
  const cls = 'h-5 w-5';
  switch (id) {
    case 'afternoon':
      return <Sun className={cls} aria-hidden="true" />;
    case 'sunset':
      return <Sunset className={cls} aria-hidden="true" />;
    case 'evening':
      return <Moon className={cls} aria-hidden="true" />;
    case 'flexible':
      return <Clock className={cls} aria-hidden="true" />;
  }
}

interface BookingDateTimePickerProps {
  slots: SlotOption[];
  selectedDate: string;
  timeChoice: TimePreference['id'];
  selectedSlot: SlotOption | undefined;
  onSelectDate: (isoDate: string) => void;
  onSelectTimeChoice: (choice: TimePreference['id']) => void;
}

export default function BookingDateTimePicker({
  slots,
  selectedDate,
  timeChoice,
  selectedSlot,
  onSelectDate,
  onSelectTimeChoice,
}: BookingDateTimePickerProps) {
  const todayIso = useMemo(() => getLocalTodayIso(), []);

  const initialParts = useMemo(() => {
    const base = selectedDate || slots[0]?.date || todayIso;
    const [y, m] = base.split('-').map(Number);
    return {
      year: y || new Date().getFullYear(),
      month: (m ? m - 1 : new Date().getMonth()),
    };
  }, [selectedDate, slots, todayIso]);

  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);

  const availableDates = useMemo(() => {
    const map = new Map<string, SlotOption[]>();
    for (const s of slots) {
      if (s.remaining <= 0) continue;
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, [slots]);

  const sortedAvailableDateList = useMemo(
    () => Array.from(availableDates.keys()).sort(),
    [availableDates]
  );

  const [minYear, minMonth] = useMemo(() => {
    const [y, m] = todayIso.split('-').map(Number);
    return [y, m - 1];
  }, [todayIso]);

  const yearOptions = useMemo(() => {
    const base = minYear;
    const maxFromSlots = sortedAvailableDateList.length
      ? Number(sortedAvailableDateList[sortedAvailableDateList.length - 1].slice(0, 4))
      : base;
    const endYear = Math.max(base + 2, maxFromSlots);
    const list: number[] = [];
    for (let y = base; y <= endYear; y++) list.push(y);
    return list;
  }, [minYear, sortedAvailableDateList]);

  const canGoPrev = viewYear > minYear || (viewYear === minYear && viewMonth > minMonth);
  const maxYear = yearOptions[yearOptions.length - 1];
  const canGoNext = viewYear < maxYear || viewMonth < 11;

  function stepMonth(delta: number) {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    if (nextYear < minYear || (nextYear === minYear && nextMonth < minMonth)) return;
    if (nextYear > maxYear) return;
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  }

  function pickDate(isoDate: string) {
    const [y, m] = isoDate.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    onSelectDate(isoDate);
  }

  const tomorrowIso = useMemo(() => {
    const [y, m, d] = todayIso.split('-').map(Number);
    const dt = new Date(y, m - 1, d + 1);
    return toIsoDate(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }, [todayIso]);

  const weekendIso = useMemo(() => {
    const [y, m, d] = todayIso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayOfWeek = dt.getDay(); // 0=Sun, 6=Sat
    if (dayOfWeek === 6 || dayOfWeek === 0) {
      if (availableDates.has(todayIso)) return todayIso;
    }
    const daysUntilSat = (6 - dayOfWeek + 7) % 7;
    const sat = new Date(y, m - 1, d + daysUntilSat);
    const satIso = toIsoDate(sat.getFullYear(), sat.getMonth(), sat.getDate());
    if (availableDates.has(satIso)) return satIso;
    const sun = new Date(y, m - 1, d + daysUntilSat + 1);
    const sunIso = toIsoDate(sun.getFullYear(), sun.getMonth(), sun.getDate());
    if (availableDates.has(sunIso)) return sunIso;
    return sortedAvailableDateList[0] ?? '';
  }, [todayIso, availableDates, sortedAvailableDateList]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const leadingBlanks = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  return (
    <div className="space-y-7">
      {/* Operating Date Calendar — matches original solariseasafari.ae booking flow */}
      <section aria-label="Preferred date" className="rounded-xl border border-navy/15 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label="Previous month"
            disabled={!canGoPrev}
            onClick={() => stepMonth(-1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:border-navy hover:bg-mist disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3">
            <select
              aria-label="Month"
              value={viewMonth}
              onChange={e => setViewMonth(Number(e.target.value))}
              className="cursor-pointer bg-transparent py-1 pr-1 text-sm font-semibold text-navy focus:outline-none"
            >
              {MONTH_NAMES.map((name, idx) => {
                const disabled = viewYear === minYear && idx < minMonth;
                return (
                  <option key={name} value={idx} disabled={disabled}>
                    {name}
                  </option>
                );
              })}
            </select>

            <select
              aria-label="Year"
              value={viewYear}
              onChange={e => {
                const nextY = Number(e.target.value);
                setViewYear(nextY);
                if (nextY === minYear && viewMonth < minMonth) {
                  setViewMonth(minMonth);
                }
              }}
              className="cursor-pointer bg-transparent py-1 pr-1 text-sm font-semibold text-navy tabular-nums focus:outline-none"
            >
              {yearOptions.map(y => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-label="Next month"
            disabled={!canGoNext}
            onClick={() => stepMonth(1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:border-navy hover:bg-mist disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div aria-hidden="true" className="mt-5 grid grid-cols-7 text-center text-xs font-medium text-navy/50">
          {WEEKDAYS.map(day => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-center">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <span key={`blank-${i}`} aria-hidden="true" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const iso = toIsoDate(viewYear, viewMonth, day);
            const isPast = iso < todayIso;
            const isAvailable = !isPast && availableDates.has(iso);
            const isToday = iso === todayIso;
            const isSelected = iso === selectedDate;

            return (
              <div key={iso} className="flex items-center justify-center">
                <button
                  type="button"
                  disabled={!isAvailable}
                  aria-label={formatAriaDate(viewYear, viewMonth, day)}
                  aria-pressed={isSelected}
                  onClick={() => pickDate(iso)}
                  className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ocean ${
                    isSelected
                      ? 'bg-navy font-semibold text-white'
                      : !isAvailable
                        ? 'cursor-not-allowed text-navy/25'
                        : isToday
                          ? 'border border-ocean font-semibold text-navy hover:bg-mist'
                          : 'font-medium text-navy hover:bg-mist'
                  }`}
                >
                  <span>{day}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 h-1 w-1 rounded-full bg-ocean"
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-navy/10 pt-4">
          <button
            type="button"
            disabled={!availableDates.has(tomorrowIso)}
            onClick={() => pickDate(tomorrowIso)}
            className="rounded-full border border-navy/20 px-4 py-1.5 text-xs font-medium text-navy transition-colors hover:border-navy hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
          >
            Tomorrow
          </button>
          <button
            type="button"
            disabled={!weekendIso || !availableDates.has(weekendIso)}
            onClick={() => weekendIso && pickDate(weekendIso)}
            className="rounded-full border border-navy/20 px-4 py-1.5 text-xs font-medium text-navy transition-colors hover:border-navy hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
          >
            This weekend
          </button>
        </div>

        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between rounded-xl bg-mist px-4 py-3 text-sm"
        >
          <span className="text-navy/70">Your selected date</span>
          <strong dir="ltr" className="font-semibold text-navy tabular-nums">
            {formatDisplayDate(selectedDate)}
          </strong>
        </div>

        <p className="mt-3 text-xs text-navy/55">
          Select an available date from the live schedule.
        </p>
      </section>

      {/* Time Selection Feature — matches original solariseasafari.ae 4-card selector */}
      <fieldset className="space-y-3">
        <legend className="text-xs font-semibold tracking-[0.12em] text-navy/75 uppercase">
          A time that suits you *
        </legend>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TIME_PREFERENCES.map(option => {
            const isSelected = timeChoice === option.id;
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-center transition-colors ${
                  isSelected
                    ? 'border-navy bg-mist text-navy'
                    : 'border-navy/15 bg-white text-navy/75 hover:border-navy/40 hover:text-navy'
                }`}
              >
                <input
                  type="radio"
                  name="timeChoice"
                  value={option.id}
                  checked={isSelected}
                  onChange={() => onSelectTimeChoice(option.id)}
                  className="sr-only"
                />
                <span className={isSelected ? 'text-ocean' : 'text-navy/60'}>
                  {renderTimeIcon(option.id)}
                </span>
                <b className="text-xs font-semibold sm:text-[13px]">{option.label}</b>
              </label>
            );
          })}
        </div>

        {selectedSlot && (
          <p className="text-xs text-navy/60 tabular-nums">
            Assigned check-in slot: <span className="font-semibold text-navy">{selectedSlot.time} GST</span> · {selectedSlot.remaining} places left
          </p>
        )}
      </fieldset>
    </div>
  );
}
