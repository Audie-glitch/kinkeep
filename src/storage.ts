import { sampleState } from './sample'
import { emptyState, isDue, isKind, type AppState, type Person } from './types'

export const STORAGE_KEY = 'kinkeep-v1'

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function asPerson(value: unknown): Person | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<Person>
  if (!isString(row.id) || !isString(row.name)) return null
  const name = row.name.trim()
  if (!name) return null
  const kind = isKind(row.kind) ? row.kind : 'friend'
  const lastTouchAt = isNumber(row.lastTouchAt) ? row.lastTouchAt : Date.now()
  const due = isDue(row.due) ? row.due : 'later'
  const note = isString(row.note) ? row.note.trim() : ''
  const createdAt = isNumber(row.createdAt) ? row.createdAt : Date.now()
  return { id: row.id, name, kind, lastTouchAt, due, note, createdAt }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return sampleState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || typeof parsed !== 'object') return sampleState()
    const people = Array.isArray(parsed.people)
      ? parsed.people.map(asPerson).filter((row): row is Person => row !== null)
      : []
    return { people }
  } catch {
    return emptyState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ people: state.people }))
}
