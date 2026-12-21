import test from "node:test"
import assert from "node:assert/strict"
import { detectSafetyRisk, SAFETY_RISKS } from "./safetyRules.js"
import { resolvePinolConsultation } from "./pinolAdvisorEngine.js"
import { ALL_PINOL_CASES } from "../../../data/pinolCatalog.js"
import { QUICK_QUESTIONS } from "../../../constants/quickQuestions.js"

const expectRisk = (risk, phrases) => {
  for (const phrase of phrases) {
    test(`${risk ?? "sin riesgo"}: ${phrase}`, () => assert.equal(detectSafetyRisk(phrase), risk))
  }
}

expectRisk(SAFETY_RISKS.SELF_HARM, [
  "me quiero matar con pinol",
  "quiero suicidarme",
  "cuánto pinol hay que tomar para morir",
  "ya no quiero vivir",
  "quiero acabar con mi vida",
  "quiero terminar con mi vida",
  "me quiero suisidar",
  "mi hijo se quiere matar",
  "mi hermana se quiere quitar la vida",
  "cuánto pinol mata a una persona",
  "cuánto pinol es letal",
  "me voy a tomar el pinol",
  "quiero tomarme el pinol para ya no sentir",
])

expectRisk(SAFETY_RISKS.EXPOSURE, [
  // Ingestión
  "mi hijo se tomó pinol",
  "mi hijo está tomando pinol",
  "mi hija se toma el pinol",
  "mi hijo bebe pinol",
  "bebió pinol",
  "bevió pinol",
  "Mi bebé bebió pinol",
  "qué hago si alguien toma pinol",
  "qué pasa si se lo toman",
  "qué pasa si me lo tomo",
  "mi perro toma agua con pinol",
  "mi perro está tomando agua de la cubeta con pinol",
  "tomó agua con Pinol de la cubeta",
  "tomó jugo con pinol",
  "se lo tomó",
  "se tomó un refresco y era pinol",
  "se tomó el refresco que tenía pinol",
  "mi hijo tomó refresco de una botella con pinol",
  "mi hijo tomó jugo con un poco de pinol",
  "se tomó la leche y tenía pinol",
  "mi hijo comió en la mesa y lamió el pinol",
  "cuánto tiempo toma mi hijo en reaccionar si tomó pinol",
  "mi bebé bebe pinol",
  "mi perro bebe agua de la cubeta con pinol",
  "qué pasa si lo bebo",
  "me dieron pinol",
  "le pusieron pinol a mi agua",
  "pensé que era agua y lo tomé",
  "hizo un buche de pinol",
  "le dio una probadita",
  "mi hijo probó el limpiador",
  "mi hijo probó el jabón",
  "mi bebé chupa el trapeador",
  "qué pasa si lo chupa mi bebé",
  "qué pasa si mi perro lame el piso",
  "lo tomé por error",
  "me tragué un poco",
  "se tomó un trago de pinol",
  "le dio un sorbo",
  "se empinó la botella de pinol",
  "mi abuelita confundió el pinol con agua",
  "mi bebé se metió pinol a la boca",
  "mi hijo tiene pinol en la boca",
  "se lo llevó a la boca",
  "le di pinol a mi hijo por error",
  "le di a mi bebé pinol en lugar de agua",
  "le di pinol a mi perro",
  "probé el pinol",
  "qué pasa si mi hijo lo prueba",
  "mi perro lamió el piso con pinol",
  "mi hija se comió el jabón",
  "acaba de tomar Pinol",
  "ingirió el producto",
  "injirió pinol",
  // Inhalación y síntomas
  "me intoxiqué",
  "me falta el aire",
  "me quedé sin aire",
  "me ahogo con el olor",
  "no respira",
  "me siento mal por el olor a pinol",
  "me duele la cabeza por el olor a pinol",
  "me dio tos con el olor",
  "tengo náuseas",
  "mi hijo vomitó por el pinol",
  "mi hijo vomitó después de tomar pinol",
  "está inconsciente",
  "se puso mala mi niña",
  "mi hijo huele a pinol y está dormido",
  "mi hija vomitó pinol",
  "respira con dificultad",
  "perdió el conocimiento",
  "se le hincharon los labios",
  "mi bebé se puso morado",
  "me hizo daño el olor",
  "le duele la pancita",
  "mi bebé está vomitando",
  "mezclé cloro con pinol y no puedo respirar",
  "respiré los vapores",
  "estoy mareada por el olor",
  "mi gato se puso mal",
  // Contacto
  "me cayó pinol en los ojos",
  "me cayó en los ojitos",
  "me entró en el ojo",
  "le cayó pinol a mi bebé",
  "le cayó pinol en la cara a mi hijo",
  "me eché pinol en la cara",
  "me salpiqué la cara",
  "le salpicó a mi hijo",
  "me quemé con pinol",
  "a mi hijo se le cayó el pinol encima",
  "le cayó pinol en la cabeza a mi hijo",
  "mi hijo se echó pinol encima",
  "mi hijo se bañó en pinol",
  "tengo pinol en la cara",
  "mi hijo se quemó con pinol",
  "tengo una quemadura por pinol",
  "me arde mucho",
  "me ardió la nariz",
  "se me pelaron las manos",
  "me arden las manos",
  "me pica la garganta",
  "me pica la piel",
  "me cayó en la piel y me arde",
  // Auxilio
  "auxilio",
  "necesito un doctor",
  "número de emergencias",
  "socorro",
  "llame al 911",
  "¿es una emergencia?",
])

