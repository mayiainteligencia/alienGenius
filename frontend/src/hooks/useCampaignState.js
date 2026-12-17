import { useState, useCallback, useMemo, useEffect, useRef } from "react"
import { ALL_PINOL_CASES, PINOL_PRODUCTS, PINOL_SPACES } from "../data/pinolCatalog"
import { getSessionStatus, SESSION_PHASES } from "../utils/sessionTimer"

const INITIAL_SPACE_ID = "cocina"

const toRecipe = (caseItem) => ({
  useId: caseItem.id,
  useNumber: caseItem.useNumber,
  title: caseItem.title,
  quickTip: caseItem.quickTip,
  product: PINOL_PRODUCTS[caseItem.productId] || PINOL_PRODUCTS["pinol-original"],
})

const parseInitialUrlParams = () => {
  if (typeof window === "undefined") {
    return { isMobileQrEntry: false, initialUseId: "mesa-salsa" }
  }
  const params = new URLSearchParams(window.location.search)
  return {
    isMobileQrEntry: params.get("modo") === "movil",
    initialUseId: params.get("uso") || "mesa-salsa",
  }
}

export const useCampaignState = ({ onInactivityReset, isPhone = false } = {}) => {
  const initialUrl = useMemo(() => parseInitialUrlParams(), [])

  const [isMobileQrMode, setIsMobileQrMode] = useState(initialUrl.isMobileQrEntry)
  const [selectedSpaceId, setSelectedSpaceId] = useState(INITIAL_SPACE_ID)
  const [inactivityCountdown, setInactivityCountdown] = useState(null)
  // Cambia en cada reinicio; App lo usa como key para cerrar las ventanas abiertas
  const [sessionId, setSessionId] = useState(0)

  const initialCase =
    ALL_PINOL_CASES.find((c) => c.id === initialUrl.initialUseId) || ALL_PINOL_CASES[0]

  const [activeRecipe, setActiveRecipe] = useState(() => toRecipe(initialCase))

  const [isSessionActive, setIsSessionActive] = useState(false)

  const hasSessionRef = useRef(false)
  const lastActivityRef = useRef(Date.now())
  const onInactivityResetRef = useRef(onInactivityReset)
  onInactivityResetRef.current = onInactivityReset

  const markActivity = useCallback(() => {
    hasSessionRef.current = true
    setIsSessionActive(true)
    lastActivityRef.current = Date.now()
    setInactivityCountdown(null)
  }, [])

  const resetSession = useCallback(() => {
    hasSessionRef.current = false
    setIsSessionActive(false)
    setInactivityCountdown(null)
    setSelectedSpaceId(INITIAL_SPACE_ID)
    setActiveRecipe(toRecipe(ALL_PINOL_CASES[0]))
    setSessionId((id) => id + 1)
    onInactivityResetRef.current?.()
    window.scrollTo(0, 0)
  }, [])

  const selectSpace = useCallback(
    (spaceId) => {
      markActivity()
      setSelectedSpaceId(spaceId)
      const space = PINOL_SPACES.find((s) => s.id === spaceId)
      if (space?.cases?.[0]) {
        setActiveRecipe(toRecipe(space.cases[0]))
      }
    },
    [markActivity]
  )

  const updateRecipeFromCase = useCallback(
    (caseItem) => {
      markActivity()
      setActiveRecipe(toRecipe(caseItem))
    },
    [markActivity]
  )

  const updateRecipeFromConsultation = useCallback(
    ({ recommendedProduct, useId, recipeSummary }) => {
      markActivity()
      // Una emergencia no trae tip: el QR conserva el anterior
      if (!useId) return
      const matched = ALL_PINOL_CASES.find((c) => c.id === useId) || ALL_PINOL_CASES[0]
      setActiveRecipe({
        useId: matched.id,
        useNumber: matched.useNumber,
        title: matched.title,
        quickTip: recipeSummary || matched.quickTip,
        product: recommendedProduct || PINOL_PRODUCTS[matched.productId],
      })
    },
    [markActivity]
  )

  // Reinicio automático para el siguiente visitante. También cuenta en modo voz: si alguien
  // se va con la voz activa, el exhibidor no debe quedarse en esa pantalla.
  useEffect(() => {
    if (isMobileQrMode || isPhone || typeof window === "undefined") {
      setInactivityCountdown(null)
      return undefined
    }

    const handleActivity = (e) => {
      // El aviso atiende su propio toque; si se ocultara aquí, el toque caería en lo que hay debajo
      if (e.target?.closest?.(".inactivity-toast")) return
      // Mover el puntero prolonga una sesión, pero no la inicia
      if (e.type === "pointermove" && !hasSessionRef.current) return
      markActivity()
    }

    const events = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel"]
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }))

    const interval = setInterval(() => {
      const { phase, remaining } = getSessionStatus({
        hasSession: hasSessionRef.current,
        lastActivityAt: lastActivityRef.current,
        now: Date.now(),
      })
      if (phase === SESSION_PHASES.EXPIRED) resetSession()
      else if (phase === SESSION_PHASES.WARNING) setInactivityCountdown(remaining)
    }, 1000)

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity))
      clearInterval(interval)
    }
  }, [isMobileQrMode, isPhone, markActivity, resetSession])

  return {
    isMobileQrMode,
    setIsMobileQrMode,
    sessionId,
    isSessionActive,
    selectedSpaceId,
    selectSpace,
    activeRecipe,
    updateRecipeFromCase,
    updateRecipeFromConsultation,
    inactivityCountdown,
    markActivity,
  }
}
