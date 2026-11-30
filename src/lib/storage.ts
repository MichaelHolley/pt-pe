import type { Person } from './calculator'
import { toISO } from './dateUtils'

export interface AppState {
  startDate: string
  endDate: string
  realisticEfficiency: number
  optimisticEfficiency: number
  globalBlockedDates: string[]
  persons: Person[]
  targetPD: number | null
}

const KEY = 'pd-planner'
const STORAGE_VERSION = 1

type StoredState = AppState & { version: number }

function today(): string {
  return toISO(new Date())
}

function defaultEndDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 14)
  return toISO(d)
}

const DEFAULT_HOURS_PER_DAY = { 1: 8, 2: 8, 3: 8, 4: 8, 5: 8 }

const DEFAULT_STATE: AppState = {
  startDate: today(),
  endDate: defaultEndDate(),
  realisticEfficiency: 75,
  optimisticEfficiency: 90,
  globalBlockedDates: [],
  targetPD: null,
  persons: [
    {
      id: crypto.randomUUID(),
      name: 'Person A',
      hoursPerDay: { ...DEFAULT_HOURS_PER_DAY },
      blockedDates: [],
    },
    {
      id: crypto.randomUUID(),
      name: 'Person B',
      hoursPerDay: { ...DEFAULT_HOURS_PER_DAY },
      blockedDates: [],
    },
  ],
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const WEEKDAYS = [1, 2, 3, 4, 5] as const

const isNumber = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

const isISODate = (v: unknown): v is string =>
  typeof v === 'string' && ISO_DATE.test(v)

const isISODateList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every(isISODate)

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null

function isPerson(v: unknown): v is Person {
  if (!isRecord(v) || !isRecord(v.hoursPerDay)) return false
  const hours = v.hoursPerDay

  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    WEEKDAYS.every((day) => isNumber(hours[day])) &&
    isISODateList(v.blockedDates)
  )
}

function isAppState(
  v: Record<string, unknown>,
): v is Record<string, unknown> & AppState {
  return (
    isISODate(v.startDate) &&
    isISODate(v.endDate) &&
    isNumber(v.realisticEfficiency) &&
    isNumber(v.optimisticEfficiency) &&
    isISODateList(v.globalBlockedDates) &&
    (v.targetPD === null || isNumber(v.targetPD)) &&
    Array.isArray(v.persons) &&
    v.persons.length > 0 &&
    v.persons.every(isPerson)
  )
}

export function serializeState(state: AppState): string {
  const stored: StoredState = { ...state, version: STORAGE_VERSION }
  return JSON.stringify(stored)
}

export function deserializeState(json: string): AppState | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return null
  }

  if (!isRecord(parsed) || parsed.version !== STORAGE_VERSION) return null

  const state = { ...DEFAULT_STATE, ...parsed }
  if (!isAppState(state)) return null

  return {
    startDate: state.startDate,
    endDate: state.endDate,
    realisticEfficiency: state.realisticEfficiency,
    optimisticEfficiency: state.optimisticEfficiency,
    globalBlockedDates: state.globalBlockedDates,
    targetPD: state.targetPD,
    persons: state.persons.map(({ id, name, hoursPerDay, blockedDates }) => ({
      id,
      name,
      hoursPerDay: {
        1: hoursPerDay[1],
        2: hoursPerDay[2],
        3: hoursPerDay[3],
        4: hoursPerDay[4],
        5: hoursPerDay[5],
      },
      blockedDates,
    })),
  }
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_STATE

  const raw = localStorage.getItem(KEY)
  if (!raw) return DEFAULT_STATE

  const state = deserializeState(raw)
  if (!state) localStorage.removeItem(KEY)
  return state ?? DEFAULT_STATE
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, serializeState(state))
}
