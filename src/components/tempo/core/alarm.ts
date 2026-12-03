import type { Alarm, AlarmRepeat } from './types'
import { MINUTE_MS, parseTimeOfDay } from './time'

/**
 * Alarm scheduling.
 *
 * Every alarm carries an absolute `nextFireAt` instant rather than being
 * matched against the current clock each tick. That is what lets a machine
 * that slept through 03:00 work out, on wake, exactly what it missed.
 */

/**
 * How late an alarm may be and still ring. Waking the laptop at lunchtime
 * should not set off the 07:00 alarm — but a lid opened two minutes late
 * should still get it.
 */
export const DEFAULT_MISSED_GRACE_MS = 5 * MINUTE_MS

export const DEFAULT_SNOOZE_MINUTES = 9

/** Days to scan forward when hunting for the next matching weekday. */
const SEARCH_DAYS = 7

export function isWeekdayRepeat(repeat: AlarmRepeat): repeat is number[] {
  return Array.isArray(repeat)
}

/**
 * The next instant this alarm should fire, strictly after `from`.
 * Returns null when the alarm can never fire — a malformed time, or a
 * custom repeat with no weekdays selected.
 */
export function nextOccurrence(
  alarm: Pick<Alarm, 'time' | 'repeat'>,
  from: number
): number | null {
  const parsed = parseTimeOfDay(alarm.time)
  if (!parsed) return null

  const { repeat } = alarm
  if (isWeekdayRepeat(repeat) && repeat.length === 0) return null

  const base = new Date(from)

  // Constructing a local Date per candidate day lets the platform resolve
  // month rollovers and daylight-saving shifts for us.
  for (let dayOffset = 0; dayOffset <= SEARCH_DAYS; dayOffset++) {
    const candidate = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + dayOffset,
      parsed.hours,
      parsed.minutes,
      0,
      0
    )

    const time = candidate.getTime()
    if (time <= from) continue
    if (isWeekdayRepeat(repeat) && !repeat.includes(candidate.getDay())) continue

    return time
  }

  return null
}

export interface CreateAlarmInput {
  time: string
  label?: string
  repeat?: AlarmRepeat
  enabled?: boolean
}

export function createAlarm(input: CreateAlarmInput, now: number): Alarm {
  const base = {
    id: crypto.randomUUID(),
    time: input.time,
    label: input.label,
    repeat: input.repeat ?? 'none',
    enabled: input.enabled ?? true
  }

  return { ...base, nextFireAt: base.enabled ? nextOccurrence(base, now) : null }
}

/** Recomputes `nextFireAt` after any change that could move the schedule. */
export function rescheduleAlarm(alarm: Alarm, now: number): Alarm {
  const nextFireAt = alarm.enabled ? nextOccurrence(alarm, now) : null
  return nextFireAt === alarm.nextFireAt ? alarm : { ...alarm, nextFireAt }
}

export interface AlarmSweep {
  /** Due recently enough to ring. */
  fired: Alarm[]
  /** Due, but so stale that ringing would be noise — silently rescheduled. */
  missed: Alarm[]
  /** The full list, with schedules brought up to date. */
  alarms: Alarm[]
}

/**
 * Brings the whole alarm list up to date against `now` and reports what came
 * due. Safe to call on any cadence — once a second in normal running, or once
 * on wake after an arbitrarily long suspend.
 */
export function sweepAlarms(
  alarms: Alarm[],
  now: number,
  graceMs: number = DEFAULT_MISSED_GRACE_MS
): AlarmSweep {
  const fired: Alarm[] = []
  const missed: Alarm[] = []

  const updated = alarms.map((alarm) => {
    if (!alarm.enabled) {
      return alarm.nextFireAt === null ? alarm : { ...alarm, nextFireAt: null }
    }

    const scheduled = alarm.nextFireAt ?? nextOccurrence(alarm, now)
    if (scheduled === null) {
      return alarm.nextFireAt === null ? alarm : { ...alarm, nextFireAt: null }
    }

    if (scheduled > now) {
      return alarm.nextFireAt === scheduled ? alarm : { ...alarm, nextFireAt: scheduled }
    }

    // Due. Decide whether it still deserves to ring, then move it along.
    if (now - scheduled <= graceMs) {
      fired.push(alarm)
    } else {
      missed.push(alarm)
    }

    // A one-shot alarm has done its job and switches itself off.
    if (alarm.repeat === 'none') {
      return { ...alarm, enabled: false, nextFireAt: null }
    }

    return { ...alarm, nextFireAt: nextOccurrence(alarm, now) }
  })

  return { fired, missed, alarms: updated }
}

/** The soonest upcoming alarm, or null when nothing is scheduled. */
export function nextScheduledAlarm(alarms: Alarm[]): Alarm | null {
  return alarms.reduce<Alarm | null>((soonest, alarm) => {
    if (!alarm.enabled || alarm.nextFireAt === null) return soonest
    if (!soonest || soonest.nextFireAt === null) return alarm
    return alarm.nextFireAt < soonest.nextFireAt ? alarm : soonest
  }, null)
}

/** Human-readable repeat, for the alarm list. */
export function describeRepeat(repeat: AlarmRepeat): string {
  if (repeat === 'none') return 'Once'
  if (repeat === 'daily') return 'Every day'
  if (repeat.length === 0) return 'Never'
  if (repeat.length === 7) return 'Every day'

  const sorted = [...new Set(repeat)].sort((a, b) => a - b)
  if (sorted.length === 5 && sorted.every((d) => d >= 1 && d <= 5)) return 'Weekdays'
  if (sorted.length === 2 && sorted.includes(0) && sorted.includes(6)) return 'Weekends'

  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return sorted.map((day) => labels[day] ?? '?').join(' ')
}
