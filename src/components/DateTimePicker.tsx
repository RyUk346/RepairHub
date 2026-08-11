'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { addDays, format, isSameDay, isToday, isTomorrow, startOfDay } from 'date-fns';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';

type DateTimePickerProps = {
  /** Currently selected moment, or null when nothing is chosen yet. */
  value: Date | null;
  onChange: (value: Date | null) => void;
  /** Earliest bookable moment. Slots before this are hidden. */
  minDate?: Date;
  /** How far ahead bookings are accepted. */
  daysAhead?: number;
  /** Times the provider is already committed to, from the API. */
  bookedSlots?: Date[];
  /** True while those slots are still loading. */
  loadingSlots?: boolean;
};

type SlotGroup = {
  key: string;
  label: string;
  Icon: React.ElementType;
  /** Hours in 24h form. */
  hours: number[];
};

/**
 * Slots are fixed rather than free-form, because the API rejects a booking on
 * a time the provider already holds. Offering a known grid lets us grey out
 * the taken ones up front instead of failing on submit.
 */
const SLOT_GROUPS: SlotGroup[] = [
  { key: 'morning', label: 'Morning', Icon: Sunrise, hours: [8, 9, 10, 11] },
  { key: 'afternoon', label: 'Afternoon', Icon: Sun, hours: [12, 13, 14, 15, 16] },
  { key: 'evening', label: 'Evening', Icon: Moon, hours: [17, 18, 19, 20] },
];

const ALL_HOURS = SLOT_GROUPS.flatMap((group) => group.hours);

const formatHour = (hour: number): string => {
  const suffix = hour < 12 ? 'AM' : 'PM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:00 ${suffix}`;
};

const dayLabel = (date: Date): string => {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEE d MMM');
};

