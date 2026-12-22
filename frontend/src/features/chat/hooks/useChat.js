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
  // Botón de bocina: las respuestas se leen en voz alta aunque la pregunta sea escrita
  const [speakReplies, setSpeakReplies] = useState(false)
  const speakRepliesRef = useRef(false)

  const sendMessageRef = useRef(null)
  const voiceModeRef = useRef(false)
  // Aumenta en cada reinicio: lo que quedó pendiente de la sesión anterior se descarta
  const sessionRef = useRef(0)
  // Última pregunta del usuario: permite entender una respuesta corta como «es de madera»
  const lastQuestionRef = useRef("")

  const { listening, startListening, stopListening, speak, cancelSpeak, supported } = useSpeech({
    onResult: (transcript) => sendMessageRef.current?.(transcript, `${defaultChannel} · Voz`),
  })

  const listenAfter = useCallback(
    (delay) => {
      const session = sessionRef.current
      setTimeout(() => {
        if (voiceModeRef.current && session === sessionRef.current) startListening()
      }, delay)
    },
    [startListening]
  )

  const sendMessage = useCallback(
    async (text, channelOverride) => {
      if (!text || !text.trim()) return

      const session = sessionRef.current
      const cleanInput = text.trim()
      const userMsg = createMessage("user", cleanInput)
      setMessages((prev) => [...prev, userMsg])
      setInput("")
      setTyping(true)
      setChatState(CHAT_STATES.THINKING)
      if (voiceModeRef.current) setVoiceTurn(VOICE_TURNS.BOT)

      const workTimer = setTimeout(() => {
        if (session === sessionRef.current) setChatState(CHAT_STATES.WORKING)
      }, 320)

      try {
        const previousMessage = lastQuestionRef.current
        lastQuestionRef.current = cleanInput
        const result = await getBotConsultation(cleanInput, { previousMessage })
        clearTimeout(workTimer)
        if (session !== sessionRef.current) return
        setTyping(false)
        setChatState(CHAT_STATES.SUCCESS)

        const botMsg = createMessage("bot", result.reply, {
          recommendedProduct: result.recommendedProduct,
          safetyAlert: result.safetyAlert,
          recipeSummary: result.recipeSummary,
          matchedSurface: result.matchedSurface,
          useId: result.useId,
          isFallback: Boolean(result.isFallback),
          subdued: Boolean(result.subdued),
        })
        setMessages((prev) => [...prev, botMsg])

        onConsultation?.({
          channel: channelOverride || (voiceModeRef.current ? `${defaultChannel} · Voz` : defaultChannel),
          query: cleanInput,
          ...result,
        })

        // Solo se lee en voz alta si la persona entró por el botón de voz
        if (voiceModeRef.current) {
          const spokenClean = result.reply.replace(/\*\*/g, "").replace(/\*/g, "")
          speak(spokenClean, () => {
            if (voiceModeRef.current && session === sessionRef.current) {
              setVoiceTurn(VOICE_TURNS.USER)
              setChatState(CHAT_STATES.IDLE)
              listenAfter(380)
            }
          })
        } else if (speakRepliesRef.current) {
          const spokenClean = result.reply.replace(/\*\*/g, "").replace(/\*/g, "")
          speak(spokenClean, () => {
            if (session === sessionRef.current) setChatState(CHAT_STATES.IDLE)
          })
        } else {
          setTimeout(() => {
            if (session === sessionRef.current) setChatState(CHAT_STATES.IDLE)
          }, 2600)
        }
      } catch (error) {
        clearTimeout(workTimer)
        if (session !== sessionRef.current) return
        setTyping(false)
        setChatState(CHAT_STATES.IDLE)
        setMessages((prev) => [
          ...prev,
          createMessage("bot", `Hubo un detalle al consultar la receta: ${error.message}`),
        ])
        if (voiceModeRef.current) {
          setVoiceTurn(VOICE_TURNS.USER)
          listenAfter(400)
        }
      }
    },
    [defaultChannel, listenAfter, onConsultation, speak]
  )

  sendMessageRef.current = sendMessage

  const enterVoiceMode = useCallback(() => {
    voiceModeRef.current = true
    setVoiceMode(true)
    setVoiceTurn(VOICE_TURNS.USER)
    setChatState(CHAT_STATES.IDLE)
    listenAfter(480)
  }, [listenAfter])

  const toggleSpeakReplies = useCallback(() => {
    const next = !speakRepliesRef.current
    speakRepliesRef.current = next
    setSpeakReplies(next)
    if (!next) cancelSpeak()
  }, [cancelSpeak])

  const exitVoiceMode = useCallback(() => {
    voiceModeRef.current = false
    setVoiceMode(false)
    stopListening()
    cancelSpeak()
    setChatState(CHAT_STATES.IDLE)
  }, [cancelSpeak, stopListening])

  const resetConversation = useCallback(() => {
    sessionRef.current += 1
    lastQuestionRef.current = ""
    voiceModeRef.current = false
    speakRepliesRef.current = false
    setSpeakReplies(false)
    stopListening()
    cancelSpeak()
    setVoiceMode(false)
    setVoiceTurn(VOICE_TURNS.USER)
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
    speakReplies,
    toggleSpeakReplies,
    voiceSupported: supported,
  }
}
