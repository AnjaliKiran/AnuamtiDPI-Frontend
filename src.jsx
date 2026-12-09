import React, { useEffect, useReducer, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { consent, connectionReducer, initialState, obligations, parties } from './model.js'
import './style.css'

const storageKey = 'anuamti-dpi-connection-v1'
// Preserve saved connections under the previous spelling.
const previousStorageKey = 'anumati-dpi-connection-v1'

function restoreConnection() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem(previousStorageKey)) ?? initialState
  } catch {
    return initialState
  }
}

function Badge({ children }) {
  return <span className={'badge ' + children.toLowerCase()}>{children}</span>
}

function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={(event) => {
      event.preventDefault()
      onClose()
    }}>
      <div className="dialog-head">
        <h2 id="dialog-title">{title}</h2>
        <button className="close" aria-label="Close dialog" onClick={onClose}>×</button>
      </div>
      {children}
    </dialog>
  )
}

function ResourcePicker({ obligation, selected, confirm, close }) {
  const [resource, setResource] = useState(selected ?? '')
  return (
    <Dialog title="Select Resource" onClose={close}>
      <p>{obligation.title}</p>
      <form onSubmit={(event) => {
        event.preventDefault()
        confirm(resource)
      }}>
        <fieldset className="options">
          <legend>Available resources</legend>
          {obligation.resources.map((item) => (
            <label key={item}><input type="radio" name="resource" checked={resource === item} onChange={() => setResource(item)} />{item}</label>
          ))}
        </fieldset>
        <div className="dialog-actions">
          <button type="button" onClick={close}>Cancel</button>
          <button className="primary" disabled={!resource}>Use resource</button>
        </div>
      </form>
    </Dialog>
  )
}

