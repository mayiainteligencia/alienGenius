import { ALL_PINOL_CASES, PINOL_PRODUCTS } from "../../../data/pinolCatalog"
import ChatInterface from "../../chat/components/ChatInterface"
import { useChat } from "../../chat/hooks/useChat"
import { themeFromMessages, themeVars } from "../../../utils/productTheme"
import "./StandKioskExperience.css"

export default function MobileTipView({ activeRecipe, onExitMobileMode, onConsultation }) {
  const recipeCase =
    ALL_PINOL_CASES.find((c) => c.id === activeRecipe?.useId) || ALL_PINOL_CASES[0]
  const product = activeRecipe?.product || PINOL_PRODUCTS[recipeCase.productId]

  const mobileChat = useChat({
    defaultChannel: "Móvil QR",
    onConsultation,
    greeting: `¡Ya tienes este tip en tu celular! 📱 Guardé **${
      activeRecipe?.useNumber || recipeCase.useNumber
    } · ${activeRecipe?.title || recipeCase.title}** con **${
      product.name
    }**. ¿Quieres preguntarme otro uso de Pinol?`,
  })

  const theme = themeFromMessages(mobileChat.messages)

  return (
    <div
      className="mobile-tip-page"
      data-themed={theme ? "true" : undefined}
      style={themeVars(theme)}
    >
      <div className="theme-backdrop" aria-hidden="true" />
      <header className="mobile-tip-header">
        <img src="/images/logo-pinol.svg" alt="Pinol" className="mobile-tip-header__logo" />
        {/* Solo en pantallas grandes: en un teléfono no hay vista de exhibidor */}
        {onExitMobileMode && (
          <button
            type="button"
            className="mobile-tip-header__back"
            onClick={onExitMobileMode}
          >
            Ver vista exhibidor
          </button>
        )}
      </header>

      <section className="mobile-saved-card">
        <div className="mobile-saved-card__media">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="mobile-saved-card__body">
          <span className="mobile-saved-card__badge">
            TIP {activeRecipe?.useNumber || recipeCase.useNumber} · {product.name}
          </span>
          <h1>{activeRecipe?.title || recipeCase.title}</h1>
          <p>{activeRecipe?.quickTip || recipeCase.quickTip}</p>
        </div>
      </section>

      <ChatInterface
        chat={mobileChat}
        variant="mobile"
        channelName="Móvil QR"
        quickPrompts={[
          "Ensucié mi mesa con salsa, ¿qué puedo hacer?",
          "¿Cómo dejo blancos mis tenis con Pinol?",
          "¿Cómo ahuyento hormigas en casa?",
        ]}
      />
    </div>
  )
}
