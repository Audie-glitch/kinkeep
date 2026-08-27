import type { AppState, Person } from './types'

function person(
  id: string,
  name: string,
  kind: Person['kind'],
  lastTouchAt: number,
  due: Person['due'],
  note: string,
  createdAt: number,
): Person {
  return { id, name, kind, lastTouchAt, due, note, createdAt }
}

export function sampleState(now = Date.now()): AppState {
  const day = 24 * 60 * 60 * 1000
  return {
    people: [
      person(
        'kk-mara',
        'Mara Chen',
        'friend',
        now - 12 * day,
        'today',
        'ask about the new apartment',
        now - 40 * day,
      ),
      person(
        'kk-theo',
        'Theo Vale',
        'family',
        now - 7 * day,
        'week',
        "mom's birthday plan",
        now - 30 * day,
      ),
      person(
        'kk-jules',
        'Jules Okoye',
        'coworker',
        now - 21 * day,
        'later',
        'coffee after the launch',
        now - 50 * day,
      ),
    ],
  }
}
