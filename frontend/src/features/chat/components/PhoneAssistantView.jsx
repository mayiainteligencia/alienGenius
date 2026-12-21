import { useState } from "react"
import ChatInterface from "./ChatInterface"
import PhoneShowcase from "./PhoneShowcase"
import { useChat } from "../hooks/useChat"
import { QUICK_QUESTIONS } from "../../../constants/quickQuestions"
import { activeProductFromMessages, themeFromMessages, themeVars } from "../../../utils/productTheme"
import "./PhoneAssistantView.css"

const PHONE_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Pregúntame qué necesitas limpiar y te doy el **Pinol** ideal y su dosis exacta."

// Quien entra a la página desde su teléfono, sin escanear el QR, ve solo el asistente.
// Al conversar, el robot pasa a la barra de arriba y su lugar lo ocupa la vitrina:
// primero la tira de espacios y, con la primera recomendación, la franja del producto.
export default function PhoneAssistantView() {
  const chat = useChat({ defaultChannel: "Móvil", greeting: PHONE_GREETING })
  const [selectedSpace, setSelectedSpace] = useState(null)

  const theme = themeFromMessages(chat.messages)
  const product = activeProductFromMessages(chat.messages)
  const lastBotMessage = [...chat.messages].reverse().find((m) => m.role === "bot")

  const quickPrompts = selectedSpace
    ? selectedSpace.cases.map((c) => ({ label: c.title, prompt: c.prompt }))
    : QUICK_QUESTIONS

  return (
    <main
      className="phone-assistant"
      data-themed={theme ? "true" : undefined}
      style={themeVars(theme)}
    >
      <div className="theme-backdrop" aria-hidden="true" />
      <ChatInterface
        chat={chat}
        variant="kiosk"
        layout="phone"
        channelName="Móvil"
        quickPrompts={quickPrompts}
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
