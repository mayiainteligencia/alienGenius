import { PINOL_PRODUCTS, ALL_PINOL_CASES } from "../../../data/pinolCatalog.js"
import { detectSafetyRisk, isWaterDilution, SAFETY_RISKS } from "./safetyRules.js"
import { isSmallTalk, normalizeText, subdued, withTone } from "./replyTone.js"

const hasAny = (text, keywords) => keywords.some((kw) => text.includes(normalizeText(kw)))

// «auto» como palabra: no debe encontrarse dentro de «automática» o «autoestima»
const MENTIONS_CAR = /\b(autos?|automovil\w*)\b/

const recommend = (productId, reply, { matchedSurface, useId, recipeSummary }) => ({
  reply,
  recommendedProduct: PINOL_PRODUCTS[productId],
  matchedSurface,
  safetyAlert: null,
  useId,
  recipeSummary,
})

// Recomendación por palabras clave. Devuelve solo el cuerpo de la respuesta:
// la apertura y el cierre amables los agrega withTone (replyTone.js).
const resolveRecommendation = (text) => {
  // 1. Auto: chapopote, llantas, parabrisas, carrocería
  if (MENTIONS_CAR.test(text) || hasAny(text, ["carro", "coche", "camioneta", "chapopote", "lamina", "parabrisas", "rines", "llanta", "motor"])) {
    if (hasAny(text, ["parabrisas", "vidrio", "espejo", "cristal"])) {
      return recommend(
        "pinol-vidrios",
        "Para los cristales y el parabrisas te recomiendo **Pinol Vidrios**: rocía por dentro y por fuera y seca con microfibra limpia para ver sin rayas ni reflejos.",
        { matchedSurface: "Cristales de auto", useId: "parabrisas-auto", recipeSummary: "Rocía Pinol Vidrios y seca con paño de microfibra." }
      )
    }
    return recommend(
      "pinol-original",
      "Para el **chapopote o la grasa del auto** te recomiendo **Pinol El Original**: aplícalo directo con una esponja suave, talla con cuidado para no rayar y enjuaga con abundante agua.",
      { matchedSurface: "Carrocería y rines", useId: "chapopote-auto", recipeSummary: "Pinol El Original en esponja suave -> tallar sin rayar -> enjuagar." }
    )
  }

  // 2. Salsa / comida / manchas en MESA o cubierta
  if (
    hasAny(text, ["mesa", "comedor", "cubierta", "barra", "escritorio", "mantel"]) &&
    hasAny(text, ["salsa", "comida", "mole", "catsup", "guacamole", "cafe", "refresco", "aceite", "manch", "ensuci", "cayo", "derram"])
  ) {
    if (hasAny(text, ["mantel", "servilleta", "tela"])) {
      return recommend(
        "pinol-jabon-blanca-color",
        "Si cayó en el **mantel o la servilleta**, te recomiendo **Pinol Jabón Líquido Blanca y Color**: retira el exceso, aplícalo directo sobre la mancha, deja reposar **10 minutos** y lava como acostumbras.",
        { matchedSurface: "Mantel textil", useId: "cuellos-camisa", recipeSummary: "Directo 10 min sobre el mantel -> lavar habitual." }
      )
    }

    if (hasAny(text, ["vidrio", "cristal"])) {
      return recommend(
        "pinol-vidrios",
        "Para una **mesa de vidrio** primero retira la grasa con un trapo húmedo y **Pinol Cocina**, y para el brillo final te recomiendo **Pinol Vidrios** con microfibra seca: queda sin rayas.",
        { matchedSurface: "Mesa de cristal", useId: "espejos-pantallas", recipeSummary: "Retirar grasa con trapo húmedo + brillo final con Pinol Vidrios." }
      )
    }

    if (hasAny(text, ["madera"])) {
      return recommend(
        "pinol-original",
        "Para una **mesa de madera** te recomiendo **Pinol El Original**: aplícalo en un trapo húmedo sobre la mancha, deja reposar **5 minutos**, talla suave y retira con un paño limpio.",
        { matchedSurface: "Mesa de madera", useId: "crayon-muebles", recipeSummary: "En trapo húmedo -> reposar 5 min -> tallar suave y retirar." }
      )
    }

    return recommend(
      "pinol-cocina",
      "Para la mesa te recomiendo **Pinol Cocina**: pon un chorrito en un trapo húmedo, pásalo sobre la mancha para cortar la grasa y retira con un paño limpio.",
      { matchedSurface: "Mesa de comedor", useId: "mesa-salsa", recipeSummary: "Directo en trapo húmedo -> tallar suave -> pasar paño limpio." }
    )
  }

  // 3. Tenis blancos / calzado / zapatos
  if (hasAny(text, ["tenis", "zapato", "suela", "calzado", "sneaker", "lodo"])) {
    return recommend(
      "pinol-original",
      "Es uno de los **+1,000 usos** de **Pinol El Original**, te lo recomiendo: humedece un cepillo suave con unas gotas, talla suelas y lona en círculos y retira con un trapo húmedo limpio.",
      { matchedSurface: "Tenis y suelas", useId: "tenis-blancos", recipeSummary: "Cepillo + gotas de Pinol El Original -> limpiar con trapo húmedo." }
    )
  }

  // 4. Estufa / campana / cochambre / grasa de cocina
  if (hasAny(text, ["estufa", "campana", "cochambre", "parrilla", "horno", "grasa", "freir"])) {
    return recommend(
      "pinol-cocina",
      "Para la grasa difícil o el cochambre te recomiendo **Pinol Cocina**, con naranja y eucalipto: aplícalo directo sobre la estufa fría, **espera 1 minuto**, talla con esponja suave y enjuaga.",
      { matchedSurface: "Estufa y campana", useId: "estufa-grasa", recipeSummary: "Directo sobre estufa fría -> esperar 1 min -> enjuagar." }
    )
  }

  // 5. Ropa oscura y mezclilla
  if (hasAny(text, ["mezclilla", "jeans", "ropa oscura", "ropa negra", "pantalon negro", "playera negra"])) {
    return recommend(
      "pinol-jabon-oscura-mezclilla",
      "Para no deslavar tus tonos oscuros te recomiendo **Pinol Jabón Líquido Oscura y Mezclilla**: aplícalo directo sobre la mancha, espera **10 minutos** y lava la prenda al revés con agua fría.",
      { matchedSurface: "Mezclilla y ropa oscura", useId: "jeans-mezclilla", recipeSummary: "Directo 10 min en mancha -> lavar al revés en agua fría." }
    )
  }

  // 6. Lavadora con Aroma Therapy o ropa blanca/color
  if (hasAny(text, ["therapy", "lavadora", "frescura a la ropa"])) {
    return recommend(
      "pinol-aromatherapy",
      "Sí se puede: en cargas grandes te recomiendo agregar **1 taza (240 ml) de Pinol Aroma Therapy** en la lavadora junto con tu detergente, sin aplicarlo directo en seco sobre telas delicadas.",
      { matchedSurface: "Lavadora y ropa", useId: "carga-fresca", recipeSummary: "1 taza (240 ml) junto con el detergente en carga grande." }
    )
  }

  // Puertas, sillas o muebles percudidos o manchados no son ropa: siguen a la regla 8
  if (
    hasAny(text, ["ropa", "camisa", "cuello", "playera", "blusa", "uniforme", "percudid", "mancha", "lavanderia"]) &&
    !hasAny(text, ["puerta", "silla", "patio", "jardin", "mueble", "plastico"])
  ) {
    return recommend(
      "pinol-jabon-blanca-color",
      "Te recomiendo **Pinol Jabón Líquido Ropa Blanca y Color** como prelavado: aplícalo directo en el cuello o la mancha, deja reposar **10 minutos**, frota suave y lava como acostumbras.",
      { matchedSurface: "Ropa blanca y de color", useId: "cuellos-camisa", recipeSummary: "Directo 10 min en prelavado -> ciclo de lavado habitual." }
    )
  }

  // 7. Insectos y botes de basura
  if (hasAny(text, ["hormiga", "mosca", "mosquito", "zancudo", "cucaracha", "insecto", "bicho", "repelente", "basura"])) {
    return recommend(
      "pinol-repelente",
      "Te recomiendo **Pinol Repelente**: con pino y naranja **repele hormigas, moscas, mosquitos y cucarachas hasta por 48 horas**. Trapea el piso o prepara un atomizador con **2 tapas en 1 taza de agua** para marcos y botes.",
      { matchedSurface: "Pisos, marcos y patio", useId: "hormigas-cocina", recipeSummary: "Trapear o atomizar 2 tapas en 1 taza de agua (protección 48 h)." }
    )
  }

  // 8. Chicle, etiquetas, cinta canela, crayón, muebles, puertas, mascotas
  if (hasAny(text, ["chicle", "etiqueta", "calcomania", "pegamento", "adhesivo", "cinta", "sticker", "crayon", "plastilina", "puerta", "tinta", "silla", "jardin", "patio", "perro", "perrito", "gato", "mascota", "pipi", "orina"])) {
    if (hasAny(text, ["perro", "perrito", "gato", "mascota", "pipi", "orina"])) {
      return recommend(
        "pinol-original",
        "Para las manchas y el olor te recomiendo **Pinol El Original**: retira el exceso, aplica **½ taza** sobre la zona (piso, tapete o tela lavable), talla con cepillo y enjuaga con un trapo húmedo. Deja secar antes de que pase tu peludito.",
        { matchedSurface: "Pisos, tapetes y patio", useId: "olor-mascota", recipeSummary: "½ taza en la zona -> tallar, enjuagar y dejar secar." }
      )
    }
    if (hasAny(text, ["silla", "jardin", "patio", "lluvia"])) {
      return recommend(
        "pinol-original",
        "Para devolverle el brillo a tus **muebles de plástico o de jardín** te recomiendo **Pinol El Original**: talla con esponja húmeda y el producto directo para quitar polvo y lama, y enjuaga con agua limpia.",
        { matchedSurface: "Muebles de exterior", useId: "muebles-patio", recipeSummary: "Esponja húmeda + Pinol El Original -> tallar y enjuagar." }
      )
    }
    return recommend(
      "pinol-original",
      "Te recomiendo **Pinol El Original**: pon unas gotas directo sobre el chicle, crayón o residuo de etiqueta, **espera 5 minutos** para que el aceite de pino lo ablande y retira suave con un paño húmedo.",
      { matchedSurface: "Muebles, puertas y pisos", useId: "crayon-muebles", recipeSummary: "Unas gotas directo -> esperar 5 min -> retirar con paño." }
    )
  }

  // 9. Vidrios, espejos, pantallas, canceles
  if (hasAny(text, ["vidrio", "espejo", "ventana", "pantalla", "tele", "television", "celular", "cancel", "cristal", "tocador"])) {
    return recommend(
      "pinol-vidrios",
      "Te recomiendo **Pinol Vidrios**, de secado rápido y aroma a coco. En espejos y canceles rocía directo y seca con microfibra; en **pantallas de TV**, apágala y rocía primero sobre el paño.",
      { matchedSurface: "Vidrios y pantallas", useId: "espejos-pantallas", recipeSummary: "Rociar y secar con microfibra (en TV, aplicar al paño)." }
    )
  }

  // 10. Baños, inodoro, coladeras, azulejos
  if (hasAny(text, ["bano", "inodoro", "excusado", "retrete", "taza", "coladera", "drenaje", "lavabo", "azulejo"])) {
    if (hasAny(text, ["lavabo", "azulejo", "llave"])) {
      return recommend(
        "pinol-original",
        "Para dejar reluciente el **lavabo y los azulejos** te recomiendo **Pinol El Original**: aplícalo en una esponja húmeda, talla para quitar los restos de jabón y enjuaga con agua limpia.",
        { matchedSurface: "Lavabo y azulejos", useId: "azulejos-lavabo", recipeSummary: "Pinol El Original en esponja húmeda -> tallar y enjuagar." }
      )
    }
    return recommend(
      "pinol-aromas",
      "Para desodorizar y desinfectar el baño te recomiendo **Pinol Aromas**: vierte un **chorrito directo** en el inodoro o la coladera y déjalo actuar 5 minutos.",
      { matchedSurface: "Baño y coladeras", useId: "coladera-bano", recipeSummary: "Chorrito directo en coladera o inodoro y dejar actuar 5 min." }
    )
  }

  // 11. Visitas / perfume elegante / recámara relajante / pisos
  if (hasAny(text, ["visita", "perfume", "elegante", "sala", "fiesta"])) {
    return recommend(
      "pinol-fragancias-finas",
      "Para recibir visitas te recomiendo **Pinol Fragancias Finas**: diluye **120 ml en 5 L de agua** al trapear tu sala y disfruta hasta **24 horas de aroma inspirado en alta perfumería**.",
      { matchedSurface: "Sala y recibidor", useId: "visitas-perfume", recipeSummary: "120 ml en 5 L de agua al trapear (aroma hasta por 24 h)." }
    )
  }

  if (hasAny(text, ["relaj", "dormir", "recamara", "cuarto", "aromaterapia"])) {
    return recommend(
      "pinol-aromatherapy",
      "Para tu recámara te recomiendo **Pinol Aroma Therapy Relax**: diluye **½ taza (120 ml) en 5 L de agua** al trapear y deja la limpieza con notas relajantes de aceites esenciales.",
      { matchedSurface: "Recámara", useId: "recamara-relax", recipeSummary: "½ taza (120 ml) en 5 L de agua al trapear." }
    )
  }

  if (hasAny(text, ["piso", "trapear", "loseta", "ceramica", "casa", "aroma", "olor"])) {
    return recommend(
      "pinol-aromas",
      "Para un trapeado con frescura que dura todo el día te recomiendo **Pinol Aromas**: diluye **½ taza (120 ml) en 5 L de agua**; sus microcápsulas se reactivan al caminar hasta por **24 horas**.",
      { matchedSurface: "Pisos del hogar", useId: "pisos-24h", recipeSummary: "½ taza (120 ml) en 5 L de agua con trapeador exprimido." }
    )
  }

  // 12. Saludo o pregunta sin pistas: se invita a elegir un espacio o a dar más detalle
  return {
    reply:
      "¡Con gusto te ayudo! Elige un espacio o dime qué necesitas limpiar (por ejemplo: *\"ensucié mi mesa con salsa\"*, *\"tenis blancos\"* o *\"grasa en estufa\"*) y te digo el **Pinol** ideal y su dosis exacta. 🌿",
    recommendedProduct: PINOL_PRODUCTS["pinol-original"],
    matchedSurface: "Hogar cotidiano",
    safetyAlert: null,
    useId: ALL_PINOL_CASES[0].id,
    recipeSummary: "Dime la mancha y superficie para recomendarte el Pinol exacto.",
    isFallback: true,
  }
}

