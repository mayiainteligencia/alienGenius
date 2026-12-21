import { useRef } from "react"
import ParticlesBackground from "../components/ui/ParticlesBackground/ParticlesBackground"
import StandKioskExperience from "../features/stand/components/StandKioskExperience"
import MobileTipView from "../features/stand/components/MobileTipView"
import { useCampaignState } from "../hooks/useCampaignState"
import { useIsPhone } from "../hooks/useIsPhone"
import PhoneAssistantView from "../features/chat/components/PhoneAssistantView"
import { useChat } from "../features/chat/hooks/useChat"
import { particleColors, themeFromMessages, themeVars } from "../utils/productTheme"
import "./App.css"

const STAND_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Toca un espacio a la izquierda o pregúntame qué necesitas limpiar para darte el **Pinol** ideal y su dosis exacta."

function App() {
  const isPhone = useIsPhone()
  const recipeSyncRef = useRef(null)
  const resetChatRef = useRef(null)

  const standChat = useChat({
    defaultChannel: "Exhibidor Pinol",
    greeting: STAND_GREETING,
    onConsultation: (result) => recipeSyncRef.current?.(result),
  })

  resetChatRef.current = standChat.resetConversation

  const {
    isMobileQrMode,
    setIsMobileQrMode,
    sessionId,
    selectedSpaceId,
    selectSpace,
    activeRecipe,
    updateRecipeFromCase,
    updateRecipeFromConsultation,
    inactivityCountdown,
    markActivity,
  } = useCampaignState({
    isPhone,
    onInactivityReset: () => resetChatRef.current?.(),
  })

  recipeSyncRef.current = updateRecipeFromConsultation

  // La página toma el color del producto del que se está hablando; el reinicio la regresa al verde
  const theme = themeFromMessages(standChat.messages)

  // Vista móvil directa cuando un visitante escanea el QR con su teléfono (?modo=movil)
  if (isMobileQrMode) {
    return (
      <div className="app">
        <div className="bg-orb bg-orb--top-left" />
        <div className="bg-grid" />
        <MobileTipView
          activeRecipe={activeRecipe}
          onExitMobileMode={isPhone ? undefined : () => setIsMobileQrMode(false)}
          onConsultation={updateRecipeFromConsultation}
        />
      </div>
    )
  }

  if (isPhone) {
    return (
      <div className="app">
        <div className="bg-orb bg-orb--top-left" />
        <div className="bg-grid" />
        <PhoneAssistantView />
      </div>
    )
  }

  return (
    <div className="app" data-themed={theme ? "true" : undefined} style={themeVars(theme)}>
      <div className="theme-backdrop" aria-hidden="true" />
      <div className="bg-orb bg-orb--top-left" />
      <div className="bg-orb bg-orb--top-right" />
      <div className="bg-orb bg-orb--bottom" />
      <div className="bg-grid" />

      <ParticlesBackground colors={particleColors(theme)} />

      {inactivityCountdown !== null && (
        <div
          className="inactivity-toast"
          role="status"
          onClick={markActivity}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>
            Reiniciando pantalla para el siguiente visitante en{" "}
            <strong>{inactivityCountdown}s</strong>
          </span>
          <button type="button" onClick={markActivity}>
            Seguir explorando
          </button>
        </div>
      )}

      <main className="app__main">
        <StandKioskExperience
          key={sessionId}
          standChat={standChat}
          selectedSpaceId={selectedSpaceId}
          onSelectSpace={selectSpace}
          onSelectCase={updateRecipeFromCase}
          activeRecipe={activeRecipe}
        />
      </main>

      <footer className="footer">
        <p>
          Propuesta Exhibidor · <strong>Pinol +1,000 Usos × AlEn Genius</strong> 🌿
        </p>
      </footer>
    </div>
  )
}

export default App
