/**
 * Shared domain types.
 *
 * This file lives in `core/` because both the Electron main process and the
 * React renderer import it. Nothing here may reference Electron, Node, or DOM
 * APIs — `core/` is the layer that ports to Mac (and to tests) unchanged.
 */

export type Mode = 'timer' | 'alarm' | 'stopwatch'

export interface WidgetPosition {
  x: number
  y: number
}

/** Which screen corner the minified widget parks itself in. */
export type WidgetCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export type ClockFormat = '12h' | '24h'

/**
 * Where the app's wall clock comes from. `manual` runs a fixed offset from the
 * system clock, so it still ticks — it is a shifted clock, not a frozen one.
 */
export type TimeSource = 'system' | 'manual'

export interface AppSettings {
  alwaysOnTop: boolean
  launchOnStartup: boolean
  soundId: string
  volume: number // 0–1
  /** Full-size position; null until the user has moved the widget. */
  widgetPosition: WidgetPosition | null
  /** The mode the widget was showing when it was last closed. */
  lastMode: Mode
  /** Whether the widget is currently shrunk to its corner form. */
  miniMode: boolean
  miniCorner: WidgetCorner
  /** Shrink to the corner automatically whenever a timer starts running. */
  autoMiniOnStart: boolean

  clockFormat: ClockFormat
  timeSource: TimeSource
  /**
   * Milliseconds added to the system clock when `timeSource` is 'manual'.
   * Stored as a delta rather than an absolute instant so the manual clock
   * keeps running instead of freezing at the moment it was set.
   */
  manualOffsetMs: number

  /** Timer quick-pick durations, in seconds. */
  timerPresets: number[]
}

/** `number[]` holds weekday indices, 0 = Sunday … 6 = Saturday. */
export type AlarmRepeat = 'none' | 'daily' | number[]

export interface Alarm {
  id: string
  time: string // "HH:mm"
  label?: string
  repeat: AlarmRepeat
  enabled: boolean
  /**
   * Wall-clock epoch ms of the next time this alarm should fire.
   * Stored (not derived on the fly) so a sleeping machine can catch up on wake.
   */
  nextFireAt: number | null
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed'

export interface TimerState {
  durationSeconds: number
  remainingSeconds: number
  status: TimerStatus
  /**
   * Epoch ms at which the timer completes. Set while `running`, null otherwise.
   * The countdown is derived from this rather than decremented per tick, so
   * suspending the machine can never make the timer drift.
   */
  endsAt: number | null
}

export type StopwatchStatus = 'idle' | 'running' | 'paused'

export interface StopwatchState {
  elapsedMs: number
  status: StopwatchStatus
  laps: number[]
  /** Epoch ms of the last resume; elapsed is derived from it while running. */
  startedAt: number | null
}
