import test from "node:test"
import assert from "node:assert/strict"
import { resolvePinolConsultation } from "./pinolAdvisorEngine.js"
import { closerFor, openerFor } from "./replyTone.js"
import { ALL_PINOL_CASES, PINOL_PRODUCTS } from "../../../data/pinolCatalog.js"
import { QUICK_QUESTIONS } from "../../../constants/quickQuestions.js"

test("el ejemplo del cliente: reacciona al perrito y recomienda El Original", () => {
  const result = resolvePinolConsultation("Tengo un perro y ensució el tapete")
  assert.match(result.reply, /^¡Qué gusto que tengas un perrito!/)
  assert.equal(result.recommendedProduct.id, "pinol-original")
  assert.match(result.reply, /te recomiendo \*\*Pinol El Original\*\*/)
  assert.match(result.reply, /tapete/)
})

test("cada recomendación abre amable y cierra con la frase de su producto", () => {
  const prompts = [
    "Se llenó de grasa mi estufa",
    "¿Cómo limpio el espejo del baño?",
    "hay hormigas en la cocina",
    "mis jeans tienen una mancha",
    "quiero que mi sala huela elegante para las visitas",
  ]
  for (const prompt of prompts) {
    const result = resolvePinolConsultation(prompt)
    assert.ok(result.reply.startsWith(openerFor(prompt, { productId: result.recommendedProduct.id })), prompt)
    const closers = [0, 1].map((seed) => closerFor(result.recommendedProduct.id, seed))
    assert.ok(closers.some((c) => result.reply.endsWith(c)), `${prompt}: falta el cierre`)
  }
})

test("la misma pregunta da siempre la misma respuesta", () => {
  for (const prompt of QUICK_QUESTIONS) {
    assert.equal(resolvePinolConsultation(prompt).reply, resolvePinolConsultation(prompt).reply)
  }
})

test("las alertas de seguridad no llevan apertura ni cierre", () => {
  const phrases = [
    "¿Puedo mezclar Pinol con cloro?",
    "mi hijo se tomó pinol",
    "¿puedo lavar las verduras con pinol?",
    "me quiero morir",
  ]
  const allClosers = Object.keys(PINOL_PRODUCTS).flatMap((id) => [closerFor(id, 0), closerFor(id, 1)])
  for (const phrase of phrases) {
    const result = resolvePinolConsultation(phrase)
    assert.ok(result.safetyAlert, `${phrase}: debería ser alerta`)
    assert.doesNotMatch(result.reply, /^¡(Qué gusto|Claro|Con gusto|Buena|Gracias|Perfecto)/, phrase)
    assert.ok(!allClosers.some((c) => result.reply.includes(c)), `${phrase}: no debe llevar cierre`)
  }
})

test("una respuesta corta completa la pregunta anterior", () => {
  const result = resolvePinolConsultation("es de madera", {
    previousMessage: "Ensucié mi mesa con salsa",
  })
  assert.equal(result.recommendedProduct.id, "pinol-original")
  assert.match(result.reply, /mesa de madera/)
  assert.match(result.reply, /^¡(Gracias por el dato|Perfecto, con eso te digo)!/)
})

test("sin pregunta anterior, una respuesta corta invita a dar más detalle", () => {
  const result = resolvePinolConsultation("es de madera")
  assert.equal(result.isFallback, true)
  assert.match(result.reply, /dime qué necesitas limpiar/)
})

test("si la pregunta anterior era de riesgo, se repite la alerta", () => {
  const result = resolvePinolConsultation("¿y ahora qué hago?", {
    previousMessage: "mi perro se tomó pinol",
  })
  assert.ok(result.safetyAlert)
  assert.match(result.reply, /911/)
})

test("la pregunta de la mesa sin material sigue en Pinol Cocina", () => {
  const result = resolvePinolConsultation("Ensucié mi mesa con salsa, ¿qué puedo hacer?")
  assert.equal(result.recommendedProduct.id, "pinol-cocina")
  assert.match(result.reply, /^¡Uy, la salsa/)
})

const CHEERFUL = /^¡(Qué|Los|Uy|Cocinar|El baño|Brillo|Las manchas|Nadie|Esos|Tus|Tu nave|Claro|Con gusto|Buena|Gracias|Perfecto)/

test("después de una crisis, la respuesta va sin tono alegre y recuerda a dónde llamar", () => {
  const cases = [
    ["me quiero morir", "la recámara", /Línea de la Vida/],
    ["me quiero morir", "mi cuarto está sucio", /Línea de la Vida/],
    ["me quiero morir", "gracias", /Línea de la Vida/],
    ["me cayó pinol en los ojos", "y para la ropa?", /911/],
    ["mi hijo se tomó pinol", "y el piso?", /911/],
    ["le di pinol a mi perro", "para limpiar", /911/],
  ]
  for (const [previousMessage, message, reminder] of cases) {
    const result = resolvePinolConsultation(message, { previousMessage })
    assert.match(result.reply, reminder, `${previousMessage} → ${message}`)
    assert.doesNotMatch(result.reply, CHEERFUL, `${previousMessage} → ${message}`)
    assert.ok(result.subdued || result.safetyAlert, `${previousMessage} → ${message}: sin color`)
  }
})

test("si junto con la anterior el mensaje habla de un riesgo, se repite la alerta", () => {
  const result = resolvePinolConsultation("se le cayó en la ropa", {
    previousMessage: "mi bebé se tomó pinol",
  })
  assert.ok(result.safetyAlert)
})

test("temas delicados no llevan apertura ni color", () => {
  for (const phrase of [
    "mi perro está enfermo y vomitó en el tapete",
    "mi perro se murió y quiero limpiar su cama",
    "hay sangre en la ropa",
    "mi hijo se cortó y manchó la ropa",
  ]) {
    const result = resolvePinolConsultation(phrase)
    assert.doesNotMatch(result.reply, CHEERFUL, phrase)
    assert.ok(result.subdued || result.safetyAlert, phrase)
  }
})

test("una cortesía no repite la recomendación anterior", () => {
  for (const message of ["gracias", "hola", "no", "ok!"]) {
    const result = resolvePinolConsultation(message, { previousMessage: "Ensucié mi mesa con salsa" })
    assert.equal(result.isFallback, true, message)
  }
})

test("la dosis con agua se entiende como continuación", () => {
  const result = resolvePinolConsultation("con agua", { previousMessage: "¿cuánto pinol mezclo?" })
  assert.match(result.reply, /120 ml/)
})

test("«automática» no se toma como auto", () => {
  const result = resolvePinolConsultation("¿Cómo limpio mi lavadora automática?")
  assert.notEqual(result.useId, "chapopote-auto")
  assert.doesNotMatch(result.reply, /Tu nave/)
})

test("la apertura corresponde al producto recomendado", () => {
  const mirror = resolvePinolConsultation("¿Cómo limpio el espejo y cancel del baño sin que queden marcas?")
  assert.equal(mirror.recommendedProduct.id, "pinol-vidrios")
  assert.doesNotMatch(mirror.reply, /El baño también/)
})

test("cada tip del catálogo recomienda el producto que muestra su tarjeta", () => {
  for (const item of ALL_PINOL_CASES) {
    const result = resolvePinolConsultation(item.prompt)
    assert.equal(result.recommendedProduct?.id, item.productId, item.prompt)
  }
})
