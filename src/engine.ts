import { emptyState, uid, type AppState, type Due, type Kind, type Person } from './types'

export type Counts = { people: number; dueToday: number }

const DUE_RANK: Record<Due, number> = { today: 0, week: 1, later: 2 }

const DAY = 24 * 60 * 60 * 1000

export function countsOf(state: AppState): Counts {
  let dueToday = 0
  for (const person of state.people) {
    if (person.due === 'today') dueToday += 1
  }
  return { people: state.people.length, dueToday }
}

export function headerTotals(counts: Counts): string {
  const people = counts.people === 1 ? '1 person' : `${counts.people} people`
  const due = counts.dueToday === 1 ? '1 due today' : `${counts.dueToday} due today`
  return `${people} · ${due}`
}

export function lastTouchLabel(lastTouchAt: number, now = Date.now()): string {
  const days = Math.max(0, Math.floor((now - lastTouchAt) / DAY))
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  if (days === 7) return 'last week'
  if (days < 14) return `${days} days ago`
  const weeks = Math.floor(days / 7)
  if (weeks === 1) return 'last week'
  return `${weeks} weeks ago`
}

export function makePerson(name: string, kind: Kind = 'friend', note = '', due: Due = 'week'): Person | null {
  const trimmed = name.trim()
  if (!trimmed) return null
  const now = Date.now()
  return {
    id: uid(),
    name: trimmed,
    kind,
    lastTouchAt: now,
    due,
    note: note.trim(),
    createdAt: now,
  }
}

export function addPerson(state: AppState, person: Person): AppState {
  return { people: [person, ...state.people] }
}

export function dropPerson(state: AppState, id: string): AppState {
  return { people: state.people.filter((person) => person.id !== id) }
}

export function setDue(state: AppState, id: string, due: Due): AppState {
  return {
    people: state.people.map((person) => (person.id === id ? { ...person, due } : person)),
  }
}

export function logTouch(state: AppState, id: string, now = Date.now()): AppState {
  return {
    people: state.people.map((person) =>
      person.id === id ? { ...person, lastTouchAt: now } : person,
    ),
  }
}

export function sortPeople(people: Person[]): Person[] {
  return [...people].sort((a, b) => {
    const rank = DUE_RANK[a.due] - DUE_RANK[b.due]
    if (rank !== 0) return rank
    if (a.lastTouchAt !== b.lastTouchAt) return a.lastTouchAt - b.lastTouchAt
    return a.createdAt - b.createdAt
  })
}

export { emptyState }
