import { useRef } from "react"
import ParticlesBackground from "../components/ui/ParticlesBackground/ParticlesBackground"
import Navbar from "../components/ui/Navbar/Navbar"
import StandKioskExperience from "../features/stand/components/StandKioskExperience"
import MobileTipView from "../features/stand/components/MobileTipView"
import { useCampaignState } from "../hooks/useCampaignState"
import { useChat } from "../features/chat/hooks/useChat"
import "./App.css"

const STAND_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Toca un espacio a la izquierda o pregúntame qué necesitas limpiar para darte el **Pinol** ideal y su dosis exacta."

function App() {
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
    startFreshConsultation,
    selectedSpaceId,
    selectSpace,
    activeRecipe,
    updateRecipeFromCase,
    updateRecipeFromConsultation,
    inactivityCountdown,
    markActivity,
  } = useCampaignState({
    isVoiceActive: standChat.voiceMode,
    onInactivityReset: () => resetChatRef.current?.(),
  })

  recipeSyncRef.current = updateRecipeFromConsultation

  // Vista móvil directa cuando un visitante escanea el QR con su teléfono (?modo=movil)
  if (isMobileQrMode) {
    return (
      <div className="app">
        <div className="bg-orb bg-orb--top-left" />
        <div className="bg-grid" />
        <MobileTipView
          activeRecipe={activeRecipe}
          onExitMobileMode={() => setIsMobileQrMode(false)}
          onConsultation={updateRecipeFromConsultation}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <div className="bg-orb bg-orb--top-left" />
      <div className="bg-orb bg-orb--top-right" />
      <div className="bg-orb bg-orb--bottom" />
      <div className="bg-grid" />

      <ParticlesBackground />

      <Navbar onNewConsultation={startFreshConsultation} />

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
          standChat={standChat}
          selectedSpaceId={selectedSpaceId}
          onSelectSpace={selectSpace}
          onSelectCase={updateRecipeFromCase}
          activeRecipe={activeRecipe}
        />
      </main>

      <footer className="footer">
        <p>
          Propuesta Exhibidor Campaña Abril · <strong>Pinol +1,000 Usos × AlEn Genius</strong> 🌿
        </p>
      </footer>
    </div>
  )
}

export default App
