import type { TimerState } from './types'
import { SECOND_MS } from './time'

/**
 * Timer math.
 *
 * The invariant that makes this survive system sleep: while running, the only
 * authority is `endsAt`, an absolute wall-clock instant. `remainingSeconds` is
 * a *display cache* derived from it, never a counter that gets decremented.
 * A machine that sleeps for an hour therefore wakes up with the timer already
 * complete, instead of an hour behind.
 */

export const DEFAULT_DURATION_SECONDS = 25 * 60

/** Quick presets, in seconds — 5 / 10 / 25 minutes. */
export const TIMER_PRESETS = [5 * 60, 10 * 60, 25 * 60] as const

/**
 * Bounds for the manual duration editor.
 *
 * Minutes and seconds cap at 59 because they are clock positions, not
 * quantities — "99 minutes" is not a time. Longer durations are expressed by
 * the hours field, which is what makes a three-hour timer possible.
 */
export const MAX_TIMER_HOURS = 23
export const MAX_TIMER_MINUTES = 59
export const MAX_TIMER_SECONDS = 59

const clampField = (value: string, max: number): number => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) return 0
  return Math.min(max, Math.floor(parsed))
}

export const clampHoursInput = (value: string): number => clampField(value, MAX_TIMER_HOURS)

export const clampMinutesInput = (value: string): number => clampField(value, MAX_TIMER_MINUTES)

export const clampSecondsInput = (value: string): number => clampField(value, MAX_TIMER_SECONDS)

/** Turns the three editor fields into a duration in seconds. */
export function durationFromInput(hours: string, minutes: string, seconds: string): number {
  return clampHoursInput(hours) * 3600 + clampMinutesInput(minutes) * 60 + clampSecondsInput(seconds)
}

export function createTimer(durationSeconds = DEFAULT_DURATION_SECONDS): TimerState {
  const safe = Math.max(0, Math.floor(durationSeconds))
  return {
    durationSeconds: safe,
    remainingSeconds: safe,
    status: 'idle',
    endsAt: null
  }
}

/** Exact milliseconds left. Prefer this over `remainingSeconds` for the ring. */
export function timerRemainingMs(state: TimerState, now: number): number {
  if (state.status === 'running' && state.endsAt !== null) {
    return Math.max(0, state.endsAt - now)
  }
  return Math.max(0, state.remainingSeconds * SECOND_MS)
}

/** Elapsed fraction, 0–1. A zero-length timer reads as untouched, not complete. */
export function timerProgress(state: TimerState, now: number): number {
  const totalMs = state.durationSeconds * SECOND_MS
  if (totalMs <= 0) return 0

  const elapsed = totalMs - timerRemainingMs(state, now)
  return Math.min(1, Math.max(0, elapsed / totalMs))
}

/** Changing the duration is only meaningful when the timer is not counting. */
export function setDuration(state: TimerState, durationSeconds: number): TimerState {
  if (state.status === 'running' || state.status === 'paused') return state
  return createTimer(durationSeconds)
}

export function startTimer(state: TimerState, now: number): TimerState {
  if (state.status === 'running') return state
  if (state.durationSeconds <= 0) return state

  return {
    ...state,
    status: 'running',
    remainingSeconds: state.durationSeconds,
    endsAt: now + state.durationSeconds * SECOND_MS
  }
}

export function pauseTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'running' || state.endsAt === null) return state

  return {
    ...state,
    status: 'paused',
    remainingSeconds: Math.ceil(Math.max(0, state.endsAt - now) / SECOND_MS),
    endsAt: null
  }
}

export function resumeTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'paused') return state

  return {
    ...state,
    status: 'running',
    endsAt: now + state.remainingSeconds * SECOND_MS
  }
}

export function resetTimer(state: TimerState): TimerState {
  return createTimer(state.durationSeconds)
}

/**
 * Advances the display cache and completes the timer once `endsAt` has passed.
 *
 * Returns the *same object reference* when nothing observable changed, so the
 * 20 Hz tick only causes a re-render on the ~1 Hz that the seconds actually
 * roll over.
 */
export function tickTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'running' || state.endsAt === null) return state

  const remainingMs = state.endsAt - now
  if (remainingMs <= 0) {
    return { ...state, status: 'completed', remainingSeconds: 0, endsAt: null }
  }

  const remainingSeconds = Math.ceil(remainingMs / SECOND_MS)
  if (remainingSeconds === state.remainingSeconds) return state

  return { ...state, remainingSeconds }
}