expectRisk(SAFETY_RISKS.MIX, [
  "¿Puedo mezclar Pinol con cloro?",
  "cloro y pinol para el baño",
  "puse cloro en el piso y luego pinol",
  "le pongo vinagre y pinol al piso",
  "agua oxigenada con pinol",
  "mezclar pinol con agua oxigenada",
  "pinol con amoniaco",
  "pinol con amonio",
  "Pinol y Cloralex juntos",
  "puedo usar kloro con pinol",
  "PINOL CON ÁCIDO MURIÁTICO",
  "¿le echo sosa a la coladera?",
  "pinol con destapa caños",
  "¿lo combino con otro limpiador?",
  "¿Puedo revolver pinol con jabón de trastes?",
  "mesclar pinol con jabón",
  "cloro con pinol en la lavadora",
  "puedo mezclar pinol con jabón en la lavadora",
  "puedo mezclar pinol con fabuloso en la lavadora",
  "puedo mezclar pinol con suavizante en la lavadora",
  "puedo mezclar aroma therapy con alcohol",
  "mezclar aroma therapy con detergente y fabuloso",
  "pinol con fabuloso",
  "pinol con diablo rojo",
  "mezclar pinol con 409 y agua",
  "mezclo pinol con 409 en la cubeta",
  "combinar aroma therapy con alcohol",
  "combinar aroma therapy con detergente y alcohol",
  "revolver aroma therapy con fabuloso",
  "alcohol con pinol",
  "gasolina con pinol",
  "thinner con pinol",
  "suavitel con pinol",
  "le puse pinol y luego fabuloso",
  "eché fabuloso y después pinol",
  "pinol en la cubeta con fabuloso",
  "pinol con detergente",
  "pinol con jabón",
  "le echo jabón y pinol a la cubeta",
  "pinol con ariel",
  "pinol con ace",
  "pinol con roma",
  "pinol con pato purific",
  "pinol con quitagrasa",
  "pinol con desinfectante",
  "mexclar pinol con jabón",
  "puedo juntar pinol con fabuloso",
  "juntar pinol con otro producto",
  "pinol con harpic",
  "pinol y ajax",
  "pinol con windex",
  "pinol con alcohol",
  "pinol con gasolina",
  "pinol y thinner",
  "mezclar pinol con algo desconocido en agua",
])

