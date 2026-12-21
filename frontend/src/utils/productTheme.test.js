import { test } from "node:test"
import assert from "node:assert/strict"
import { PINOL_PRODUCTS } from "../data/pinolCatalog.js"
import { PRODUCT_THEMES } from "../data/productThemes.js"
import { contrastRatio, isThemedReply, mixHex, particleColors, themeFromMessages, themeVars, themeWash } from "./productTheme.js"

const bot = (extra = {}) => ({ role: "bot", text: "…", ...extra })
const user = { role: "user", text: "…" }

test("cada producto del catálogo tiene tema", () => {
  for (const id of Object.keys(PINOL_PRODUCTS)) {
    assert.ok(PRODUCT_THEMES[id], `falta el tema de ${id}`)
  }
})

test("el texto y los botones de cada tema se leen (contraste ≥ 4.5)", () => {
  for (const [id, t] of Object.entries(PRODUCT_THEMES)) {
    assert.ok(contrastRatio(t.onBg, t.bg) >= 4.5, `${id}: onBg sobre bg`)
    assert.ok(contrastRatio(t.onBg, t.bgDeep) >= 4.5, `${id}: onBg sobre bgDeep`)
    assert.ok(contrastRatio(t.onAccent, t.accent) >= 4.5, `${id}: onAccent sobre accent`)
  }
})

test("sin mensajes o solo con el saludo, el tema es neutro", () => {
  assert.equal(themeFromMessages([]), null)
  assert.equal(themeFromMessages([bot()]), null)
})

test("toma el producto de la última respuesta del bot", () => {
  const messages = [
    bot(),
    user,
    bot({ recommendedProduct: PINOL_PRODUCTS["pinol-cocina"] }),
    user,
    bot({ recommendedProduct: PINOL_PRODUCTS["pinol-vidrios"] }),
  ]
  assert.equal(themeFromMessages(messages).id, "pinol-vidrios")
})

test("mientras el usuario escribe, sigue el tema de la respuesta anterior", () => {
  const messages = [bot({ recommendedProduct: PINOL_PRODUCTS["pinol-cocina"] }), user]
  assert.equal(themeFromMessages(messages).id, "pinol-cocina")
})

test("una alerta de seguridad vuelve al tema neutro aunque traiga producto", () => {
  const messages = [
    bot({ recommendedProduct: PINOL_PRODUCTS["pinol-cocina"] }),
    user,
    bot({ recommendedProduct: PINOL_PRODUCTS["pinol-original"], safetyAlert: "No mezclar" }),
  ]
  assert.equal(themeFromMessages(messages), null)
})

test("la invitación a dar más detalle no pinta la página", () => {
  const messages = [bot({ recommendedProduct: PINOL_PRODUCTS["pinol-original"], isFallback: true })]
  assert.equal(themeFromMessages(messages), null)
})

test("themeVars no define variables sin tema", () => {
  assert.deepEqual(themeVars(null), {})
  assert.equal(themeVars(themeFromMessages([bot({ recommendedProduct: PINOL_PRODUCTS["pinol-original"] })]))["--theme-bg"], "#1B5E20")
})

test("cada tema tiene color de resplandor", () => {
  for (const [id, t] of Object.entries(PRODUCT_THEMES)) {
    assert.match(t.glow ?? "", /^#[0-9A-F]{6}$/i, `${id}: glow`)
  }
})

test("el texto de la página se lee sobre el velo de cada tema (contraste ≥ 4.5)", () => {
  // --text-main de styles/index.css y el subtítulo con tema de ChatInterface.css
  // (--text-muted, #5A7D6C, apenas llega a 4.58 sobre blanco y no aguanta ningún tinte)
  for (const [id, t] of Object.entries(PRODUCT_THEMES)) {
    const wash = themeWash(t)
    assert.ok(contrastRatio("#13281E", wash) >= 4.5, `${id}: texto principal sobre ${wash}`)
    assert.ok(contrastRatio("#4E6F5F", wash) >= 4.5, `${id}: subtítulo sobre ${wash}`)
  }
})

test("mixHex mezcla en los extremos y a la mitad", () => {
  assert.equal(mixHex("#2ECC71", "#FFFFFF", 0), "#2ECC71")
  assert.equal(mixHex("#2ECC71", "#FFFFFF", 1), "#FFFFFF")
  assert.equal(mixHex("#000000", "#FFFFFF", 0.5), "#808080")
})

test("sin tema las partículas quedan verdes; con tema toman su color", () => {
  assert.equal(particleColors(null), null)
  const theme = themeFromMessages([bot({ recommendedProduct: PINOL_PRODUCTS["pinol-vidrios"] })])
  assert.equal(particleColors(theme)[0], PRODUCT_THEMES["pinol-vidrios"].glow)
  assert.equal(themeVars(theme)["--theme-wash"], themeWash(theme))
})

test("la ficha brilla solo si su respuesta pinta la página", () => {
  const product = PINOL_PRODUCTS["pinol-cocina"]
  assert.equal(isThemedReply(bot({ recommendedProduct: product })), true)
  assert.equal(isThemedReply(bot({ recommendedProduct: product, safetyAlert: "No mezclar" })), false)
  assert.equal(isThemedReply(bot({ recommendedProduct: product, isFallback: true })), false)
  assert.equal(isThemedReply(bot({ recommendedProduct: product, subdued: true })), false)
  assert.equal(isThemedReply(bot()), false)
})
