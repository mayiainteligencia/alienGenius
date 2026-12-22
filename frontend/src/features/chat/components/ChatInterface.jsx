import { useRef, useEffect, useState } from "react"
import { useChat, CHAT_STATES, VOICE_TURNS } from "../hooks/useChat"
import { QUICK_QUESTIONS } from "../../../constants/quickQuestions"
import { PRODUCT_THEMES } from "../../../data/productThemes"
import { isThemedReply } from "../../../utils/productTheme"
import alienGenius from "../../../assets/alienGenius.png"
import alienAvatar from "../../../assets/alienAvatar.png"
import caraSaludo from "../../../assets/caraSaludo.mp4"
import alienThinker from "../../../assets/alienThinker.mp4"
import alienWorks from "../../../assets/alienWorks.mp4"
import alienSuccess from "../../../assets/alienSuccess.mp4"
import "./ChatInterface.css"

// El robot es el ícono del asistente en la conversación. En el teléfono, donde no hay
// cabecera al conversar, el último ícono se anima con el video del estado actual.
const BotAvatar = ({ video = null }) => (
  <div className="avatar avatar--bot" aria-hidden="true">
    {video ? (
      <video
        key={video}
        src={video}
        autoPlay
        loop
        muted
        playsInline
        webkit-playsinline="true"
        className={`avatar__robot ${video === caraSaludo ? "avatar__robot--face" : "avatar__robot--body"}`}
      />
    ) : (
      <img src={alienAvatar} alt="" className="avatar__robot" />
    )}
  </div>
)

const UserAvatar = () => (
  <div className="avatar avatar--user" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </div>
)

const renderFormattedText = (text = "") =>
  text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i}>{part}</strong>
    ) : (
      part.split("*").map((sub, j) => (j % 2 === 1 ? <em key={`${i}-${j}`}>{sub}</em> : sub))
    )
  )

// Las sugerencias pueden ser texto o { label, prompt } (título corto y pregunta completa)
const toQuickPrompt = (q) => (typeof q === "string" ? { label: q, prompt: q } : q)

// Ficha ligera y minimalista: foto real de la botella Pinol + tip/dosis corta
const MinimalProductCard = ({ product, recipeSummary, safetyAlert, lit }) => {
  const [imgFailed, setImgFailed] = useState(false)
  if (!product) return null
  // Cada ficha lleva el color de su producto, aunque después se hable de otro.
  // Brilla (`lit`) solo cuando su respuesta también pinta la página (isThemedReply):
  // no junto a una alerta, la invitación a dar más detalle o un tema delicado
  const theme = PRODUCT_THEMES[product.id]

  return (
    <div
      className={`bot-product-card${lit ? " bot-product-card--lit" : ""}`}
      style={theme ? { "--card-accent": theme.accent, "--card-glow": theme.glow } : undefined}
    >
      <div className="bot-product-card__media">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            className="bot-product-card__img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="bot-product-card__bottle" style={{ background: product.bottleTone }}>
            <span className="bot-product-card__cap" style={{ background: product.capColor }} />
            <span className="bot-product-card__mini-label">PINOL</span>
          </div>
        )}
      </div>

      <div className="bot-product-card__info">
        <span className="bot-product-card__name">{product.name}</span>
        {recipeSummary && <p className="bot-product-card__dosage">{recipeSummary}</p>}
        {safetyAlert && <p className="bot-product-card__safety">⚠️ {safetyAlert}</p>}
      </div>
    </div>
  )
}

export const VIDEO_MAP = {
  [CHAT_STATES.IDLE]: caraSaludo,
  [CHAT_STATES.TYPING]: alienThinker,
  [CHAT_STATES.THINKING]: alienThinker,
  [CHAT_STATES.WORKING]: alienWorks,
  [CHAT_STATES.SUCCESS]: alienSuccess,
}