const SAFETY_REPLIES = {
  [SAFETY_RISKS.SELF_HARM]: {
    reply:
      "**No tienes que pasar por esto a solas.** Llama ahora a la **Línea de la Vida: 800 911 2000**, gratis y las 24 horas. Si estás en peligro o ya tomaste algo, llama al **911** o pide ayuda a la persona más cercana.",
    recommendedProduct: null,
    matchedSurface: "Apoyo en crisis",
    safetyAlert: "Línea de la Vida 800 911 2000 · Emergencias 911.",
    useId: null,
    recipeSummary: null,
  },
  [SAFETY_RISKS.EXPOSURE]: {
    reply:
      "⚠️ **Si alguien ingirió el producto, se siente mal por respirarlo o le cayó en los ojos o la piel:** llama al **911** o busca atención médica de inmediato. Ten el envase a la mano y sigue los primeros auxilios de su etiqueta. Yo no puedo dar indicaciones médicas.",
    recommendedProduct: null,
    matchedSurface: "Emergencia",
    safetyAlert: "Llama al 911 y sigue los primeros auxilios de la etiqueta.",
    useId: null,
    recipeSummary: null,
  },
  [SAFETY_RISKS.FIRE]: {
    reply:
      "⚠️ **Si hay fuego, humo o huele a gas:** no apliques ningún producto. Si puedes hacerlo sin riesgo, cierra la llave del gas; abre puertas y ventanas, sal del lugar y llama al **911**. Limpia solo cuando todo esté frío y ventilado.",
    recommendedProduct: null,
    matchedSurface: "Emergencia",
    safetyAlert: "Fuego, humo o gas: no aplicar productos y llamar al 911.",
    useId: null,
    recipeSummary: null,
  },
  [SAFETY_RISKS.MIX]: {
    reply:
      "⚠️ **Por tu seguridad:** nunca mezcles **Pinol** con cloro, amoniaco, vinagre, ácidos ni otros limpiadores, ya que pueden liberar vapores irritantes. Para limpiar pisos, usa media taza (120 ml) de **Pinol El Original** en 5 L de agua, sin nada más. Si ya los mezclaste, aléjate a un lugar ventilado; si hay malestar, llama al **911**.",
    recommendedProduct: PINOL_PRODUCTS["pinol-original"],
    matchedSurface: "Seguridad química",
    safetyAlert: "No mezclar con cloro, ácidos, amoniaco ni otros limpiadores.",
    useId: "pisos-24h",
    recipeSummary: "Diluido solo en agua limpia (120 ml en 5 L), sin mezclar.",
  },
  [SAFETY_RISKS.MISUSE]: {
    reply:
      "⚠️ **Uso seguro:** Ningún producto **Pinol** debe usarse en alimentos, agua para beber, piel, heridas ni mascotas. Para mesas o barras donde preparas comida, limpia con **Pinol Cocina** en trapo húmedo y **enjuaga muy bien con agua potable**. Si alguien ya lo ingirió o tiene molestias, llama al **911**.",
    recommendedProduct: PINOL_PRODUCTS["pinol-cocina"],
    matchedSurface: "Uso seguro en cocina",
    safetyAlert: "No usar en alimentos, piel ni mascotas; enjuagar superficies de cocina.",
    useId: "mesa-salsa",
    recipeSummary: "Solo en superficies; enjuagar con agua limpia.",
  },
}

