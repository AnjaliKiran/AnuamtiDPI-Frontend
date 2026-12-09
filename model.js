export const parties = { Host: 'LIC Insurance', Guest: 'Kaveri Hospital' }

export const obligations = [
  { id: 'policy', title: 'Policy verification', description: 'Confirm that the policy is eligible for claim processing.', resources: ['Policy eligibility summary', 'Coverage verification letter'] },
  { id: 'claim', title: 'Claim authorization', description: 'Provide the authorization required to process the claim.', resources: ['Claim authorization form', 'Pre-authorization summary'] },
]

export const consent = {
  id: 'CA-1042',
  owner: 'LIC Insurance locker',
  receiver: 'Kaveri Hospital locker',
  purpose: 'Insurance claim verification',
  duration: '30 days from approval',
  conditions: 'Read-only access for claim verification. No onward sharing.',
  token: 'mock_ca_1042_7be291',
}

export const initialState = {
  revoked: false,
  selections: {},
  submitted: false,
  decisions: { Host: 'Pending', Guest: 'Pending' },
}

export function connectionReducer(state, action) {
  if (state.revoked) return state

  switch (action.type) {
    case 'select': {
      const obligation = obligations.find(({ id }) => id === action.id)
      if (state.submitted || !obligation?.resources.includes(action.resource)) return state
      return { ...state, selections: { ...state.selections, [action.id]: action.resource } }
    }
    case 'submit':
      if (state.submitted || !obligations.every(({ id }) => state.selections[id])) return state
      return { ...state, submitted: true }
    case 'review':
      if (!state.submitted || !Object.hasOwn(parties, action.role) || !['Approved', 'Rejected'].includes(action.decision)) return state
      return { ...state, decisions: { ...state.decisions, [action.role]: action.decision } }
    case 'revoke':
      return { ...state, revoked: true }
    default:
      return state
  }
}