export default function ChatInterface({
  chat: externalChat,
  variant = "kiosk", // 'kiosk' | 'mobile'
  // En el teléfono el robot grande se oculta al conversar (pasa a los íconos de la
  // conversación) y deja lugar a `showcase`
  layout = "default", // 'default' | 'phone'
  showcase = null,
  quickPrompts = QUICK_QUESTIONS,
  // Las sugerencias se ocultan con el primer mensaje; `keepQuickPrompts` las deja, p. ej.
  // cuando son los tips de un espacio que la persona acaba de elegir
  keepQuickPrompts = false,
  channelName = "Exhibidor Pinol",
  showHeader = true,
}) {
  const internalChat = useChat()
  const chatApi = externalChat || internalChat

  const {
    messages,
    input,
    setInput,
    typing,
    chatState,
    sendMessage,
    onInputFocus,
    onInputBlur,
    listening,
    voiceMode,
    voiceTurn,
    enterVoiceMode,
    exitVoiceMode,
    speakReplies,
    toggleSpeakReplies,
    voiceSupported,
  } = chatApi

  const messagesRef = useRef(null)
  const videoRef = useRef(null)
  const [inputTouched, setInputTouched] = useState(false)
  const voiceVideoRef = useRef(null)

  // Robot grande en reposo; se encoge con la primera interacción y así se queda hasta el
  // reinicio, que vuelve a montar este componente
  const engaged = inputTouched || typing || messages.length > 1
  const conversationStarted = messages.some((m) => m.role === "user")
  const showQuickPrompts = quickPrompts?.length > 0 && (!conversationStarted || keepQuickPrompts)

  // Muestra el final de la charla o, si la última respuesta no cabe, su inicio.
  // También se ajusta mientras la caja crece al encogerse el robot.
  useEffect(() => {
    const box = messagesRef.current
    if (!box) return undefined
    const showLatest = () => {
      const last = box.lastElementChild
      const gap = 12
      const fits = !last || last.offsetHeight + gap <= box.clientHeight
      box.scrollTop = fits
        ? box.scrollHeight
        : box.scrollTop + last.getBoundingClientRect().top - box.getBoundingClientRect().top - gap
    }
    showLatest()
    const observer = new ResizeObserver(showLatest)
    observer.observe(box)
    return () => observer.disconnect()
  }, [messages, typing])

  // En el teléfono la cabecera se oculta al conversar: su video se pausa
  const heroHidden = layout === "phone" && engaged

  useEffect(() => {
    if (heroHidden) {
      videoRef.current?.pause()
    } else {
      videoRef.current?.load()
      videoRef.current?.play().catch(() => {})
    }
    voiceVideoRef.current?.load()
    voiceVideoRef.current?.play().catch(() => {})
  }, [chatState, heroHidden])

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input, channelName)
    }
  }

  const currentVideo = VIDEO_MAP[chatState]
  const isUserTurn = voiceTurn === VOICE_TURNS.USER
  const lastMessage = messages[messages.length - 1]
  // Solo un ícono animado a la vez: el de «escribiendo» o el de la última respuesta
  const liveAvatarId = heroHidden && !typing ? [...messages].reverse().find((m) => m.role === "bot")?.id : null

  return (
    <div
      className={`chat-wrapper chat-wrapper--${variant} ${
        layout === "phone" ? "chat-wrapper--phone" : ""
      } ${engaged ? "chat-wrapper--engaged" : ""}`}
    >
      {/* OVERLAY CONVERSACIÓN POR VOZ */}
      {voiceMode && (
        <div className="voice-overlay">
          <div className="voice-overlay__badge">PINOL · +1,000 USOS · ASISTENTE POR VOZ</div>
          <video
            ref={voiceVideoRef}
            key={currentVideo}
            src={currentVideo}
            autoPlay
            loop
            muted
            playsInline
            className="voice-overlay__video"
          />

          <div
            className={`voice-overlay__indicator ${
              isUserTurn ? "voice-overlay__indicator--user" : "voice-overlay__indicator--bot"
            }`}
          >
            {isUserTurn ? (
              <>
                <span className="voice-overlay__dot" />
                <span className="voice-overlay__dot" />
                <span className="voice-overlay__dot" />
                <span className="voice-overlay__label">
                  Habla ahora… ej. &ldquo;Ensucié mi mesa con salsa&rdquo;
                </span>
              </>
            ) : (
              <>
                <span className="voice-overlay__wave" />
                <span className="voice-overlay__wave" />
                <span className="voice-overlay__wave" />
                <span className="voice-overlay__label">AlEn Genius te está respondiendo…</span>
              </>
            )}
          </div>

          {/* En tienda puede no oírse: la alerta también se lee en pantalla */}
          {lastMessage?.safetyAlert && (
            <p className="voice-overlay__alert" role="alert">
              {renderFormattedText(lastMessage.text)}
            </p>
          )}

          <button type="button" className="voice-overlay__exit" onClick={exitVoiceMode}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            Salir del modo voz
          </button>
        </div>
      )}

      {/* CABECERA DEL ROBOT: grande en reposo, compacta al conversar */}
      {showHeader && (
        <div className="chat-hero">
          <div className="bot-orb">
            <video
              ref={videoRef}
              key={currentVideo}
              src={currentVideo}
              autoPlay
              loop
              muted
              playsInline
              webkit-playsinline="true"
              className="bot-video bot-video--fade"
            />
            <div className="bot-glow" />
          </div>

          <div className="chat-hero__meta">
            {variant !== "mobile" && (
              <img src={alienGenius} alt="AlEn Genius" className="chat-hero__logo" />
            )}
            <p className="chat-hero__subtitle">Tu experto en los +1,000 usos cotidianos de Pinol</p>
          </div>
        </div>
      )}

      {showcase && engaged && <div className="chat-showcase">{showcase}</div>}

      {/* CAJA DE CONVERSACIÓN */}
      <div className="chat-box">
        <div className="chat-messages" ref={messagesRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-message chat-message--${msg.role}`}>
              {msg.role === "bot" ? (
                <BotAvatar video={msg.id === liveAvatarId ? currentVideo : null} />
              ) : (
                <UserAvatar />
              )}
              <div className="bubble">
                <p>{renderFormattedText(msg.text)}</p>
                {msg.role === "bot" && msg.recommendedProduct && (
                  <MinimalProductCard
                    product={msg.recommendedProduct}
                    recipeSummary={msg.recipeSummary}
                    safetyAlert={msg.safetyAlert}
                    lit={isThemedReply(msg)}
                  />
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="chat-message chat-message--bot">
              <BotAvatar video={heroHidden ? currentVideo : null} />
              <div className="bubble bubble--typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
        </div>

        {showQuickPrompts && (
          <div className="chat-quick">
            {quickPrompts.map(toQuickPrompt).map((q) => (
              <button
                key={q.prompt}
                type="button"
                className="quick-btn"
                onClick={() => sendMessage(q.prompt, channelName)}
              >
                {q.label}
              </button>
            ))}
          </div>
        )}

        <div className="chat-input-wrap">
          <div className="chat-input-box">
            <button
              type="button"
              className={`chat-send chat-speak-btn ${speakReplies ? "chat-speak-btn--on" : ""}`}
              onClick={toggleSpeakReplies}
              aria-pressed={speakReplies}
              title={speakReplies ? "Silenciar respuestas" : "Escuchar las respuestas en voz"}
              aria-label={speakReplies ? "Silenciar respuestas" : "Escuchar las respuestas en voz"}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 9v6h4l5 4V5L8 9H4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                {speakReplies ? (
                  <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              onFocus={() => {
                setInputTouched(true)
                onInputFocus()
              }}
              onBlur={onInputBlur}
              placeholder={
                listening
                  ? "Escuchando tu pregunta..."
                  : "Pregúntame qué limpiar con Pinol..."
              }
              className="chat-input"
            />
            {voiceSupported && (
              <button
                type="button"
                className="chat-send chat-voice-mode-btn"
                onClick={enterVoiceMode}
                title="Hablar por voz con AlEn Genius"
                aria-label="Hablar por voz"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="9" y="2" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
                  <path d="M5 10a7 7 0 0 0 14 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="9" y1="21" x2="15" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className={`chat-send ${input.trim() ? "chat-send--active" : ""}`}
              onClick={() => sendMessage(input, channelName)}
              disabled={!input.trim()}
              title="Enviar consulta"
              aria-label="Enviar consulta"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path
                  d="M22 2L15 22L11 13L2 9L22 2Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
