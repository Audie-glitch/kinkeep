export type Kind = 'friend' | 'family' | 'coworker'

export type Due = 'today' | 'week' | 'later'

export type Person = {
  id: string
  name: string
  kind: Kind
  lastTouchAt: number
  due: Due
  note: string
  createdAt: number
}

export type AppState = {
  people: Person[]
}

export const KINDS: Kind[] = ['friend', 'family', 'coworker']

export const KIND_LABEL: Record<Kind, string> = {
  friend: 'friend',
  family: 'family',
  coworker: 'coworker',
}

export const DUES: Due[] = ['today', 'week', 'later']

export const DUE_LABEL: Record<Due, string> = {
  today: 'today',
  week: 'this week',
  later: 'later',
}

export function uid(): string {
  return crypto.randomUUID()
}

export function emptyState(): AppState {
  return { people: [] }
}

export function isNonempty(state: AppState): boolean {
  return state.people.length > 0
}

export function isKind(value: unknown): value is Kind {
  return value === 'friend' || value === 'family' || value === 'coworker'
}

export function isDue(value: unknown): value is Due {
  return value === 'today' || value === 'week' || value === 'later'
}