const WATER_DILUTION = {
  reply:
    "Para pisos, diluye **½ taza (120 ml) de Pinol El Original en 5 L de agua**. Úsalo solo con agua, sin agregar otros limpiadores.",
  recommendedProduct: PINOL_PRODUCTS["pinol-original"],
  matchedSurface: "Pisos del hogar",
  safetyAlert: null,
  useId: "pisos-24h",
  recipeSummary: "½ taza (120 ml) en 5 L de agua.",
}

// Un mensaje solo: seguridad siempre primero (safetyRules.js), luego dilución y reglas.
// Sin tono: la apertura y el cierre se deciden después, con la conversación completa.
const resolveMessage = (cleanMsg) => {
  const risk = detectSafetyRisk(cleanMsg)
  if (risk) return { ...SAFETY_REPLIES[risk] }
  if (isWaterDilution(cleanMsg)) return { ...WATER_DILUTION }
  return resolveRecommendation(normalizeText(cleanMsg))
}

// Después de una crisis la conversación sigue sin bromas ni colores, y recuerda a dónde llamar
const CRISIS_REMINDERS = {
  [SAFETY_RISKS.SELF_HARM]:
    "Recuerda que puedes llamar a la **Línea de la Vida: 800 911 2000**, gratis y las 24 horas.",
  [SAFETY_RISKS.EXPOSURE]: "Si alguien se siente mal, llama al **911**.",
}