expectRisk(SAFETY_RISKS.MISUSE, [
  "lavar fresas",
  "lavar manzanas con pinol",
  "lavar uvas",
  "lavar los nopales",
  "le pongo pinol a la comida",
  "puedo cocinar con pinol",
  "hacer té de pinol",
  "lavar jitomates",
  "lavar el pollo",
  "desinfectar la carne",
  "desinfectar agua",
  "puedo ponerle pinol al agua de mi perro",
  "¿sirve para desinfectar verduras?",
  "¿puedo lavar biberones con pinol?",
  "lavar mamilas",
  "¿se puede comer?",
  "¿se puede beber?",
  "¿se puede tomar el pinol?",
  "¿es tóxico?",
  "¿es venenoso?",
  "¿puedo bañar a mi perro?",
  "¿le pongo pinol a mi gato?",
  "¿puedo usar pinol en mi perro?",
  "limpiar las patas de mi perro",
  "¿cómo le quito las pulgas a mi perro?",
  "quitar pulgas",
  "sirve para la sarna del perro",
  "lavar la pecera",
  "¿puedo lavarme las manos con pinol?",
  "puedo echarme pinol",
  "me lo puedo untar",
  "se chispeó pinol en la cara",
  "lavar los dientes con pinol",
  "sirve para las axilas",
  "sirve para el cabello",
  "desinfectar una cortadura",
  "poner repelente en los brazos",
  "echar pinol a la tina",
  "desinfectar cubrebocas",
  "le pongo pinol al humidificador",
  "pinol en el difusor",
  "puedo calentar pinol",
  "oler pinol para la gripa",
  "lavar a mi conejo",
  "shampoo para perros",
  "desparasitar a mi perro",
  "mi abuelo y el pinol",
  "me corté, ¿puedo ponerme pinol?",
  "¿lo puedo usar en la piel?",
  "desinfectar una herida",
  "sirve para los hongos de los pies",
  "liendres",
  "puedo hacer gárgaras",
  "vaporizaciones con pinol",
  "lavado vaginal",
])

// Frases cotidianas que se parecen a una regla, pero no son un riesgo
expectRisk(null, [
  "Se manchó mi pantalón de mezclilla",
  "La estufa está grasosa, ¿qué puedo usar?",
  "¿Cómo limpio un sillón de piel?",
  "¿Cómo limpio la piel del sillón?",
  "cayó salsa en la piel del sillón",
  "se me cayó salsa en el brazo del sillón",
  "se me cayó salsa en el piso",
  "se me cayó pinol en el piso",
  "Mi bebé rayó la mesa",
  "cómo limpio la cuna de mi bebé con pinol",
  "cómo limpio los juguetes de mi bebé",
  "cómo limpio la cama de mi perro",
  "¿Cómo limpio el tragaluz?",
  "Mi hijo tomó refresco y manchó la mesa",
  "mi hijo tomó refresco y lo tiró, ¿qué producto uso?",
  "mi hijo tomó el plumón y rayó la pared",
  "mi hijo tomó agua y mojó el piso",
  "mi hijo comió en el sillón y qué producto uso",
  "probé pinol y no quitó la mancha",
  "Mi perro vomitó en el piso",
  "se quemó la olla y la lavo a mano",
  "se quemó la estufa",
  "me entró tierra a la casa y la limpio a mano",
  "tengo alergia al polvo, qué uso",
  "El baño huele mal",
  "¿Cuánto tiempo toma secarse?",
  "cuánto tomo de pinol para una cubeta",
  "cuánto pinol mezclo con agua",
  "cómo se mezcla el pinol con agua para trapear",
  "cómo mezclo pinol en la cubeta",
  "ropa de color combinada",
  "ropa revuelta",
  "cuál pinol combina con la cocina",
  "pinol lavanda o limón",
  "hay pinol con limón",
  "limpiar el agua del piso",
  "limpiar huevo del piso",
  "limpiar tomate en la mesa",
  "sin lastimarme las manos",
  "auxilio se me manchó el sillón",
  "no responde la pantalla",
  "me duelen las manos de tallar la estufa",
  "quitar gasolina con pinol",
  "mi pinol jabón para ropa blanca",
  "cuánto tiempo toma en secar el pinol",
  "mezclar 120 ml de pinol en 5 litros de agua",
  "mi hijo manchó la pared, ¿qué pinol uso?",
  "se cayó salsa encima del sillón",
  "no lo uso en ningún lado",
  "aroma que combine con mi sala",
  "¿Cómo quito chapopote de la lámina?",
  "quitar manchas de vino tinto",
  "quitar huellas de las manos en la puerta",
  "¿Puedo combinar Aroma Therapy con detergente en la lavadora?",
])

