import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { DEMO_PROFILES } from './demoSeed'
import {
  confirmDemoOffer,
  createDemoOffer,
  grantDemoConsent,
  loadDemoSession,
  loadDemoState,
  logConsentAccessAttempt,
  requestDemoVerification,
  resetDemoState,
  resolveDemoFraudReport,
  respondToVerificationRequest,
  saveDemoSession,
  saveDemoState,
  saveOfferDnaRecord,
  submitDemoFraudReport,
  submitPartyAppealOrResponse,
  toggleDemoConsent,
  updateFraudReportWorkflow,
} from './demoEngine'
import { hasPermission } from './demoPermissions'
import { trusthireApi } from '../api/trusthireApi'
import ToastContainer from '../components/ui/ToastContainer'

const DemoContext = createContext(null)

export function DemoProvider({ children }) {
  const [demoState, setDemoState] = useState(() => loadDemoState())
  const [backendConnected, setBackendConnected] = useState(false)
  const [sessionRole, setSessionRole] = useState(() => {
    const saved = loadDemoSession()
    return saved?.role && DEMO_PROFILES[saved.role] ? saved.role : null
  })
  const [toasts, setToasts] = useState([])

  // Connect to Flask backend on startup; fall back gracefully if offline
  useEffect(() => {
    let active = true
    trusthireApi
      .fetchState()
      .then((res) => {
        if (!active) return
        if (res.ok && res.state) {
          setDemoState(res.state)
          saveDemoState(res.state)
          setBackendConnected(true)
        }
      })
      .catch(() => {
        if (active) setBackendConnected(false)
      })
    return () => {
      active = false
    }
  }, [])

  const notify = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, type, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const currentUser = sessionRole ? DEMO_PROFILES[sessionRole] : null

  const applyServerOrLocal = useCallback(
    async (apiCall, localCall, successMsg) => {
      if (backendConnected) {
        try {
          const res = await apiCall()
          if (!res.ok) {
            notify('error', res.error || 'Action failed on server.')
            return res
          }
          setDemoState(res.state)
          saveDemoState(res.state)
          if (successMsg) notify('success', successMsg(res))
          return res
        } catch {
          setBackendConnected(false)
        }
      }

      const localRes = localCall()
      if (!localRes.ok) {
        notify('error', localRes.error || 'Action failed.')
        return localRes
      }
      setDemoState(localRes.state)
      if (successMsg) notify('success', successMsg(localRes))
      return localRes
    },
    [backendConnected, notify],
  )

  const loginAsDemoRole = useCallback(
    (role) => {
      const profile = DEMO_PROFILES[role] || DEMO_PROFILES.candidate
      setSessionRole(profile.role)
      saveDemoSession({ role: profile.role, isDemo: true })
      notify('success', `Signed in as ${profile.name} (${profile.roleLabel}).`)
    },
    [notify],
  )

  const switchDemoRole = useCallback(
    (nextRole) => {
      const profile = DEMO_PROFILES[nextRole]
      if (!profile) {
        notify('error', 'Unknown role selected.')
        return
      }
      setSessionRole(profile.role)
      saveDemoSession({ role: profile.role, isDemo: true })
      notify('warning', `Switched to ${profile.name} (${profile.roleLabel}).`)
    },
    [notify],
  )

  const logoutDemo = useCallback(() => {
    setSessionRole(null)
    saveDemoSession(null)
    notify('warning', 'Signed out of Demo Mode.')
  }, [notify])

  const resetDemo = useCallback(async () => {
    const role = currentUser?.role || 'candidate'
    return applyServerOrLocal(
      () => trusthireApi.resetState(role),
      () => ({ ok: true, state: resetDemoState() }),
      () => 'Demo data restored to original seed state.',
    )
  }, [applyServerOrLocal, currentUser])

  const createOffer = useCallback(
    async (payload) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.createOffer(currentUser.role, payload),
        () => createDemoOffer(demoState, currentUser, payload),
        (res) => `Offer ${res.offer.id} created (${res.offer.status}).`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const confirmOffer = useCallback(
    async (offerId) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.confirmOffer(currentUser.role, offerId),
        () => confirmDemoOffer(demoState, currentUser, offerId),
        () => `Offer ${offerId} confirmed as Verified.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const requestVerification = useCallback(
    async (offerId, notes, selectedCompanyId) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () =>
          trusthireApi.requestVerification(currentUser.role, {
            offerId,
            notes,
            selectedCompanyId,
          }),
        () =>
          requestDemoVerification(
            demoState,
            currentUser,
            offerId,
            notes,
            selectedCompanyId,
          ),
        (res) => `Verification request ${res.request.id} sent for ${offerId}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const respondVerification = useCallback(
    async (requestId, decisionStatus, explanation) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () =>
          trusthireApi.respondVerification(currentUser.role, requestId, {
            decisionStatus,
            explanation,
          }),
        () =>
          respondToVerificationRequest(
            demoState,
            currentUser,
            requestId,
            decisionStatus,
            explanation,
          ),
        () => `Request ${requestId} updated to "${decisionStatus}".`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const toggleConsent = useCallback(
    async (consentId) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.toggleConsent(currentUser.role, consentId),
        () => toggleDemoConsent(demoState, currentUser, consentId),
        (res) =>
          `Consent ${res.nextStatus === 'Active' ? 'granted' : 'revoked'}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const grantConsent = useCallback(
    async (payload) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.grantConsent(currentUser.role, payload),
        () => grantDemoConsent(demoState, currentUser, payload),
        (res) =>
          `Granted consent ${res.consent.id} to ${res.consent.recipientName}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const recordAccessAttempt = useCallback(
    async (offerId, fieldRequested, outcome) => {
      if (!currentUser) return { ok: false }
      const res = await applyServerOrLocal(
        () =>
          trusthireApi.logAccessAttempt(currentUser.role, {
            offerId,
            fieldRequested,
            outcome,
          }),
        () =>
          logConsentAccessAttempt(
            demoState,
            currentUser,
            offerId,
            fieldRequested,
            outcome,
          ),
        null,
      )
      if (res.ok && outcome === 'Denied') {
        notify(
          'error',
          `Access Denied: Candidate has not permitted "${fieldRequested}" for ${offerId}.`,
        )
      }
      return res
    },
    [applyServerOrLocal, currentUser, demoState, notify],
  )

  const submitFraudReport = useCallback(
    async (payload) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.submitFraudReport(currentUser.role, payload),
        () => submitDemoFraudReport(demoState, currentUser, payload),
        (res) => `Fraud report ${res.report.id} submitted for review.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const resolveFraudReport = useCallback(
    async (reportId, resolution) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () =>
          trusthireApi.updateFraudWorkflow(currentUser.role, reportId, {
            nextStatus: resolution,
            workflowStage: 'Finding',
          }),
        () => resolveDemoFraudReport(demoState, currentUser, reportId, resolution),
        () => `Fraud report ${reportId} marked as ${resolution}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const updateFraudWorkflow = useCallback(
    async (reportId, updates) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () =>
          trusthireApi.updateFraudWorkflow(
            currentUser.role,
            reportId,
            updates,
          ),
        () =>
          updateFraudReportWorkflow(demoState, currentUser, reportId, updates),
        () => `Updated report ${reportId}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const submitPartyResponse = useCallback(
    async (reportId, responseText, isAppeal = false) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () =>
          trusthireApi.submitPartyResponse(currentUser.role, reportId, {
            responseText,
            isAppeal,
          }),
        () =>
          submitPartyAppealOrResponse(
            demoState,
            currentUser,
            reportId,
            responseText,
            isAppeal,
          ),
        () =>
          isAppeal
            ? `Appeal submitted for ${reportId}.`
            : `Response recorded for ${reportId}.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const addOfferDnaRecord = useCallback(
    async (payload) => {
      if (!currentUser) return { ok: false }
      return applyServerOrLocal(
        () => trusthireApi.saveOfferDnaRecord(currentUser.role, payload),
        () => saveOfferDnaRecord(demoState, currentUser, payload),
        (res) => `Offer DNA record ${res.record.id} saved to history.`,
      )
    },
    [applyServerOrLocal, currentUser, demoState],
  )

  const can = useCallback(
    (permissionKey) =>
      currentUser ? hasPermission(currentUser.role, permissionKey) : false,
    [currentUser],
  )

  return (
    <DemoContext.Provider
      value={{
        demoState,
        backendConnected,
        sessionRole,
        currentUser,
        notify,
        loginAsDemoRole,
        switchDemoRole,
        logoutDemo,
        resetDemo,
        createOffer,
        confirmOffer,
        requestVerification,
        respondVerification,
        toggleConsent,
        grantConsent,
        recordAccessAttempt,
        submitFraudReport,
        resolveFraudReport,
        updateFraudWorkflow,
        submitPartyResponse,
        addOfferDnaRecord,
        can,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </DemoContext.Provider>
  )
}

export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) {
    throw new Error('useDemo must be used inside a DemoProvider')
  }
  return ctx
}
