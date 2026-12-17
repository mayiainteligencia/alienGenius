import ChatInterface from "./ChatInterface"
import { useChat } from "../hooks/useChat"
import "./PhoneAssistantView.css"

const PHONE_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Pregúntame qué necesitas limpiar y te doy el **Pinol** ideal y su dosis exacta."

// Quien entra a la página desde su teléfono, sin escanear el QR, ve solo el asistente
export default function PhoneAssistantView() {
  const chat = useChat({ defaultChannel: "Móvil", greeting: PHONE_GREETING })

  return (
    <main className="phone-assistant">
      <ChatInterface chat={chat} variant="kiosk" channelName="Móvil" />
    </main>
  )
}
