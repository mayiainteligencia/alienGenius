import { useState, useCallback, useMemo, useEffect, useRef } from "react"
import { ALL_PINOL_CASES, PINOL_PRODUCTS, PINOL_SPACES } from "../data/pinolCatalog"

const INACTIVITY_LIMIT_SECONDS = 60
const WARNING_THRESHOLD_SECONDS = 10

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

export const useCampaignState = ({ isVoiceActive = false, onInactivityReset } = {}) => {
  const initialUrl = useMemo(() => parseInitialUrlParams(), [])

  const [isMobileQrMode, setIsMobileQrMode] = useState(initialUrl.isMobileQrEntry)
  const [selectedSpaceId, setSelectedSpaceId] = useState("cocina")
  const [inactivityCountdown, setInactivityCountdown] = useState(null)

  const initialCase =
    ALL_PINOL_CASES.find((c) => c.id === initialUrl.initialUseId) || ALL_PINOL_CASES[0]

  const [activeRecipe, setActiveRecipe] = useState({
    useId: initialCase.id,
    useNumber: initialCase.useNumber,
    title: initialCase.title,
    quickTip: initialCase.quickTip,
    product: PINOL_PRODUCTS[initialCase.productId],
  })

  const lastActivityRef = useRef(Date.now())
  const onInactivityResetRef = useRef(onInactivityReset)
  onInactivityResetRef.current = onInactivityReset

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now()
    setInactivityCountdown(null)
  }, [])

  const startFreshConsultation = useCallback(() => {
    markActivity()
    onInactivityResetRef.current?.()
  }, [markActivity])

  const selectSpace = useCallback(
    (spaceId) => {
      markActivity()
      setSelectedSpaceId(spaceId)
      const space = PINOL_SPACES.find((s) => s.id === spaceId)
      if (space?.cases?.[0]) {
        const firstCase = space.cases[0]
        setActiveRecipe({
          useId: firstCase.id,
          useNumber: firstCase.useNumber,
          title: firstCase.title,
          quickTip: firstCase.quickTip,
          product: PINOL_PRODUCTS[firstCase.productId],
        })
      }
    },
    [markActivity]
  )

  const updateRecipeFromCase = useCallback(
    (caseItem) => {
      markActivity()
      setActiveRecipe({
        useId: caseItem.id,
        useNumber: caseItem.useNumber,
        title: caseItem.title,
        quickTip: caseItem.quickTip,
        product: PINOL_PRODUCTS[caseItem.productId] || PINOL_PRODUCTS["pinol-original"],
      })
    },
    [markActivity]
  )

  const updateRecipeFromConsultation = useCallback(
    ({ recommendedProduct, useId, recipeSummary }) => {
      markActivity()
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

  // Temporizador automático de inactividad (60 s) para entorno de kiosco/exhibidor
  useEffect(() => {
    if (isMobileQrMode || isVoiceActive || typeof window === "undefined") {
      setInactivityCountdown(null)
      return undefined
    }

    lastActivityRef.current = Date.now()
    let lastMoveStamp = 0

    const handleActivity = (e) => {
      if (e.type === "pointermove") {
        const now = Date.now()
        if (now - lastMoveStamp < 1000) return
        lastMoveStamp = now
      }
      lastActivityRef.current = Date.now()
      setInactivityCountdown(null)
    }

    const events = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel"]
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }))

    const interval = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - lastActivityRef.current) / 1000)
      const remaining = INACTIVITY_LIMIT_SECONDS - elapsedSec
      if (remaining <= 0) {
        // Reinicia la sesión para el siguiente visitante sin salir de la pantalla principal
        lastActivityRef.current = Date.now()
        setInactivityCountdown(null)
        setSelectedSpaceId("cocina")
        onInactivityResetRef.current?.()
      } else if (remaining <= WARNING_THRESHOLD_SECONDS) {
        setInactivityCountdown(remaining)
      }
    }, 1000)

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleActivity))
      clearInterval(interval)
    }
  }, [isMobileQrMode, isVoiceActive])

  return {
    isMobileQrMode,
    setIsMobileQrMode,
    startFreshConsultation,
    selectedSpaceId,
    selectSpace,
    activeRecipe,
    updateRecipeFromCase,
    updateRecipeFromConsultation,
    inactivityCountdown,
    markActivity,
  }
}