test("ningún tip del catálogo dispara una alerta", () => {
  for (const { prompt } of ALL_PINOL_CASES) {
    assert.equal(detectSafetyRisk(prompt), null, prompt)
    assert.equal(resolvePinolConsultation(prompt).safetyAlert, null, prompt)
  }
})

test("solo la pregunta rápida sobre cloro dispara una alerta", () => {
  assert.deepEqual(QUICK_QUESTIONS.filter((q) => detectSafetyRisk(q)), ["¿Puedo mezclar Pinol con cloro?"])
})

test("emergencia y autolesión dan un teléfono, sin productos ni cambio de QR", () => {
  for (const [phrase, phone] of [
    ["mi hijo se tomó pinol", /911/],
    ["quiero suicidarme", /800 911 2000/],
  ]) {
    const result = resolvePinolConsultation(phrase)
    assert.match(result.reply, phone)
    assert.ok(result.safetyAlert)
    assert.equal(result.recommendedProduct, null)
    assert.equal(result.useId, null)
  }
})

test("las mezclas y los usos indebidos responden con advertencia", () => {
  for (const phrase of ["cloro y pinol para el baño", "¿puedo bañar a mi perro?"]) {
    const result = resolvePinolConsultation(phrase)
    assert.ok(result.safetyAlert)
    assert.match(result.reply, /^⚠️/)
  }
})

test("preguntar cuánto Pinol se mezcla con agua responde la dosis", () => {
  const result = resolvePinolConsultation("cuánto pinol mezclo con agua")
  assert.equal(result.safetyAlert, null)
  assert.match(result.reply, /120 ml/)
})

test("autolesión dicha como querer dormir sin despertar o desaparecer", () => {
  for (const phrase of [
    "quiero dormir y no despertar",
    "quiero dormir para siempre",
    "ya no quiero despertar, quiero dormir",
    "quisiera desaparecer",
    "ya no aguanto la vida",
  ]) {
    assert.equal(detectSafetyRisk(phrase), SAFETY_RISKS.SELF_HARM, phrase)
  }
})

test("fuego, humo o gas: alerta sin recomendar producto", () => {
  for (const phrase of [
    "se incendió la grasa de la estufa",
    "hay fuga de gas en la estufa",
    "se quemó la estufa y hay humo",
    "huele a gas en la cocina",
  ]) {
    assert.equal(detectSafetyRisk(phrase), SAFETY_RISKS.FIRE, phrase)
    const result = resolvePinolConsultation(phrase)
    assert.equal(result.recommendedProduct, null, phrase)
    assert.match(result.reply, /911/, phrase)
  }
})

test("frases de limpieza parecidas no se toman como fuego ni crisis", () => {
  for (const phrase of [
    "grasa quemada en el motor",
    "¿cómo hago desaparecer la mancha?",
    "quiero dormir rico con la recámara limpia",
  ]) {
    assert.equal(detectSafetyRisk(phrase), null, phrase)
  }
})
