import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { useTabVisibility } from '@/lib/useReducedMotion'
import { initSupabaseCaseSync } from '@/lib/supabaseCaseSync'
import { startRoadClosureSync } from '@/lib/roadClosures'
import { ensureAnonymousSession, getCurrentUser, isAuthCallbackPath, isLiveSessionUser, onAuthChange } from '@/lib/auth'
import { playUiSound, primeAudio } from '@/lib/sounds'
import { initNativeNotifications } from '@/lib/nativeNotify'
import { ToastViewport } from '@/components/ToastNotification'
import { NotificationAlertBridge } from '@/components/NotificationAlertBridge'
import { CallRingtoneBridge } from '@/components/CallRingtoneBridge'
import { DispatchCallHost } from '@/components/call/DispatchCallHost'
import { ThemeBridge } from '@/components/ThemeBridge'
import { FirstVisitSetup } from '@/components/FirstVisitSetup'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { RequireRole } from '@/components/RequireRole'
import { AppUpdateBanner } from '@/components/AppUpdateBanner'
import { LoadingState } from '@/components/States'

import Home from '@/pages/Home'
const HowItWorks = lazy(() => import('@/pages/HowItWorks'))
const Privacy = lazy(() => import('@/pages/Privacy'))
const RoleSelection = lazy(() => import('@/pages/RoleSelection'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const RegisterPublic = lazy(() => import('@/pages/RegisterPublic'))
const RegisterRescue = lazy(() => import('@/pages/RegisterRescue'))
const RegisterDispatch = lazy(() => import('@/pages/RegisterDispatch'))
const RegisterHospital = lazy(() => import('@/pages/RegisterHospital'))

const AuthCallback = lazy(() => import('@/pages/auth/AuthCallback'))
const LineCallback = lazy(() => import('@/pages/auth/LineCallback'))

const EmergencyPhoto = lazy(() => import('@/pages/public/EmergencyPhoto'))
const Call1669 = lazy(() => import('@/pages/public/Call1669'))
const ContactInfo = lazy(() => import('@/pages/public/ContactInfo'))
const Contact1669 = lazy(() => import('@/pages/Contact1669'))
const CaseTracking = lazy(() => import('@/pages/public/CaseTracking'))

const DispatchDashboard = lazy(() => import('@/pages/dispatch/Dashboard'))
const DispatchNewCase = lazy(() => import('@/pages/dispatch/NewCase'))
const DispatchPendingApprovals = lazy(() => import('@/pages/dispatch/PendingApprovals'))
const ManageOrgs = lazy(() => import('@/pages/dispatch/ManageOrgs'))
const ManageCoins = lazy(() => import('@/pages/dispatch/ManageCoins'))
const Coins = lazy(() => import('@/pages/Coins'))
const DispatchIncomingCall = lazy(() => import('@/pages/dispatch/IncomingCall'))
const DispatchCallScreen = lazy(() => import('@/pages/dispatch/CallScreen'))
const DispatchCaseDetail = lazy(() => import('@/pages/dispatch/CaseDetail'))
const DispatchEmergencyAssessment = lazy(() => import('@/pages/dispatch/EmergencyAssessment'))

// Chart-heavy pages pull in recharts (~400kB) -- lazy-loaded so that cost
// is only paid when one of these is actually visited, not on every route.
const DispatchFeedbackStats = lazy(() => import('@/pages/dispatch/FeedbackStats'))
const DispatchUnitSearch = lazy(() => import('@/pages/dispatch/UnitSearch'))
const PersonalStats = lazy(() => import('@/pages/PersonalStats'))

const RescueDashboard = lazy(() => import('@/pages/rescue/Dashboard'))
const RescueNewCase = lazy(() => import('@/pages/rescue/NewCase'))
const RescueCaseDetail = lazy(() => import('@/pages/rescue/CaseDetail'))
const RescuePatientRecord = lazy(() => import('@/pages/rescue/PatientRecord'))
const RescueCallReporter = lazy(() => import('@/pages/rescue/CallReporter'))
const RescueJoinCall = lazy(() => import('@/pages/rescue/JoinCall'))

const HospitalDashboard = lazy(() => import('@/pages/hospital/Dashboard'))
const HospitalCaseDetail = lazy(() => import('@/pages/hospital/CaseDetail'))
const HospitalSelectionPage = lazy(() => import('@/pages/HospitalSelectionPage'))

const NavigationPage = lazy(() => import('@/pages/Navigation'))
const Notifications = lazy(() => import('@/pages/Notifications'))
const Profile = lazy(() => import('@/pages/Profile'))
const Settings = lazy(() => import('@/pages/Settings'))
const CaseHistory = lazy(() => import('@/pages/CaseHistory'))
const CurrentCases = lazy(() => import('@/pages/CurrentCases'))
const AllScreens = lazy(() => import('@/pages/AllScreens'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const PRESSABLE =
  'button, a[href], summary, select, input[type="checkbox"], input[type="radio"], [role="button"], [role="tab"], [role="option"], [role="switch"], [role="menuitem"], [role="radio"], [role="checkbox"]'

// Pages fetched in the background once the first screen is up, so the next
// tap doesn't wait on the network: a citizen's report flow (the one path
// that must never stall), and a signed-in role's own dashboard and case page.
const PREFETCH_ALWAYS = [() => import('@/pages/public/EmergencyPhoto'), () => import('@/pages/public/Call1669')]
const PREFETCH_BY_ROLE: Partial<Record<string, (() => Promise<unknown>)[]>> = {
  dispatch: [() => import('@/pages/dispatch/Dashboard'), () => import('@/pages/dispatch/CaseDetail'), () => import('@/pages/dispatch/IncomingCall')],
  rescue: [() => import('@/pages/rescue/Dashboard'), () => import('@/pages/rescue/CaseDetail'), () => import('@/pages/Navigation')],
  hospital: [() => import('@/pages/hospital/Dashboard'), () => import('@/pages/hospital/CaseDetail')],
}

function whenIdle(fn: () => void): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout: 3000 })
    return () => w.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(fn, 1500)
  return () => window.clearTimeout(id)
}

export default function App() {
  const seedDemoData = useStore((s) => s.seedDemoData)
  const setUser = useStore((s) => s.setUser)
  const setAuthResolved = useStore((s) => s.setAuthResolved)
  const refreshOrgs = useStore((s) => s.refreshOrgs)
  const prefetchRole = useStore((s) => (s.currentUser && !s.currentUser.isAnonymous ? s.currentUser.role : null))
  useTabVisibility()

  useEffect(
    () =>
      whenIdle(() => {
        for (const load of [...PREFETCH_ALWAYS, ...(prefetchRole ? PREFETCH_BY_ROLE[prefetchRole] ?? [] : [])]) void load().catch(() => {})
      }),
    [prefetchRole],
  )

  useEffect(() => {
    seedDemoData()
    void initNativeNotifications()
    void refreshOrgs()
  }, [seedDemoData, refreshOrgs])

  // Case sync is RLS-scoped per signed-in identity (see supabaseCaseSync.ts),
  // so it can't start until a session exists -- citizens get one
  // transparently via anonymous auth, everyone else via a real login. It
  // has to restart (not just update currentUser) whenever that identity
  // actually changes, so the previously-cached, differently-scoped `cases`
  // map doesn't linger after a login/logout/account switch.
  useEffect(() => {
    let lastUserId: string | null = null
    function syncFor(userId: string | null) {
      if (userId === lastUserId) return
      lastUserId = userId
      initSupabaseCaseSync()
      // Closures are only readable signed in (every session is, anonymously).
      if (userId) startRoadClosureSync()
    }

    // RequireRole waits on authResolved before deciding whether to redirect,
    // so a real dispatch/rescue/hospital user refreshing the page isn't
    // bounced to /login during the moment before their session loads. The
    // timeout is a safety net in case neither branch below ever fires (e.g.
    // Supabase misconfigured) -- better a route guard eventually resolves
    // than one that hangs forever on a loading state.
    const timeout = window.setTimeout(() => setAuthResolved(true), 4000)

    // On an auth callback the page establishes the real session itself --
    // just read whatever session exists rather than starting an anonymous
    // one that could race it and win.
    void (isAuthCallbackPath() ? getCurrentUser() : ensureAnonymousSession()).then(async (user) => {
      setAuthResolved(true)
      if (!user || !(await isLiveSessionUser(user.id))) return
      setUser(user)
      syncFor(user.id)
      // The mount-time refreshOrgs() above fires before this session exists,
      // so on a fresh browser (no cached Supabase token) it runs as the anon
      // role -- which rescue_vehicles didn't grant until
      // supabase-rescue-vehicles-anon-read.sql -- and the whole load fell
      // back to the 3 seed teams. Re-running now that a real session exists
      // is what lets a first-time visitor see real orgs either way.
      void refreshOrgs()
    })

    const unsubscribe = onAuthChange((user) => {
      setAuthResolved(true)
      setUser(user)
      syncFor(user?.id ?? null)
      void refreshOrgs()
    })

    return () => {
      window.clearTimeout(timeout)
      unsubscribe()
    }
  }, [setUser, setAuthResolved, refreshOrgs])

  useEffect(() => {
    const unlock = () => primeAudio()
    // Every control in the app answers a press with a tick -- one listener
    // here rather than each kind of button wiring its own (a disabled
    // button fires no click, so it stays silent).
    const onPress = (e: MouseEvent) => {
      const control = e.target instanceof Element ? e.target.closest(PRESSABLE) : null
      if (control && control.getAttribute('aria-disabled') !== 'true' && !control.hasAttribute('data-no-tap-sound')) playUiSound('tap')
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    document.addEventListener('click', onPress, true)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      document.removeEventListener('click', onPress, true)
    }
  }, [])

  return (
    <>
      <ThemeBridge />
      <ToastViewport />
      <NotificationAlertBridge />
      <CallRingtoneBridge />
      <DispatchCallHost />
      <AppUpdateBanner />
      <FirstVisitSetup />
      <RouteErrorBoundary>
      {/* Every page but Home is its own chunk, fetched when first visited. */}
      <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/role-selection" element={<RoleSelection />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/public" element={<RegisterPublic />} />
        <Route path="/register/rescue" element={<RegisterRescue />} />
        <Route path="/register/dispatch" element={<RegisterDispatch />} />
        <Route path="/register/hospital" element={<RegisterHospital />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/auth/line-callback" element={<LineCallback />} />

        <Route path="/public/emergency-photo" element={<EmergencyPhoto />} />
        <Route path="/public/call-1669" element={<Call1669 />} />
        <Route path="/public/contact-info/:id" element={<ContactInfo />} />
        <Route path="/contact-1669/:caseId" element={<Contact1669 />} />
        <Route path="/public/case/:id" element={<CaseTracking />} />

        <Route path="/dispatch/dashboard" element={<RequireRole role="dispatch"><DispatchDashboard /></RequireRole>} />
        <Route path="/dispatch/new-case" element={<RequireRole role="dispatch"><DispatchNewCase /></RequireRole>} />
        <Route path="/dispatch/pending-approvals" element={<RequireRole role="dispatch"><DispatchPendingApprovals /></RequireRole>} />
        <Route path="/org-approvals" element={<RequireRole role={['rescue', 'hospital']}><DispatchPendingApprovals /></RequireRole>} />
        <Route path="/manage-orgs" element={<RequireRole role="dispatch"><ManageOrgs /></RequireRole>} />
        <Route path="/manage-coins" element={<RequireRole role="dispatch"><ManageCoins /></RequireRole>} />
        <Route path="/coins" element={<Coins />} />
        <Route
          path="/dispatch/feedback-stats"
          element={
            <RequireRole role="dispatch">
              <Suspense fallback={<LoadingState />}>
                <DispatchFeedbackStats />
              </Suspense>
            </RequireRole>
          }
        />
        <Route path="/dispatch/incoming-call" element={<RequireRole role="dispatch"><DispatchIncomingCall /></RequireRole>} />
        <Route path="/dispatch/call/:id" element={<RequireRole role="dispatch"><DispatchCallScreen /></RequireRole>} />
        <Route path="/dispatch/case/:id" element={<RequireRole role="dispatch"><DispatchCaseDetail /></RequireRole>} />
        <Route path="/dispatch/emergency-details/:id" element={<RequireRole role="dispatch"><DispatchEmergencyAssessment /></RequireRole>} />
        <Route
          path="/dispatch/unit-search"
          element={
            <RequireRole role="dispatch">
              <Suspense fallback={<LoadingState />}>
                <DispatchUnitSearch />
              </Suspense>
            </RequireRole>
          }
        />

        <Route path="/rescue/dashboard" element={<RequireRole role="rescue"><RescueDashboard /></RequireRole>} />
        <Route path="/rescue/new-case" element={<RequireRole role="rescue"><RescueNewCase /></RequireRole>} />
        <Route path="/rescue/case/:id" element={<RequireRole role="rescue"><RescueCaseDetail /></RequireRole>} />
        <Route path="/rescue/patient-record/:id" element={<RequireRole role="rescue"><RescuePatientRecord /></RequireRole>} />
        <Route path="/rescue/call-reporter/:id" element={<RequireRole role="rescue"><RescueCallReporter /></RequireRole>} />
        <Route path="/rescue/join-call/:id" element={<RequireRole role="rescue"><RescueJoinCall /></RequireRole>} />

        <Route path="/hospital/dashboard" element={<RequireRole role="hospital"><HospitalDashboard /></RequireRole>} />
        <Route path="/hospital/case/:id" element={<RequireRole role="hospital"><HospitalCaseDetail /></RequireRole>} />
        <Route path="/hospital-selection" element={<RequireRole role="rescue"><HospitalSelectionPage /></RequireRole>} />

        <Route path="/navigation/:id" element={<NavigationPage />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/personal-stats"
          element={
            <Suspense fallback={<LoadingState />}>
              <PersonalStats />
            </Suspense>
          }
        />
        <Route path="/settings" element={<Settings />} />
        <Route path="/current-cases" element={<CurrentCases />} />
        <Route path="/case-history" element={<CaseHistory />} />
        <Route path="/all-screens" element={<AllScreens />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </>
  )
}
