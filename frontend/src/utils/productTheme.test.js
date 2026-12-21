import { test } from "node:test"
import assert from "node:assert/strict"
import { PINOL_PRODUCTS } from "../data/pinolCatalog.js"
import { PRODUCT_THEMES } from "../data/productThemes.js"
import { contrastRatio, themeFromMessages, themeVars } from "./productTheme.js"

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