function ConsentReview({ status, selections, close, save }) {
  const [decision, setDecision] = useState(status === 'Pending' ? '' : status)
  return (
    <Dialog title="Consent artefact" onClose={close}>
      <div className="review-summary"><span>{consent.id}</span><Badge>{status}</Badge></div>
      <dl className="details">
        {[
          ['Owner locker', consent.owner], ['Receiver locker', consent.receiver],
          ['Purpose', consent.purpose], ['Duration', consent.duration], ['Conditions', consent.conditions],
          ['Resource scope', obligations.map(({ id }) => selections[id]).join(', ')],
          ['Data token', <code>{consent.token}</code>],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <form onSubmit={(event) => {
        event.preventDefault()
        save(decision)
      }}>
        <fieldset className="options decision-options">
          <legend>Review decision</legend>
          {Object.entries({ Approved: 'Approve', Rejected: 'Reject' }).map(([value, label]) => (
            <label key={value}><input type="radio" name="decision" checked={decision === value} onChange={() => setDecision(value)} />{label}</label>
          ))}
        </fieldset>
        <div className="dialog-actions">
          <button type="button" onClick={close}>Cancel</button>
          <button className="primary" disabled={!decision || decision === status}>Save</button>
        </div>
      </form>
    </Dialog>
  )
}

function App() {
  const [state, dispatch] = useReducer(connectionReducer, undefined, restoreConnection)
  const [role, setRole] = useState('Host')
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const close = () => setDialog(null)
  const selectedCount = obligations.filter(({ id }) => state.selections[id]).length

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // The workflow remains available in memory when storage is blocked.
    }
  }, [state])

  return (
    <>
      <header className="topbar">
        <div className="top-inner">
          <div className="brand"><span className="brand-icon" aria-hidden="true">◈</span>Anuamti<span>DPI</span></div>
          <div className="switch" role="group" aria-label="View as">
            {Object.keys(parties).map((item) => (
              <button key={item} aria-pressed={role === item} onClick={() => { setRole(item); setNotice('') }}>{item} view</button>
            ))}
          </div>
        </div>
      </header>

      <main>
        <div className="eyebrow">Connection workspace</div>
        <section className="hero" aria-labelledby="connection-name">
          <div className="hero-heading">
            <div>
              <div className="connection-id">Connection · CN-001</div>
              <h1 id="connection-name">Felicitation between Kaveri and LIC Insurance</h1>
            </div>
            <Badge>{state.revoked ? 'Revoked' : 'Established'}</Badge>
          </div>
          <div className="route" aria-label="Connection direction: Kaveri Hospital to LIC Insurance">
            <div className="party"><span className="party-icon" aria-hidden="true">✚</span><div><small>Guest</small><strong>Kaveri Hospital</strong></div></div>
            <span className="route-arrow" aria-hidden="true">→</span>
            <div className="party"><span className="party-icon" aria-hidden="true">◇</span><div><small>Host</small><strong>LIC Insurance</strong></div></div>
          </div>
        </section>

        <div className="view-line">
          <p>Viewing as <strong>{parties[role]}</strong></p>
          <button className="danger-outline" disabled={state.revoked} onClick={() => setDialog({ type: 'revoke' })}>Revoke connection</button>
        </div>

        {state.revoked && <div className="alert">This connection has been revoked. Connection actions are disabled for both parties.</div>}
        <p className="notice" role="status">{notice}</p>

        <div className={'workspace ' + (role === 'Guest' ? 'guest' : '')}>
          <section className="panel" aria-labelledby="obligations-title">
            <div className="panel-head">
              <div><h2 id="obligations-title">Host obligations</h2>
              <p>{role === 'Host' ? 'Choose a locker resource for each obligation.' : 'Resources are selected and submitted by LIC Insurance.'}</p></div>
              <span className="count">{role === 'Host' ? selectedCount : state.submitted ? obligations.length : 0} / {obligations.length}</span>
            </div>
            <ul className="obligations">
              {obligations.map((item) => {
                const resource = (role === 'Host' || state.submitted) && state.selections[item.id]
                return <li key={item.id}>
                  <div><h3>{item.title}</h3><p>{item.description}</p>{resource && <p className="resource">{resource}</p>}</div>
                  {role === 'Host' && <button className="select-button" disabled={state.revoked || state.submitted}
                    aria-label={(resource ? 'Change resource' : 'Select Resource') + ' for ' + item.title}
                    onClick={() => setDialog({ type: 'resource', item })}>{resource ? 'Change resource' : 'Select Resource'}</button>}
                </li>
              })}
            </ul>
            <div className="panel-footer">
              {state.submitted ? <span className="submitted">✓ Obligations submitted</span> : <span>{role === 'Host' ? 'Both resources are required.' : 'Awaiting host submission.'}</span>}
              {role === 'Host' && <button className="primary" disabled={state.revoked || state.submitted || selectedCount !== obligations.length}
                onClick={() => { dispatch({ type: 'submit' }); setNotice('Obligations submitted. The consent artefact is ready to review.') }}>Submit</button>}
            </div>
          </section>

          <section className="panel consent" aria-labelledby="consent-title">
            <div className="panel-head"><div><h2 id="consent-title">Consent artefact</h2><p>Review the terms for claim verification.</p></div></div>
            <div className="consent-body">
              <div className="consent-id">Consent ID <strong>{consent.id}</strong></div>
              {Object.keys(parties).map((item) => (
                <div className="review-row" key={item}><span>{item} review{role === item && <small> · You</small>}</span><Badge>{state.decisions[item]}</Badge></div>
              ))}
            </div>
            <div className="panel-footer"><span>{state.submitted ? 'Token and consent terms' : 'Available after submission'}</span>
              <button disabled={state.revoked || !state.submitted} onClick={() => setDialog({ type: 'consent' })}>View</button>
            </div>
          </section>
        </div>
      </main>

      {dialog?.type === 'resource' && <ResourcePicker obligation={dialog.item} selected={state.selections[dialog.item.id]} close={close}
        confirm={(resource) => { dispatch({ type: 'select', id: dialog.item.id, resource }); close() }} />}
      {dialog?.type === 'consent' && <ConsentReview status={state.decisions[role]} selections={state.selections} close={close}
        save={(decision) => { dispatch({ type: 'review', role, decision }); setNotice('Decision saved as ' + decision.toLowerCase() + '.'); close() }} />}
      {dialog?.type === 'revoke' && <Dialog title="Revoke connection?" onClose={close}>
        <p>Revoking this connection disables resource selection, submission and consent review for both parties.</p>
        <div className="dialog-actions"><button onClick={close}>Cancel</button>
          <button className="danger" onClick={() => { dispatch({ type: 'revoke' }); setNotice(''); close() }}>Revoke connection</button>
        </div>
      </Dialog>}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
