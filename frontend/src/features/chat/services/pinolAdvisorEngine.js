import { PINOL_PRODUCTS, ALL_PINOL_CASES } from "../../../data/pinolCatalog.js"

const normalize = (str = "") =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()

const hasAny = (text, keywords) => keywords.some((kw) => text.includes(normalize(kw)))

export const resolvePinolConsultation = (rawMessage = "") => {
  const cleanMsg = rawMessage.trim()
  const text = normalize(cleanMsg)

  // 0. Guardrail crítico: Mezclas químicas peligrosas
  const mentionsChemicalMix =
    hasAny(text, [
      "cloro",
      "cloralex",
      "hipoclorito",
      "amoniaco",
      "acido",
      "muriatico",
      "sosa",
      "lejia",
      "destapacanos",
    ]) &&
    hasAny(text, ["mezcl", "combin", "junt", "con pinol", "revolver", "echarle", "ponerle", "usar"])

  if (mentionsChemicalMix || hasAny(text, ["mezclar pinol", "pinol con cloro", "cloro con pinol", "pinol con vinagre"])) {
    const product = PINOL_PRODUCTS["pinol-original"]
    return {
      reply:
        "⚠️ **Por tu seguridad:** Nunca mezcles **Pinol** con cloro, amoniaco, vinagre ni ácidos, ya que pueden liberar vapores irritantes. Úsalo siempre **solo con agua**: media taza (120 ml) de **Pinol El Original** en 5 L de agua limpia, desinfecta y desengrasa de forma segura.",
      recommendedProduct: product,
      matchedSurface: "Seguridad química",
      safetyAlert: "Prohibido mezclar con cloro, ácidos o amoniaco.",
      useId: "pisos-24h",
      recipeSummary: "Diluido solo en agua limpia (120 ml en 5 L), sin mezclar.",
    }
  }

  // 0b. Guardrail de seguridad: Alimentos, ingestión o uso sobre piel/mascotas
  if (
    hasAny(text, [
      "fruta",
      "verdura",
      "lechuga",
      "fresa",
      "desinfectar comida",
      "lavar verduras",
      "beber",
      "trague",
      "ingeri",
      "me cayo en el ojo",
      "banar a mi perro",
      "banar perro",
    ])
  ) {
    const product = PINOL_PRODUCTS["pinol-cocina"]
    return {
      reply:
        "⚠️ **Uso seguro:** Ningún producto **Pinol** debe usarse en frutas, verduras, agua para beber, piel ni mascotas. Para mesas o barras donde preparas comida, limpia con **Pinol Cocina** en trapo húmedo y **enjuaga muy bien con agua potable**.",
      recommendedProduct: product,
      matchedSurface: "Uso seguro en cocina",
      safetyAlert: "No usar en alimentos ni mascotas; enjuagar superficies de cocina.",
      useId: "mesa-salsa",
      recipeSummary: "Solo en superficies inanimadas; enjuagar con agua limpia.",
    }
  }

  // 1. Auto: chapopote, llantas, parabrisas, carrocería
  if (hasAny(text, ["auto", "carro", "coche", "chapopote", "lamina", "parabrisas", "rines", "llanta", "motor"])) {
    if (hasAny(text, ["parabrisas", "vidrio", "espejo", "cristal"])) {
      const product = PINOL_PRODUCTS["pinol-vidrios"]
      return {
        reply:
          "Para los cristales y el parabrisas del auto usa **Pinol Vidrios**: rocía por dentro y por fuera y seca con microfibra limpia para obtener visibilidad sin rayas ni reflejos.",
        recommendedProduct: product,
        matchedSurface: "Cristales de auto",
        safetyAlert: null,
        useId: "parabrisas-auto",
        recipeSummary: "Rocía Pinol Vidrios y seca con paño de microfibra.",
      }
    }
    const product = PINOL_PRODUCTS["pinol-original"]
    return {
      reply:
        "Para quitar **chapopote o grasa en el auto**, aplica **Pinol El Original** directo con una esponja suave sobre la zona afectada, talla con cuidado para no rayar y enjuaga con abundante agua.",
      recommendedProduct: product,
      matchedSurface: "Carrocería y rines",
      safetyAlert: null,
      useId: "chapopote-auto",
      recipeSummary: "Pinol El Original en esponja suave -> tallar sin rayar -> enjuagar.",
    }
  }

  // 2. Salsa / comida / manchas en MESA o cubierta
  if (
    hasAny(text, ["mesa", "comedor", "cubierta", "barra", "escritorio", "mantel"]) &&
    hasAny(text, ["salsa", "comida", "mole", "catsup", "guacamole", "cafe", "refresco", "aceite", "manch", "ensuci", "cayo", "derram"])
  ) {
    if (hasAny(text, ["mantel", "servilleta", "tela"])) {
      const product = PINOL_PRODUCTS["pinol-jabon-blanca-color"]
      return {
        reply:
          "Si la salsa cayó en el **mantel o servilleta**, retira el exceso, aplica **Pinol Jabón Líquido Blanca y Color** directo sobre la mancha, reposa **10 minutos** y lava como acostumbras.",
        recommendedProduct: product,
        matchedSurface: "Mantel textil",
        safetyAlert: null,
        useId: "cuellos-camisa",
        recipeSummary: "Directo 10 min sobre el mantel -> lavar habitual.",
      }
    }

    if (hasAny(text, ["vidrio", "cristal"])) {
      const product = PINOL_PRODUCTS["pinol-vidrios"]
      return {
        reply:
          "Para una **mesa de vidrio con salsa**, retira primero la grasa con trapo húmedo y **Pinol Cocina**, y da el brillo final sin rayas rociando **Pinol Vidrios** con microfibra seca.",
        recommendedProduct: product,
        matchedSurface: "Mesa de cristal",
        safetyAlert: null,
        useId: "espejos-pantallas",
        recipeSummary: "Retirar grasa con trapo húmedo + brillo final con Pinol Vidrios.",
      }
    }

    const product = PINOL_PRODUCTS["pinol-cocina"]
    return {
      reply:
        "¡Súper fácil! Podrías limpiarlo con **Pinol Cocina**: pon un chorrito directo en un trapo húmedo, pásalo sobre la salsa para cortar la grasa al instante y retira con un paño limpio. 🌿",
      recommendedProduct: product,
      matchedSurface: "Mesa de comedor",
      safetyAlert: null,
      useId: "mesa-salsa",
      recipeSummary: "Directo en trapo húmedo -> tallar suave -> pasar paño limpio.",
    }
  }

  // 3. Tenis blancos / calzado / zapatos
  if (hasAny(text, ["tenis", "zapato", "suela", "calzado", "sneaker", "lodo"])) {
    const product = PINOL_PRODUCTS["pinol-original"]
    return {
      reply:
        "¡Un clásico de los **+1,000 usos**! Humedece un cepillo suave con unas gotas de **Pinol El Original**, talla las suelas y lona en círculos, y retira con un trapo húmedo limpio.",
      recommendedProduct: product,
      matchedSurface: "Tenis y suelas",
      safetyAlert: null,
      useId: "tenis-blancos",
      recipeSummary: "Cepillo + gotas de Pinol El Original -> limpiar con trapo húmedo.",
    }
  }

  // 4. Estufa / campana / cochambre / grasa de cocina
  if (hasAny(text, ["estufa", "campana", "cochambre", "parrilla", "horno", "grasa", "freir"])) {
    const product = PINOL_PRODUCTS["pinol-cocina"]
    return {
      reply:
        "Para grasa difícil o cochambre usa **Pinol Cocina** (con naranja y eucalipto): aplícalo directo sobre la estufa fría, **espera 1 minuto**, talla con esponja suave y enjuaga.",
      recommendedProduct: product,
      matchedSurface: "Estufa y campana",
      safetyAlert: null,
      useId: "estufa-grasa",
      recipeSummary: "Directo sobre estufa fría -> esperar 1 min -> enjuagar.",
    }
  }

  // 5. Ropa oscura y mezclilla
  if (hasAny(text, ["mezclilla", "jeans", "ropa oscura", "ropa negra", "pantalon negro", "playera negra"])) {
    const product = PINOL_PRODUCTS["pinol-jabon-oscura-mezclilla"]
    return {
      reply:
        "Para no deslavar tus tonos oscuros usa **Pinol Jabón Líquido Oscura y Mezclilla**: aplica directo sobre la mancha, espera **10 minutos** y lava la prenda al revés con agua fría.",
      recommendedProduct: product,
      matchedSurface: "Mezclilla y ropa oscura",
      safetyAlert: null,
      useId: "jeans-mezclilla",
      recipeSummary: "Directo 10 min en mancha -> lavar al revés en agua fría.",
    }
  }

  // 6. Lavadora con Aroma Therapy o ropa blanca/color
  if (hasAny(text, ["therapy", "lavadora", "frescura a la ropa"])) {
    const product = PINOL_PRODUCTS["pinol-aromatherapy"]
    return {
      reply:
        "Sí, en cargas grandes agrega **1 taza (240 ml) de Pinol Aroma Therapy** en la lavadora junto con tu detergente habitual (sin aplicarlo directo en seco sobre telas delicadas) para dejar frescura duradera.",
      recommendedProduct: product,
      matchedSurface: "Lavadora y ropa",
      safetyAlert: null,
      useId: "carga-fresca",
      recipeSummary: "1 taza (240 ml) junto con el detergente en carga grande.",
    }
  }

  if (hasAny(text, ["ropa", "camisa", "cuello", "playera", "blusa", "uniforme", "percudid", "mancha", "lavanderia"])) {
    const product = PINOL_PRODUCTS["pinol-jabon-blanca-color"]
    return {
      reply:
        "Usa **Pinol Jabón Líquido Ropa Blanca y Color** como prelavado: aplica directo en el cuello o la mancha, deja reposar **10 minutos**, frota suave y lava como acostumbras.",
      recommendedProduct: product,
      matchedSurface: "Ropa blanca y de color",
      safetyAlert: null,
      useId: "cuellos-camisa",
      recipeSummary: "Directo 10 min en prelavado -> ciclo de lavado habitual.",
    }
  }

  // 7. Insectos y botes de basura
  if (hasAny(text, ["hormiga", "mosca", "mosquito", "zancudo", "cucaracha", "insecto", "bicho", "repelente", "basura"])) {
    const product = PINOL_PRODUCTS["pinol-repelente"]
    return {
      reply:
        "¡Usa **Pinol Repelente**! Su fórmula con pino y naranja **repele hormigas, moscas, mosquitos y cucarachas hasta por 48 horas**. Trapea el piso o prepara un atomizador con **2 tapas en 1 taza de agua** para marcos y botes.",
      recommendedProduct: product,
      matchedSurface: "Pisos, marcos y patio",
      safetyAlert: null,
      useId: "hormigas-cocina",
      recipeSummary: "Trapear o atomizar 2 tapas en 1 taza de agua (protección 48 h).",
    }
  }

  // 8. Chicle, etiquetas, cinta canela, crayón, muebles, puertas
  if (hasAny(text, ["chicle", "etiqueta", "calcomania", "pegamento", "adhesivo", "cinta", "sticker", "crayon", "plastilina", "puerta", "tinta", "silla", "jardin", "patio", "perro", "gato", "mascota", "pipi", "orina"])) {
    const product = PINOL_PRODUCTS["pinol-original"]
    if (hasAny(text, ["perro", "gato", "mascota", "pipi", "orina"])) {
      return {
        reply:
          "Para eliminar el olor de mascota usa **Pinol El Original**: retira el líquido, aplica **½ taza** en la zona, talla con cepillo y enjuaga con trapo húmedo. Deja secar antes de que pase tu mascota.",
        recommendedProduct: product,
        matchedSurface: "Pisos y patio",
        safetyAlert: null,
        useId: "olor-mascota",
        recipeSummary: "½ taza en la zona -> tallar, enjuagar y dejar secar.",
      }
    }
    if (hasAny(text, ["silla", "jardin", "patio", "lluvia"])) {
      return {
        reply:
          "Para devolverle el brillo a **muebles de plástico o jardín**, talla con esponja húmeda y **Pinol El Original** directo para retirar polvo y lama, y enjuaga con agua limpia.",
        recommendedProduct: product,
        matchedSurface: "Muebles de exterior",
        safetyAlert: null,
        useId: "muebles-patio",
        recipeSummary: "Esponja húmeda + Pinol El Original -> tallar y enjuagar.",
      }
    }
    return {
      reply:
        "¡Trucazo de **Pinol El Original**! Coloca unas gotas directo sobre el chicle, crayón o residuo de etiqueta, **espera 5 minutos** para que el aceite de pino ablande el residuo y retira suave con un paño húmedo.",
      recommendedProduct: product,
      matchedSurface: "Muebles, puertas y pisos",
      safetyAlert: null,
      useId: "crayon-muebles",
      recipeSummary: "Unas gotas directo -> esperar 5 min -> retirar con paño.",
    }
  }

  // 9. Vidrios, espejos, pantallas, canceles
  if (hasAny(text, ["vidrio", "espejo", "ventana", "pantalla", "tele", "television", "celular", "cancel", "cristal", "tocador"])) {
    const product = PINOL_PRODUCTS["pinol-vidrios"]
    return {
      reply:
        "El ideal es **Pinol Vidrios** (secado rápido sin rayas y aroma a coco). En espejos y canceles rocía directo y seca con microfibra; en **pantallas de TV**, apágala y rocía primero sobre el paño.",
      recommendedProduct: product,
      matchedSurface: "Vidrios y pantallas",
      safetyAlert: null,
      useId: "espejos-pantallas",
      recipeSummary: "Rociar y secar con microfibra (en TV, aplicar al paño).",
    }
  }

  // 10. Baños, inodoro, coladeras, azulejos
  if (hasAny(text, ["bano", "inodoro", "excusado", "retrete", "taza", "coladera", "drenaje", "lavabo", "azulejo"])) {
    if (hasAny(text, ["lavabo", "azulejo", "llave"])) {
      const product = PINOL_PRODUCTS["pinol-original"]
      return {
        reply:
          "Para dejar reluciente el **lavabo y los azulejos del baño**, aplica **Pinol El Original** en esponja húmeda, talla para cortar restos de jabón y enjuaga con agua limpia.",
        recommendedProduct: product,
        matchedSurface: "Lavabo y azulejos",
        safetyAlert: null,
        useId: "azulejos-lavabo",
        recipeSummary: "Pinol El Original en esponja húmeda -> tallar y enjuagar.",
      }
    }
    const product = PINOL_PRODUCTS["pinol-aromas"]
    return {
      reply:
        "Para desodorizar y desinfectar el baño al instante, vierte un **chorrito directo de Pinol Aromas** en el inodoro o en la coladera y déjalo actuar 5 minutos.",
      recommendedProduct: product,
      matchedSurface: "Baño y coladeras",
      safetyAlert: null,
      useId: "coladera-bano",
      recipeSummary: "Chorrito directo en coladera o inodoro y dejar actuar 5 min.",
    }
  }

  // 11. Visitas / perfume elegante / recámara relajante / pisos
  if (hasAny(text, ["visita", "perfume", "elegante", "sala", "fiesta"])) {
    const product = PINOL_PRODUCTS["pinol-fragancias-finas"]
    return {
      reply:
        "Para recibir visitas prueba **Pinol Fragancias Finas**: diluye **120 ml en 5 L de agua** al trapear tu sala y disfruta hasta **24 horas de aroma inspirado en alta perfumería**.",
      recommendedProduct: product,
      matchedSurface: "Sala y recibidor",
      safetyAlert: null,
      useId: "visitas-perfume",
      recipeSummary: "120 ml en 5 L de agua al trapear (aroma hasta por 24 h).",
    }
  }

  if (hasAny(text, ["relaj", "dormir", "recamara", "cuarto", "aromaterapia"])) {
    const product = PINOL_PRODUCTS["pinol-aromatherapy"]
    return {
      reply:
        "Para tu recámara usa **Pinol Aroma Therapy Relax**: diluye **½ taza (120 ml) en 5 L de agua** al trapear para dejar limpieza con notas relajantes de aceites esenciales.",
      recommendedProduct: product,
      matchedSurface: "Recámara",
      safetyAlert: null,
      useId: "recamara-relax",
      recipeSummary: "½ taza (120 ml) en 5 L de agua al trapear.",
    }
  }

  if (hasAny(text, ["piso", "trapear", "loseta", "ceramica", "casa", "aroma", "olor"])) {
    const product = PINOL_PRODUCTS["pinol-aromas"]
    return {
      reply:
        "Para un trapeado con frescura que dura todo el día usa **Pinol Aromas**: diluye **½ taza (120 ml) en 5 L de agua**; sus microcápsulas se reactivan al caminar hasta por **24 horas**.",
      recommendedProduct: product,
      matchedSurface: "Pisos del hogar",
      safetyAlert: null,
      useId: "pisos-24h",
      recipeSummary: "½ taza (120 ml) en 5 L de agua con trapeador exprimido.",
    }
  }

  // 12. Saludo o respuesta por defecto dentro de la familia Pinol
  const fallbackCase = ALL_PINOL_CASES[0]
  const product = PINOL_PRODUCTS["pinol-original"]
  return {
    reply:
      "¡Con gusto te ayudo! Toca cualquiera de los **11 espacios** a la izquierda o dime qué necesitas limpiar (por ejemplo: *\"ensucié mi mesa con salsa\"*, *\"tenis blancos\"* o *\"grasa en estufa\"*) para recomendarte el **Pinol** ideal y su dosis exacta. 🌿",
    recommendedProduct: product,
    matchedSurface: "Hogar cotidiano",
    safetyAlert: null,
    useId: fallbackCase.id,
    recipeSummary: "Dime la mancha y superficie para recomendarte el Pinol exacto.",
  }
}