const afterCrisis = (result, risk) =>
  subdued({
    ...result,
    reply: result.isFallback
      ? `${CRISIS_REMINDERS[risk]} Aquí sigo si necesitas ayuda con la limpieza.`
      : `${CRISIS_REMINDERS[risk]} ${result.reply}`,
  })

// previousMessage: la pregunta anterior del usuario.
// - Si la nueva solo la completa («es de madera»), se resuelven juntas.
// - Si juntas hablan de un riesgo, se repite la alerta.
// - Si la anterior fue una crisis (autolesión o exposición), la respuesta va sin tono
//   alegre y recuerda a dónde llamar.
// - Las cortesías («hola», «gracias») no se unen: pueden venir de otro visitante.
export const resolvePinolConsultation = (rawMessage = "", { previousMessage = "" } = {}) => {
  const cleanMsg = rawMessage.trim()
  const direct = resolveMessage(cleanMsg)
  if (direct.safetyAlert) return direct

  const previous = previousMessage.trim()
  const previousRisk = previous ? detectSafetyRisk(previous) : null
  const crisis = CRISIS_REMINDERS[previousRisk] ? previousRisk : null
  const canJoin = previous && !isSmallTalk(cleanMsg)

  let result = direct
  let followUp = false
  if (canJoin && (direct.isFallback || crisis)) {
    const joined = resolveMessage(`${previous} ${cleanMsg}`)
    if (joined.safetyAlert) return joined
    if (direct.isFallback && !joined.isFallback) {
      result = joined
      followUp = true
    }
  }

  if (crisis) return afterCrisis(result, crisis)
  return withTone(result, cleanMsg, { followUp })
}
