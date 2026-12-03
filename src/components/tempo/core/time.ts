/**
 * Time formatting and parsing. Pure — no Electron, Node, or DOM.
 */
import type { ClockFormat } from './types'

export const SECOND_MS = 1000
export const MINUTE_MS = 60 * SECOND_MS
export const HOUR_MS = 60 * MINUTE_MS
export const DAY_MS = 24 * HOUR_MS

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Countdown display. Rounds *up*, so a timer set to 25:00 reads "25:00" for
 * the whole first second rather than flicking to 24:59 immediately.
 */
export function formatCountdown(remainingMs: number): string {
  const total = Math.max(0, Math.ceil(remainingMs / SECOND_MS))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`
}

/**
 * Stopwatch display, to hundredths. Rounds *down* — elapsed time should never
 * show a value that has not actually passed yet.
 */
export function formatStopwatch(elapsedMs: number): string {
  const total = Math.max(0, elapsedMs)
  const hours = Math.floor(total / HOUR_MS)
  const minutes = Math.floor((total % HOUR_MS) / MINUTE_MS)
  const seconds = Math.floor((total % MINUTE_MS) / SECOND_MS)
  const hundredths = Math.floor((total % SECOND_MS) / 10)

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`
    : `${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`
}

/** Splits a duration into hours, minutes and seconds, for editable inputs. */
export function splitDuration(totalSeconds: number): {
  hours: number
  minutes: number
  seconds: number
} {
  const safe = Math.max(0, Math.floor(totalSeconds))
  return {
    hours: Math.floor(safe / 3600),
    minutes: Math.floor((safe % 3600) / 60),
    seconds: safe % 60
  }
}

export interface TimeOfDay {
  hours: number
  minutes: number
}

/** Parses "HH:mm". Returns null for anything malformed or out of range. */
export function parseTimeOfDay(value: string): TimeOfDay | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null

  return { hours, minutes }
}

export function formatTimeOfDay(hours: number, minutes: number): string {
  return `${pad(hours)}:${pad(minutes)}`
}

export type Meridiem = 'AM' | 'PM'

/** Splits a 24-hour hour into its 12-hour face value and half of the day. */
export function to12Hour(hours: number): { hour: number; meridiem: Meridiem } {
  const meridiem: Meridiem = hours < 12 ? 'AM' : 'PM'
  const hour = hours % 12 === 0 ? 12 : hours % 12
  return { hour, meridiem }
}

/** The inverse of `to12Hour`. 12 AM is midnight; 12 PM is noon. */
export function from12Hour(hour: number, meridiem: Meridiem): number {
  const base = hour % 12
  return meridiem === 'AM' ? base : base + 12
}

/**
 * Wall-clock display. Alarms are always *stored* as 24-hour "HH:mm" — the
 * format setting only changes how that value is shown.
 */
export function formatWallTime(
  hours: number,
  minutes: number,
  format: ClockFormat = '24h'
): string {
  if (format === '24h') return formatTimeOfDay(hours, minutes)
  const { hour, meridiem } = to12Hour(hours)
  return `${hour}:${pad(minutes)} ${meridiem}`
}

/** Formats a stored "HH:mm". Unparseable values are passed through untouched. */
export function formatStoredTime(time: string, format: ClockFormat = '24h'): string {
  const parsed = parseTimeOfDay(time)
  return parsed ? formatWallTime(parsed.hours, parsed.minutes, format) : time
}

/** Formats an epoch instant as a wall-clock time. */
export function formatInstant(epochMs: number, format: ClockFormat = '24h'): string {
  const date = new Date(epochMs)
  return formatWallTime(date.getHours(), date.getMinutes(), format)
}

/**
 * A coarse, friendly gap description — "in 7 min", "in 3 h", "in 2 days".
 * Used for the next-alarm caption, where precision would be noise.
 */
export function formatRelative(deltaMs: number): string {
  if (deltaMs <= 0) return 'now'

  const minutes = Math.round(deltaMs / MINUTE_MS)
  if (minutes < 1) return 'in under a minute'
  if (minutes < 60) return `in ${minutes} min`

  const hours = Math.round(deltaMs / HOUR_MS)
  if (hours < 24) return `in ${hours} h`

  const days = Math.round(deltaMs / DAY_MS)
  return days === 1 ? 'tomorrow' : `in ${days} days`
}
