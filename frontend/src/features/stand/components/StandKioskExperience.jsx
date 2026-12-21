import { useMemo, useRef, useState } from "react"
import { PINOL_SPACES, PINOL_PRODUCTS } from "../../../data/pinolCatalog"
import { PRODUCT_THEMES } from "../../../data/productThemes"
import { encodeQrMatrix } from "../../../utils/qrEncoder"
import ChatInterface from "../../chat/components/ChatInterface"
import { useTileRotation } from "../hooks/useTileRotation"
import "./StandKioskExperience.css"

const SPACE_IDS = PINOL_SPACES.map((s) => s.id)
const findSpace = (id) => PINOL_SPACES.find((s) => s.id === id)

const TileLabel = ({ space, entering = false }) => (
  <>
    <div className="space-photo-card__scrim" />
    <div className={`space-photo-card__content ${entering ? "space-photo-card__content--entering" : ""}`}>
      <span className="space-photo-card__pill">{space.cases.length} tips</span>
      <strong className="space-photo-card__name">{space.name}</strong>
    </div>
  </>
)

function QrSvg({ value, className = "stand-qr-svg" }) {
  const qr = useMemo(() => encodeQrMatrix(value), [value])
  const margin = 2
  const viewSize = qr.size + margin * 2

  return (
    <svg
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Código QR hacia ${value}`}
    >
      <rect width={viewSize} height={viewSize} fill="#FFFFFF" rx="1" />
      {qr.matrix.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c + margin}
              y={r + margin}
              width={1}
              height={1}
              fill="#0B5D33"
            />
          ) : null
        )
      )}
    </svg>
  )
}

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)

const ChatBubbleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-4.9A8.5 8.5 0 1 1 21 12Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
)

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function StandKioskExperience({
  standChat,
  selectedSpaceId,
  onSelectSpace,
  onSelectCase,
  activeRecipe,
}) {
  const assistantSectionRef = useRef(null)
  const [openSpaceId, setOpenSpaceId] = useState(null)
  const [qrExpanded, setQrExpanded] = useState(false)
  const { order, previous, turn } = useTileRotation(SPACE_IDS)

  const openSpace = PINOL_SPACES.find((s) => s.id === openSpaceId) || null
  const activeSpaceName =
    PINOL_SPACES.find((s) => s.id === selectedSpaceId)?.name || "Hogar"

  const qrUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "https://alengenius.com/"
    const params = new URLSearchParams({
      modo: "movil",
      uso: activeRecipe?.useId || "mesa-salsa",
    })
    return `${origin}?${params.toString()}`
  }, [activeRecipe?.useId])

  const scrollToAssistant = () => {
    if (typeof window !== "undefined" && window.innerWidth < 900) {
      assistantSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleTileClick = (space) => {
    onSelectSpace?.(space.id)
    setQrExpanded(false)
    setOpenSpaceId(space.id)
  }

  const handleAskCase = (caseItem) => {
    onSelectCase?.(caseItem)
    setOpenSpaceId(null)
    standChat.sendMessage(caseItem.prompt, `Exhibidor · ${openSpace?.name || activeSpaceName}`)
    scrollToAssistant()
  }

  return (
    <div className="stand-shell">
      <div className="stand-layout">
        {/* COLUMNA IZQUIERDA: MOSAICO 4×3 DE AZULEJOS (11 ESPACIOS + AZULEJO #12 QR) + OVERLAY FLOTANTE */}
        <section className="stand-spaces-col" aria-label="Espacios de limpieza Pinol">
          <div className="stand-section-head">
            <img src="/images/logo-pinol.svg" alt="Pinol" className="stand-section-logo" />
            <span className="stand-section-kicker">+1,000 USOS EN TU HOGAR</span>
            <h1 className="stand-section-title">Toca un espacio para ver soluciones rápidas</h1>
          </div>

          <div className="spaces-mosaic-stage">
            <div className="spaces-photo-grid">
              {order.map((spaceId, position) => {
                const space = findSpace(spaceId)
                const leaving = previous[position] !== spaceId ? findSpace(previous[position]) : null
                const isSelected = space.id === (openSpaceId || selectedSpaceId)
                return (
                  <button
                    key={space.id}
                    type="button"
                    className={`space-photo-card ${isSelected ? "space-photo-card--active" : ""}`}
                    onClick={() => handleTileClick(space)}
                  >
                    <img
                      src={space.image}
                      alt={space.name}
                      className="space-photo-card__img space-photo-card__img--base"
                      loading="lazy"
                    />
                    {space.hoverImage && (
                      <img
                        src={space.hoverImage}
                        alt=""
                        aria-hidden="true"
                        className="space-photo-card__img space-photo-card__img--hover"
                        loading="lazy"
                      />
                    )}
                    <TileLabel key={leaving ? turn : "label"} space={space} entering={Boolean(leaving)} />
                    {leaving && (
                      <div key={`leaving-${turn}`} className="space-photo-card__leaving" aria-hidden="true">
                        <img src={leaving.image} alt="" className="space-photo-card__img" decoding="sync" />
                        <TileLabel space={leaving} />
                      </div>
                    )}
                  </button>
                )
              })}

              {/* AZULEJO #12: CÓDIGO QR INTEGRADO EN EL MOSAICO 4×3 */}
              <button
                type="button"
                className="qr-tile-card"
                onClick={() => {
                  setOpenSpaceId(null)
                  setQrExpanded(true)
                }}
                aria-label="Ampliar código QR para llevar el tip al celular"
              >
                <div className="qr-tile-card__qr-wrap">
                  <QrSvg value={qrUrl} className="qr-tile-card__svg" />
                </div>
                <div className="qr-tile-card__meta">
                  <span className="qr-tile-card__kicker">LLÉVALO EN TU CELULAR</span>
                  <strong className="qr-tile-card__title">
                    Tip {activeRecipe?.useNumber || "#001"}
                  </strong>
                  <span className="qr-tile-card__sub">Toca para ampliar QR</span>
                </div>
              </button>
            </div>

            {/* OVERLAY FLOTANTE DE TIPS SOBRE LOS MOSAICOS (SIN MOVER EL LAYOUT) */}
            {openSpace && (
              <div
                className="tips-overlay-backdrop"
                onClick={() => setOpenSpaceId(null)}
                role="dialog"
                aria-modal="false"
                aria-label={`Tips de ${openSpace.name}`}
              >
                <div className="tips-overlay-card" onClick={(e) => e.stopPropagation()}>
                  <div className="tips-overlay-card__head">
                    <div className="tips-overlay-card__space">
                      <img src={openSpace.image} alt={openSpace.name} />
                      <div>
                        <span className="tips-overlay-card__eyebrow">SOLUCIONES PINOL</span>
                        <h2>
                          {openSpace.name} · <span>{openSpace.subtitle}</span>
                        </h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tips-overlay-card__close"
                      onClick={() => setOpenSpaceId(null)}
                      aria-label="Cerrar tips"
                    >
                      <CloseIcon />
                    </button>
                  </div>

                  <div className="tips-overlay-grid">
                    {openSpace.cases.map((caseItem) => {
                      const product = PINOL_PRODUCTS[caseItem.productId]
                      const isActive = activeRecipe?.useId === caseItem.id
                      const productTheme = PRODUCT_THEMES[caseItem.productId]
                      return (
                        <article
                          key={caseItem.id}
                          className={`case-card ${isActive ? "case-card--active" : ""}`}
                          style={{
                            "--card-accent": productTheme.accent,
                            "--card-on-accent": productTheme.onAccent,
                          }}
                        >
                          <div className="case-card__top">
                            <span className="case-card__num">Uso {caseItem.useNumber}</span>
                            <div className="case-card__prod-mini">
                              <img src={product.image} alt={product.name} />
                              <span>{product.shortName}</span>
                            </div>
                          </div>

                          <h3 className="case-card__title">{caseItem.title}</h3>
                          <p className="case-card__tip">{caseItem.quickTip}</p>

                          <button
                            type="button"
                            className="case-card__ask-btn"
                            onClick={() => handleAskCase(caseItem)}
                          >
                            <span>Preguntar al asistente</span>
                            <ArrowRightIcon />
                          </button>
                        </article>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* OVERLAY AMPLIADO DE CÓDIGO QR */}
            {qrExpanded && (
              <div
                className="tips-overlay-backdrop"
                onClick={() => setQrExpanded(false)}
                role="dialog"
                aria-label="Código QR ampliado"
              >
                <div
                  className="tips-overlay-card qr-expanded-card"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="tips-overlay-card__head">
                    <div>
                      <span className="tips-overlay-card__eyebrow">ESCANEA CON TU CÁMARA</span>
                      <h2>Llévate este tip a tu celular</h2>
                    </div>
                    <button
                      type="button"
                      className="tips-overlay-card__close"
                      onClick={() => setQrExpanded(false)}
                      aria-label="Cerrar QR"
                    >
                      <CloseIcon />
                    </button>
                  </div>

                  <div className="qr-expanded-body">
                    <div className="qr-expanded-frame">
                      <QrSvg value={qrUrl} className="qr-expanded-svg" />
                    </div>
                    <div className="qr-expanded-info">
                      <img
                        src={activeRecipe?.product?.image || "/images/products/pinol-cocina.webp"}
                        alt={activeRecipe?.product?.name || "Pinol"}
                      />
                      <div>
                        <span className="case-card__num">Tip {activeRecipe?.useNumber || "#001"}</span>
                        <h3>{activeRecipe?.title || "Salsa o comida en la mesa"}</h3>
                        <p>{activeRecipe?.product?.name || "Pinol Cocina"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* COLUMNA DERECHA: ASISTENTE CONVERSACIONAL LIMPIO (SIN TARJETA REDUNDANTE) */}
        <aside
          ref={assistantSectionRef}
          className="stand-assistant-col"
          aria-label="Asistente AlEn Genius"
        >
          <ChatInterface
            chat={standChat}
            variant="kiosk"
            channelName={`Exhibidor · ${activeSpaceName}`}
          />
        </aside>
      </div>

      {/* BOTÓN FLOTANTE SOLO EN TABLET VERTICAL Y MÓVIL */}
      <button
        type="button"
        className="mobile-jump-assistant-btn"
        onClick={scrollToAssistant}
      >
        <ChatBubbleIcon />
        <span>Preguntar a AlEn Genius</span>
      </button>
    </div>
  )
}
