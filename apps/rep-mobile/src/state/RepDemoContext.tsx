import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  acceptHandoverInStorage,
  currentRepId,
  handovers as seedHandovers,
  loadDemoSnapshot,
  visits as seedVisits,
  type Handover,
  type VisitLog,
} from '@shared'

type Coords = { lat: number; lng: number }

type RepDemoContextValue = {
  authed: boolean
  login: () => void
  logout: () => void
  locationEnabled: boolean
  coords: Coords | null
  enableLocation: () => void
  handovers: Handover[]
  acceptHandover: (id: string) => void
  visits: VisitLog[]
  activeVisitId: string | null
  startVisit: (visitId: string) => void
  saveVisitLog: (
    visitId: string,
    data: Pick<VisitLog, 'itemLines' | 'paymentMethod' | 'amountPaid'>,
  ) => void
  checkoutVisit: (visitId: string) => void
  repId: string
}

const RepDemoContext = createContext<RepDemoContextValue | null>(null)

export function RepDemoProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(() => localStorage.getItem('jumla-jo-rep-auth') === '1')
  const [locationEnabled, setLocationEnabled] = useState(false)
  const [coords, setCoords] = useState<Coords | null>(null)
  const [handovers, setHandovers] = useState(() => {
    try {
      return loadDemoSnapshot().handovers.filter((h) => h.repId === currentRepId)
    } catch {
      return seedHandovers.filter((h) => h.repId === currentRepId)
    }
  })
  const [visits, setVisits] = useState(() => seedVisits.filter((v) => v.repId === currentRepId))
  const activeVisitId = useMemo(
    () => visits.find((v) => v.status === 'active')?.id ?? null,
    [visits],
  )

  const login = useCallback(() => {
    localStorage.setItem('jumla-jo-rep-auth', '1')
    setAuthed(true)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('jumla-jo-rep-auth')
    setAuthed(false)
  }, [])

  /** Demo UI only — no browser geolocation / GPS permission. */
  const enableLocation = useCallback(() => {
    setCoords({ lat: 31.9539, lng: 35.9106 })
    setLocationEnabled(true)
  }, [])

  const acceptHandover = useCallback((id: string) => {
    const next = acceptHandoverInStorage(id)
    if (next) {
      setHandovers(next.handovers.filter((h) => h.repId === currentRepId))
      return
    }
    setHandovers((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status: 'received' as const } : h)),
    )
  }, [])

  const startVisit = useCallback(
    (visitId: string) => {
      if (!locationEnabled || !coords) return
      setVisits((prev) => {
        if (prev.some((v) => v.status === 'active' && v.id !== visitId)) return prev
        const now = new Date().toISOString()
        return prev.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status: 'active' as const,
                checkInAt: now,
                checkInLat: coords.lat,
                checkInLng: coords.lng,
              }
            : v,
        )
      })
    },
    [coords, locationEnabled],
  )

  const saveVisitLog = useCallback(
    (
      visitId: string,
      data: Pick<VisitLog, 'itemLines' | 'paymentMethod' | 'amountPaid'>,
    ) => {
      setVisits((prev) => prev.map((v) => (v.id === visitId ? { ...v, ...data } : v)))
    },
    [],
  )

  const checkoutVisit = useCallback(
    (visitId: string) => {
      const point = coords ?? { lat: 31.9539, lng: 35.9106 }
      const now = new Date().toISOString()
      setVisits((prev) =>
        prev.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status: 'done' as const,
                checkOutAt: now,
                checkOutLat: point.lat,
                checkOutLng: point.lng,
              }
            : v,
        ),
      )
    },
    [coords],
  )

  const value = useMemo(
    () => ({
      authed,
      login,
      logout,
      locationEnabled,
      coords,
      enableLocation,
      handovers,
      acceptHandover,
      visits,
      activeVisitId,
      startVisit,
      saveVisitLog,
      checkoutVisit,
      repId: currentRepId,
    }),
    [
      authed,
      login,
      logout,
      locationEnabled,
      coords,
      enableLocation,
      handovers,
      acceptHandover,
      visits,
      activeVisitId,
      startVisit,
      saveVisitLog,
      checkoutVisit,
    ],
  )

  return <RepDemoContext.Provider value={value}>{children}</RepDemoContext.Provider>
}

export function useRepDemo() {
  const ctx = useContext(RepDemoContext)
  if (!ctx) throw new Error('useRepDemo must be used within RepDemoProvider')
  return ctx
}
