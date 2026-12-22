import { useState, useRef, useCallback } from "react"

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

export const useSpeech = ({ onResult }) => {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)
  // Identifica la última lectura: una cancelada no debe sonar cuando terminen de cargar las voces
  const speechIdRef = useRef(0)
  const audioRef = useRef(null)

  const startListening = useCallback(() => {
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = "es-MX"
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      onResult(transcript)
    }
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)

    recognitionRef.current = recognition
    recognition.start()
  }, [onResult])

  const stopListening = useCallback(() => {
    // abort() descarta el audio pendiente; stop() aún lo entregaría, ya sin nadie enfrente
    recognitionRef.current?.abort()
    setListening(false)
  }, [])

  const speakBrowser = useCallback((clean, speechId, onEnd) => {
    if (!window.speechSynthesis) {
      onEnd?.()
      return
    }
    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang = "es-MX"
    utterance.rate = 1.25
    utterance.pitch = 1.05

    const trySpeak = () => {
      if (speechId !== speechIdRef.current) return
      const voices = window.speechSynthesis.getVoices()
      const spanishVoice = voices.find(v => v.lang.startsWith("es"))
      if (spanishVoice) utterance.voice = spanishVoice
      utterance.onend = () => onEnd?.()
      window.speechSynthesis.speak(utterance)
    }

    // Las voces pueden no estar cargadas aún
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener("voiceschanged", trySpeak, { once: true })
    } else {
      trySpeak()
    }
  }, [])

  // Voz de ElevenLabs vía el backend; si falla (sin backend, sin llave, sin red) cae a la voz del navegador
  const speak = useCallback((text, onEnd) => {
    window.speechSynthesis?.cancel()
    audioRef.current?.pause()
    const speechId = ++speechIdRef.current
    const clean = text.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FEFF}]/gu, "").trim()

    fetch(`${import.meta.env.VITE_API_URL || ""}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean }),
    })
      .then((r) => {
        if (!r.ok) throw new Error(r.status)
        return r.blob()
      })
      .then((blob) => {
        if (speechId !== speechIdRef.current) return
        const audio = new Audio(URL.createObjectURL(blob))
        audioRef.current = audio
        audio.onended = () => onEnd?.()
        audio.onerror = () => speakBrowser(clean, speechId, onEnd)
        return audio.play().catch(() => speakBrowser(clean, speechId, onEnd))
      })
      .catch(() => {
        if (speechId === speechIdRef.current) speakBrowser(clean, speechId, onEnd)
      })
  }, [speakBrowser])

  const cancelSpeak = useCallback(() => {
    speechIdRef.current += 1
    audioRef.current?.pause()
    window.speechSynthesis?.cancel()
  }, [])

  const supported = !!SpeechRecognition

  return { listening, startListening, stopListening, speak, cancelSpeak, supported }
}
