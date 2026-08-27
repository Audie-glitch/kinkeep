import { useEffect, useMemo, useRef, useState } from 'react'
import {
  addPerson,
  countsOf,
  dropPerson,
  headerTotals,
  lastTouchLabel,
  logTouch,
  makePerson,
  setDue,
  sortPeople,
} from './engine'
import { sampleState } from './sample'
import { STORAGE_KEY, loadState, saveState } from './storage'
import {
  DUES,
  DUE_LABEL,
  KINDS,
  KIND_LABEL,
  emptyState,
  isNonempty,
  type Due,
  type Kind,
} from './types'
import './App.css'

type Pending = { kind: 'none' } | { kind: 'clear' } | { kind: 'remove'; id: string }

type Notice = { text: string; tone: 'warn' | 'ok' } | null

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1a1216" />
      <rect x="7.2" y="5.6" width="18.4" height="20.8" rx="2.2" fill="#2e2026" stroke="#d4a07a" strokeWidth="1.15" />
      <rect x="5.15" y="9.2" width="2.35" height="3.4" rx="0.55" fill="#e88868" />
      <rect x="5.15" y="14.3" width="2.35" height="3.4" rx="0.55" fill="#d4a07a" />
      <rect x="5.15" y="19.4" width="2.35" height="3.4" rx="0.55" fill="#c47858" />
      <circle cx="13.6" cy="16.2" r="4.55" fill="#c45850" stroke="#f0c8b0" strokeWidth="1.05" />
      <circle cx="18.4" cy="16.2" r="4.55" fill="#e8a070" fillOpacity="0.88" stroke="#f6d8c0" strokeWidth="1.05" />
      <path d="M16 12.15a4.55 4.55 0 0 1 0 8.1 4.55 4.55 0 0 1 0-8.1z" fill="#f0b898" fillOpacity="0.55" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [pending, setPending] = useState<Pending>({ kind: 'none' })
  const [notice, setNotice] = useState<Notice>(null)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<Kind>('friend')
  const [due, setComposerDue] = useState<Due>('week')
  const [note, setNote] = useState('')
  const pendingRef = useRef<Pending>({ kind: 'none' })
  const counts = useMemo(() => countsOf(state), [state])
  const visible = useMemo(() => sortPeople(state.people), [state.people])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (pending.kind === 'none') return
    const timer = window.setTimeout(() => {
      pendingRef.current = { kind: 'none' }
      setPending({ kind: 'none' })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function flash(text: string, tone: 'warn' | 'ok' = 'warn') {
    setNotice({ text, tone })
  }

  function resetPending() {
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
  }

  function loadSample() {
    setState(sampleState())
    setName('')
    setKind('friend')
    setComposerDue('week')
    setNote('')
    resetPending()
    flash('Sample book loaded. 3 people · 1 due today.', 'ok')
  }

  function requestClear() {
    if (pendingRef.current.kind === 'clear') {
      confirmClear()
      return
    }
    if (!isNonempty(state)) return
    pendingRef.current = { kind: 'clear' }
    setPending({ kind: 'clear' })
    flash('Click Empty book to clear.')
  }

  function confirmClear(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event?.preventDefault?.()
    event?.stopPropagation?.()
    setState(emptyState())
    setName('')
    setKind('friend')
    setComposerDue('week')
    setNote('')
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
    flash('Book emptied.', 'ok')
  }

  function requestRemove(id: string) {
    if (pendingRef.current.kind === 'remove' && pendingRef.current.id === id) {
      setState((prev) => dropPerson(prev, id))
      resetPending()
      return
    }
    pendingRef.current = { kind: 'remove', id }
    setPending({ kind: 'remove', id })
  }

  function submitPerson() {
    const person = makePerson(name, kind, note, due)
    if (!person) {
      flash('Name the person first.')
      return
    }
    setState((prev) => addPerson(prev, person))
    setName('')
    setNote('')
    flash(`${person.name} is in the book.`, 'ok')
  }

  function loggedIt(id: string) {
    setState((prev) => logTouch(prev, id))
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <h1>KinKeep</h1>
            <p className="tag">Who&apos;s due.</p>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="ghost" data-testid="sample" onClick={loadSample}>
            Sample
          </button>
          <button
            type="button"
            className="ghost danger"
            data-testid="clear"
            disabled={!isNonempty(state)}
            onClick={requestClear}
          >
            Clear
          </button>
        </div>
      </header>

      {pending.kind === 'clear' ? (
        <button
          type="button"
          className="empty-bar"
          data-testid="empty-book"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          Empty book
        </button>
      ) : notice ? (
        <div className={`notice ${notice.tone}`}>{notice.text}</div>
      ) : null}

      {pending.kind === 'clear' && notice ? (
        <button
          type="button"
          className={`notice ${notice.tone}`}
          data-testid="empty-book-hint"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          {notice.text}
        </button>
      ) : null}

      <p className="blurb">
        A local people book for last touch and who is due. Type only — no mic, no SMS, no calendar.
        Not a casual promise log. Not a project party board. Stays on this machine under {STORAGE_KEY}.
      </p>

      <ul className="counts" aria-label={headerTotals(counts)} data-testid="counts">
        <li className="people">
          <strong data-testid="count-people">{counts.people}</strong>{' '}
          {counts.people === 1 ? 'person' : 'people'}
        </li>
        <li className="due">
          <strong data-testid="count-due">{counts.dueToday}</strong> due today
        </li>
      </ul>

      <section className="composer">
        <p className="kicker">Add a person</p>
        <p className="hint tight">Name, kind, next due, one-line note. Log a touch on the card.</p>
        <form
          className="gate-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitPerson()
          }}
        >
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Mara Chen"
              data-testid="name"
            />
          </label>
          <div>
            <p className="kicker">Kind</p>
            <div className="chips" role="group" aria-label="Kind">
              {KINDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip ${option}${kind === option ? ' on' : ''}`}
                  data-testid={`kind-${option}`}
                  onClick={() => setKind(option)}
                >
                  {KIND_LABEL[option]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="kicker">Next due</p>
            <div className="chips" role="group" aria-label="Next due">
              {DUES.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip ${option}${due === option ? ' on' : ''}`}
                  data-testid={`due-${option}`}
                  onClick={() => setComposerDue(option)}
                >
                  {DUE_LABEL[option]}
                </button>
              ))}
            </div>
          </div>
          <label>
            Note
            <input
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="ask about the new apartment"
              data-testid="note"
            />
          </label>
          <button type="submit" className="solid wide" data-testid="add" disabled={!name.trim()}>
            Add person
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">The book</p>
          <p className="hint">Logged it sets last-touch to now. Two-click remove.</p>
        </div>
        {visible.length === 0 ? (
          <p className="empty">Nobody in the book yet. Load the sample or add a person above.</p>
        ) : (
          <ul className="list" data-testid="list">
            {visible.map((person) => {
              const armed = pending.kind === 'remove' && pending.id === person.id
              return (
                <li key={person.id}>
                  <div
                    className={`card ${person.due}`}
                    data-testid={`item-${person.id}`}
                    data-kind={person.kind}
                    data-due={person.due}
                  >
                    <div className="card-head">
                      <div>
                        <h2>{person.name}</h2>
                        <div className="meta">
                          <p className={`badge kind ${person.kind}`}>{KIND_LABEL[person.kind]}</p>
                          <p className={`badge due ${person.due}`}>{DUE_LABEL[person.due]}</p>
                          <p className="touch" data-testid={`touch-${person.id}`}>
                            last touch {lastTouchLabel(person.lastTouchAt)}
                          </p>
                        </div>
                        {person.note ? <p className="note">{person.note}</p> : null}
                      </div>
                      <div className="row-actions">
                        <button
                          type="button"
                          className={`tiny danger${armed ? ' warn' : ''}`}
                          data-testid={`remove-${person.id}`}
                          onClick={() => requestRemove(person.id)}
                        >
                          {armed ? 'Sure?' : 'Remove'}
                        </button>
                      </div>
                    </div>
                    <div className="chips" role="group" aria-label={`${person.name} due`}>
                      {DUES.map((option) => (
                        <button
                          key={option}
                          type="button"
                          className={`chip ${option}${person.due === option ? ' on' : ''}`}
                          data-testid={`due-${person.id}-${option}`}
                          onClick={() => setState((prev) => setDue(prev, person.id, option))}
                        >
                          {DUE_LABEL[option]}
                        </button>
                      ))}
                    </div>
                    <div className="row-actions start">
                      <button
                        type="button"
                        className="tiny log"
                        data-testid={`log-${person.id}`}
                        onClick={() => loggedIt(person.id)}
                      >
                        Logged it
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="foot">Local only. No login, no cloud, no mic, no SMS. Who&apos;s due.</p>
    </div>
  )
}
