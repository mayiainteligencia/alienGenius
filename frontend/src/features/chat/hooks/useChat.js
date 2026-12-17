import { useState, useRef, useCallback } from "react"
import { getBotConsultation, createMessage } from "../services/chatService"
import { useSpeech } from "./useSpeech"

export const CHAT_STATES = {
  IDLE: "idle",
  TYPING: "typing",
  THINKING: "thinking",
  WORKING: "working",
  SUCCESS: "success",
}

export const VOICE_TURNS = {
  USER: "user",
  BOT: "bot",
}

const DEFAULT_GREETING =
  "¡Hola! Soy **AlEn Genius** 🌿 Conoce **los +1,000 usos cotidianos de Pinol**. Cuéntame qué se ensució —por ejemplo: *\"ensucié mi mesa con salsa\"*— y te doy la solución exacta."

export const useChat = ({ onConsultation, defaultChannel = "Web Campaña", greeting = DEFAULT_GREETING } = {}) => {
  const [messages, setMessages] = useState(() => [createMessage("bot", greeting)])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const [chatState, setChatState] = useState(CHAT_STATES.IDLE)
  const [voiceMode, setVoiceMode] = useState(false)
  const [voiceTurn, setVoiceTurn] = useState(VOICE_TURNS.USER)

  const sendMessageRef = useRef(null)
  const voiceModeRef = useRef(false)

  const { listening, startListening, stopListening, speak, cancelSpeak, supported } = useSpeech({
    onResult: (transcript) => sendMessageRef.current?.(transcript, `${defaultChannel} · Voz`),
  })

  const sendMessage = useCallback(
    async (text, channelOverride) => {
      if (!text || !text.trim()) return

      const cleanInput = text.trim()
      const userMsg = createMessage("user", cleanInput)
      setMessages((prev) => [...prev, userMsg])
      setInput("")
      setTyping(true)
      setChatState(CHAT_STATES.THINKING)
      if (voiceModeRef.current) setVoiceTurn(VOICE_TURNS.BOT)

      const workTimer = setTimeout(() => setChatState(CHAT_STATES.WORKING), 320)

      try {
        const result = await getBotConsultation(cleanInput)
        clearTimeout(workTimer)
        setTyping(false)
        setChatState(CHAT_STATES.SUCCESS)

        const botMsg = createMessage("bot", result.reply, {
          recommendedProduct: result.recommendedProduct,
          safetyAlert: result.safetyAlert,
          recipeSummary: result.recipeSummary,
          matchedSurface: result.matchedSurface,
        })
        setMessages((prev) => [...prev, botMsg])

        onConsultation?.({
          channel: channelOverride || (voiceModeRef.current ? `${defaultChannel} · Voz` : defaultChannel),
          query: cleanInput,
          ...result,
        })

        const spokenClean = result.reply.replace(/\*\*/g, "").replace(/\*/g, "")
        speak(spokenClean, () => {
          if (voiceModeRef.current) {
            setVoiceTurn(VOICE_TURNS.USER)
            setChatState(CHAT_STATES.IDLE)
            setTimeout(() => startListening(), 380)
          }
        })

        if (!voiceModeRef.current) {
          setTimeout(() => setChatState(CHAT_STATES.IDLE), 2600)
        }
      } catch (error) {
        clearTimeout(workTimer)
        setTyping(false)
        setChatState(CHAT_STATES.IDLE)
        setMessages((prev) => [
          ...prev,
          createMessage("bot", `Hubo un detalle al consultar la receta: ${error.message}`),
        ])
        if (voiceModeRef.current) {
          setVoiceTurn(VOICE_TURNS.USER)
          setTimeout(() => startListening(), 400)
        }
      }
    },
    [defaultChannel, onConsultation, speak, startListening]
  )

  sendMessageRef.current = sendMessage

  const enterVoiceMode = useCallback(() => {
    voiceModeRef.current = true
    setVoiceMode(true)
    setVoiceTurn(VOICE_TURNS.USER)
    setChatState(CHAT_STATES.IDLE)
    setTimeout(() => startListening(), 480)
  }, [startListening])

  const exitVoiceMode = useCallback(() => {
    voiceModeRef.current = false
    setVoiceMode(false)
    stopListening()
    cancelSpeak()
    setChatState(CHAT_STATES.IDLE)
  }, [cancelSpeak, stopListening])

  const resetConversation = useCallback(() => {
    stopListening()
    cancelSpeak()
    voiceModeRef.current = false
    setVoiceMode(false)
    setInput("")
    setTyping(false)
    setChatState(CHAT_STATES.IDLE)
    setMessages([createMessage("bot", greeting)])
  }, [cancelSpeak, greeting, stopListening])

  const onInputFocus = () => {
    if (chatState === CHAT_STATES.IDLE) setChatState(CHAT_STATES.TYPING)
  }

  const onInputBlur = () => {
    if (chatState === CHAT_STATES.TYPING) setChatState(CHAT_STATES.IDLE)
  }

  return {
    messages,
    input,
    setInput,
    typing,
    chatState,
    sendMessage,
    resetConversation,
    onInputFocus,
    onInputBlur,
    listening,
    startListening,
    stopListening,
    voiceMode,
    voiceTurn,
    enterVoiceMode,
    exitVoiceMode,
    voiceSupported: supported,
  }
}
