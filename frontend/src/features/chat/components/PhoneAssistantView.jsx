import { useRef, useState } from "react"
import ParticlesBackground from "../../../components/ui/ParticlesBackground/ParticlesBackground"
import ChatInterface from "./ChatInterface"
import PhoneShowcase from "./PhoneShowcase"
import { useChat } from "../hooks/useChat"
import { useKeyboardViewport } from "../hooks/useKeyboardViewport"
import { QUICK_QUESTIONS } from "../../../constants/quickQuestions"
import { activeProductFromMessages, particleColors, themeFromMessages, themeVars } from "../../../utils/productTheme"
import "./PhoneAssistantView.css"

const PHONE_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Pregúntame qué necesitas limpiar y te doy el **Pinol** ideal y su dosis exacta."

// Quien entra a la página desde su teléfono, sin escanear el QR, ve solo el asistente.
// Al conversar, el robot pasa a la barra de arriba y su lugar lo ocupa la vitrina:
// primero la tira de espacios y, con la primera recomendación, la franja del producto.
export default function PhoneAssistantView() {
  const chat = useChat({ defaultChannel: "Móvil", greeting: PHONE_GREETING })
  const [selectedSpace, setSelectedSpace] = useState(null)
  const viewRef = useRef(null)
  useKeyboardViewport(viewRef)

  const theme = themeFromMessages(chat.messages)
  const product = activeProductFromMessages(chat.messages)
  const lastBotMessage = [...chat.messages].reverse().find((m) => m.role === "bot")

  const quickPrompts = selectedSpace
    ? selectedSpace.cases.map((c) => ({ label: c.title, prompt: c.prompt }))
    : QUICK_QUESTIONS

  return (
    <main
      ref={viewRef}
      className="phone-assistant"
      data-themed={theme ? "true" : undefined}
      style={themeVars(theme)}
    >
      {/* El fondo de la tablet (puntos y partículas) va aquí dentro para tomar el color del tema */}
      <div className="theme-backdrop" aria-hidden="true" />
      <div className="bg-grid" aria-hidden="true" />
      <ParticlesBackground colors={particleColors(theme)} />
      <ChatInterface
        chat={chat}
        variant="kiosk"
        layout="phone"
        channelName="Móvil"
        quickPrompts={quickPrompts}
        keepQuickPrompts={Boolean(selectedSpace)}
        showcase={
          <PhoneShowcase
            product={product}
            useId={lastBotMessage?.useId}
            selectedSpaceId={selectedSpace?.id}
            onSelectSpace={setSelectedSpace}
          />
        }
      />
    </main>
  )
}
