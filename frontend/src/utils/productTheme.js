import { PRODUCT_THEMES } from "../data/productThemes.js"

// Producto del que se está hablando: el de la última respuesta del bot.
// Una alerta de seguridad, una respuesta sin producto, la invitación a dar más detalle
// («hola»), un tema delicado o lo que sigue a una crisis (`subdued`) y el saludo inicial
// devuelven null, y la página vuelve a su verde de siempre:
// una alerta no se festeja con colores.
// La misma regla decide si una respuesta pinta la página y si su ficha brilla
export const isThemedReply = (msg) =>
  msg?.role === "bot" &&
  !msg.safetyAlert &&
  !msg.isFallback &&
  !msg.subdued &&
  Boolean(msg.recommendedProduct && PRODUCT_THEMES[msg.recommendedProduct.id])

export const activeProductFromMessages = (messages = []) => {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i]
    if (msg.role !== "bot") continue
    return isThemedReply(msg) ? msg.recommendedProduct : null
  }
  return null
}

export const themeFromMessages = (messages = []) => {
  const product = activeProductFromMessages(messages)
  return product ? { id: product.id, ...PRODUCT_THEMES[product.id] } : null
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// Mezcla dos colores #RRGGBB: t = 0 da `a`, t = 1 da `b`
export const mixHex = (a, b, t) => {
  const cb = channels(b)
  return `#${channels(a)
    .map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`
}

// Velo del fondo: apenas un 12 % del color del producto sobre blanco, para que el texto
// oscuro de la página se siga leyendo (revisado en productTheme.test.js)
export const themeWash = (theme) => mixHex(theme.glow, "#FFFFFF", 0.88)

// Variables CSS del tema; sin tema, los estilos usan sus valores de siempre
export const themeVars = (theme) =>
  theme
    ? {
        "--theme-bg": theme.bg,
        "--theme-bg-deep": theme.bgDeep,
        "--theme-on-bg": theme.onBg,
        "--theme-accent": theme.accent,
        "--theme-on-accent": theme.onAccent,
        "--theme-glow": theme.glow,
        "--theme-wash": themeWash(theme),
      }
    : {}

// Colores de las partículas del fondo; null deja los verdes de siempre
export const particleColors = (theme) =>
  theme
    ? [
        theme.glow,
        mixHex(theme.glow, "#FFFFFF", 0.35),
        mixHex(theme.glow, "#FFFFFF", 0.7),
        mixHex(theme.glow, "#000000", 0.2),
      ]
    : null

const luminance = (hex) => {
  const [r, g, b] = channels(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Contraste WCAG entre dos colores #RRGGBB
export const contrastRatio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