export default function DateTimePicker({
  value,
  onChange,
  minDate,
  daysAhead = 60,
  bookedSlots = [],
  loadingSlots = false,
}: DateTimePickerProps) {
  const earliest = useMemo(() => minDate ?? new Date(Date.now() + 60 * 60 * 1000), [minDate]);
  const today = useMemo(() => startOfDay(new Date()), []);
  const lastDay = useMemo(() => addDays(today, daysAhead), [today, daysAhead]);

  const [selectedDay, setSelectedDay] = useState<Date | undefined>(
    value ? startOfDay(value) : undefined,
  );
  const [takenNotice, setTakenNotice] = useState(false);

  /** Booked times as epoch millis — an O(1) lookup per slot button. */
  const bookedTimes = useMemo(
    () => new Set(bookedSlots.map((slot) => slot.getTime())),
    [bookedSlots],
  );

  /**
   * The chosen slot can stop being valid while the form is open — someone else
   * books it, or the booked-slot list arrives after the selection was made.
   * Drop it so the customer can never submit a booking the API will reject.
   */
  useEffect(() => {
    if (!value) return;
    const isBooked = bookedTimes.has(value.getTime());
    if (isBooked || value.getTime() <= earliest.getTime()) {
      setTakenNotice(isBooked);
      onChange(null);
    }
  }, [value, bookedTimes, earliest, onChange]);

  const quickDays = useMemo(() => [today, addDays(today, 1), addDays(today, 2)], [today]);

  const slotFor = (day: Date, hour: number): Date => {
    const slot = new Date(day);
    slot.setHours(hour, 0, 0, 0);
    return slot;
  };

  /** Slots still in the future for this day, split into open and taken. */
  const dayAvailability = (day: Date) => {
    const upcoming = ALL_HOURS.filter((hour) => slotFor(day, hour).getTime() > earliest.getTime());
    const open = upcoming.filter((hour) => !bookedTimes.has(slotFor(day, hour).getTime()));
    return { total: upcoming.length, open: open.length, booked: upcoming.length - open.length };
  };

  /** Days inside the window where every remaining slot is taken. */
  const fullyBookedDays = useMemo(() => {
    if (bookedTimes.size === 0) return [];

    const days: Date[] = [];
    for (let i = 0; i <= daysAhead; i += 1) {
      const day = addDays(today, i);
      const { total, open } = dayAvailability(day);
      if (total > 0 && open === 0) days.push(day);
    }
    return days;
    // dayAvailability closes over bookedTimes and earliest, both listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookedTimes, earliest, today, daysAhead]);

  const pickDay = (day: Date | undefined) => {
    if (!day) return;
    setSelectedDay(startOfDay(day));

    // Carry the chosen hour to the new day, but only if it is still bookable.
    if (value) {
      const moved = slotFor(day, value.getHours());
      const usable = moved.getTime() > earliest.getTime() && !bookedTimes.has(moved.getTime());
      onChange(usable ? moved : null);
    }
  };

  const summary = selectedDay ? dayAvailability(selectedDay) : null;

  // The effect above clears an invalid selection, but effects do not run during
  // SSR — deriving this here too means the markup never shows a booked slot as
  // confirmed, not even for the first paint.
  const valueIsBooked = value !== null && bookedTimes.has(value.getTime());

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink-200">
      {/* ── Quick day shortcuts ─────────────────────────── */}
      <div className="flex gap-2 border-b border-ink-100 bg-ink-50/70 p-3">
        {quickDays.map((day) => {
          const active = selectedDay && isSameDay(selectedDay, day);
          const { total, open } = dayAvailability(day);
          const full = total > 0 && open === 0;

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => pickDay(day)}
              className={`flex-1 rounded-xl px-3 py-2 text-center transition ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-ink-700 ring-1 ring-inset ring-ink-200 hover:ring-brand-300'
              }`}
            >
              <span className="block text-xs font-semibold">{dayLabel(day)}</span>
              <span
                className={`block text-[11px] ${
                  active ? 'text-brand-100' : full ? 'text-rose-500' : 'text-ink-400'
                }`}
              >
                {full ? 'Fully booked' : format(day, 'd MMM')}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Calendar ────────────────────────────────────── */}
      <div className="p-3">
        <DayPicker
          mode="single"
          selected={selectedDay}
          onSelect={pickDay}
          startMonth={today}
          endMonth={lastDay}
          disabled={{ before: today, after: lastDay }}
          modifiers={{ fullyBooked: fullyBookedDays }}
          modifiersClassNames={{
            fullyBooked:
              '[&_button]:text-ink-400 [&_button]:line-through [&_button]:decoration-rose-400',
          }}
          showOutsideDays
          className="rdp-repairhub"
          classNames={{
            months: 'flex flex-col',
            month: 'w-full space-y-3',
            month_caption: 'flex items-center justify-center h-9',
            caption_label: 'font-display text-sm font-semibold text-ink-900',
            nav: 'flex items-center justify-between absolute inset-x-1 top-1 z-10',
            button_previous:
              'grid h-8 w-8 place-items-center rounded-lg text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30 disabled:hover:bg-transparent',
            button_next:
              'grid h-8 w-8 place-items-center rounded-lg text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30 disabled:hover:bg-transparent',
            month_grid: 'w-full border-collapse',
            weekdays: 'flex',
            weekday: 'flex-1 text-[11px] font-semibold uppercase tracking-wide text-ink-400 pb-1.5',
            week: 'flex w-full',
            day: 'flex-1 p-0.5 text-center',
            day_button:
              'mx-auto grid h-9 w-9 place-items-center rounded-lg text-sm text-ink-700 transition hover:bg-brand-50 hover:text-brand-700',
            selected:
              '[&_button]:bg-brand-600 [&_button]:text-white [&_button]:font-semibold [&_button]:shadow-sm [&_button]:hover:bg-brand-700 [&_button]:hover:text-white',
            today:
              '[&_button]:font-bold [&_button]:text-brand-700 [&_button]:ring-1 [&_button]:ring-inset [&_button]:ring-brand-200',
            outside: '[&_button]:text-ink-300',
            disabled: '[&_button]:text-ink-300 [&_button]:line-through [&_button]:pointer-events-none',
            hidden: 'invisible',
          }}
          components={{
            Chevron: ({ orientation }) =>
              orientation === 'left' ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              ),
          }}
        />
      </div>

      {/* ── Time slots ──────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {selectedDay && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink-100"
          >
            <div className="space-y-4 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink-800">
                  <Clock className="h-4 w-4 text-brand-600" />
                  Pick a time on {dayLabel(selectedDay)}
                </p>
                <span className="shrink-0 text-xs text-ink-400">
                  {loadingSlots
                    ? 'Checking…'
                    : `${summary?.open ?? 0} of ${summary?.total ?? 0} free`}
                </span>
              </div>

              {takenNotice && (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                  That time was booked by someone else. Please pick another slot.
                </p>
              )}

              {summary && summary.total === 0 ? (
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">
                  No slots left on this day. Try tomorrow or a later date.
                </p>
              ) : summary && summary.open === 0 ? (
                <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-inset ring-rose-200">
                  This provider is fully booked on {dayLabel(selectedDay)}. Please choose another day.
                </p>
              ) : (
                SLOT_GROUPS.map((group) => {
                  const slots = group.hours.filter(
                    (hour) => slotFor(selectedDay, hour).getTime() > earliest.getTime(),
                  );
                  if (slots.length === 0) return null;

                  return (
                    <div key={group.key}>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-400">
                        <group.Icon className="h-3.5 w-3.5" /> {group.label}
                      </p>

                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {slots.map((hour) => {
                          const slot = slotFor(selectedDay, hour);
                          const booked = bookedTimes.has(slot.getTime());
                          const active = !booked && value !== null && value.getTime() === slot.getTime();

                          if (booked) {
                            return (
                              <div key={hour} className="group relative">
                                <button
                                  type="button"
                                  disabled
                                  aria-disabled="true"
                                  title="Already booked"
                                  className="w-full cursor-not-allowed rounded-xl bg-ink-100 px-2 py-2 text-xs font-medium text-ink-400 line-through ring-1 ring-inset ring-ink-200"
                                >
                                  {formatHour(hour)}
                                </button>

                                {/* Hover hint — `title` above covers keyboard and touch. */}
                                <span
                                  role="tooltip"
                                  className="pointer-events-none absolute -top-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1
                                             whitespace-nowrap rounded-lg bg-ink-900 px-2 py-1 text-[11px] font-medium text-white
                                             opacity-0 shadow-lift transition-opacity duration-150 group-hover:opacity-100"
                                >
                                  <Lock className="h-3 w-3" /> Already booked
                                </span>
                              </div>
                            );
                          }

                          return (
                            <button
                              key={hour}
                              type="button"
                              onClick={() => {
                                setTakenNotice(false);
                                onChange(active ? null : slot);
                              }}
                              aria-pressed={active}
                              className={`rounded-xl px-2 py-2 text-xs font-medium transition ${
                                active
                                  ? 'bg-brand-600 text-white shadow-sm'
                                  : 'bg-white text-ink-700 ring-1 ring-inset ring-ink-200 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-300'
                              }`}
                            >
                              {formatHour(hour)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Legend, only once something is actually taken */}
              {summary && summary.booked > 0 && summary.open > 0 && (
                <p className="flex items-center gap-1.5 pt-1 text-[11px] text-ink-400">
                  <span className="inline-block h-3 w-3 rounded bg-ink-100 ring-1 ring-inset ring-ink-200" />
                  Struck-through times are already booked
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Confirmation footer ─────────────────────────── */}
      <AnimatePresence initial={false}>
        {value && !valueIsBooked && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink-100 bg-emerald-50"
          >
            <div className="flex items-center gap-2.5 px-4 py-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <p className="text-sm font-medium text-emerald-900">
                {format(value, "EEEE d MMMM 'at' h:mm a")}
              </p>
              <button
                type="button"
                onClick={() => onChange(null)}
                className="ml-auto text-xs font-medium text-emerald-700 underline-offset-2 hover:underline"
              >
                Change
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt before anything is chosen */}
      {!selectedDay && (
        <div className="flex items-center gap-2 border-t border-ink-100 px-4 py-3 text-sm text-ink-500">
          <CalendarDays className="h-4 w-4 text-ink-400" />
          Choose a day to see available times.
        </div>
      )}
    </div>
  );
}
