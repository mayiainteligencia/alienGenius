// Tono del asistente: primero reacciona a lo que contó la persona, luego recomienda y
// cierra con una frase ligera, como el AlEn Genius anterior. Todo es determinista:
// la misma pregunta da siempre la misma respuesta (la variación sale de un hash).
// Las alertas de seguridad no pasan por aquí: siguen serias y sin bromas.

export const normalizeText = (str = "") =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()

const hasAny = (text, keywords) => keywords.some((kw) => text.includes(kw))

// Hash pequeño y estable (djb2) para elegir entre variantes sin azar
export const textSeed = (text = "") => {
  let hash = 5381
  for (const char of normalizeText(text)) hash = ((hash * 33) ^ char.charCodeAt(0)) >>> 0
  return hash
}

const pick = (options, seed) => options[seed % options.length]

// Temas delicados que las alertas no cubren (una mascota enferma, alguien herido):
// se responde sin apertura, sin cierre y sin color de producto
const SENSITIVE =
  /\b(muri\w*|muert\w*|fallec\w*|enferm\w*|vomit\w*|sangr\w*|herid\w*|lastim\w*|accident\w*|hospital\w*|llor\w*|trist\w*|despert\w*|cortad[oa]s?|se corto|me corte|se comio|se trago|duel\w*)\b|\bpara siempre\b/

export const isSensitive = (text = "") => SENSITIVE.test(normalizeText(text))

// Cortesías y respuestas sueltas: no completan la pregunta anterior
const SMALL_TALK =
  /^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|gracias|muchas gracias|mil gracias|ok|okay|va|vale|si|no|ya|adios|bye|nada|otra|otro|listo|perfecto|genial|que tal)$/

export const isSmallTalk = (text = "") =>
  SMALL_TALK.test(normalizeText(text).replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim())

// En orden: el primer contexto que aparece en la pregunta define la apertura.
// `products` limita la apertura a las recomendaciones que le corresponden.
const LAUNDRY = ["pinol-jabon-blanca-color", "pinol-jabon-oscura-mezclilla"]
const OPENER_RULES = [
  { keywords: ["perro", "perrito", "cachorro", "lomito"], opener: "¡Qué gusto que tengas un perrito! 🐶" },
  { keywords: ["gato", "gatito", "michi"], opener: "¡Qué gusto que tengas un michi! 🐱" },
  { keywords: ["mascota"], opener: "¡Los peludos de la casa son lo máximo! 🐾" },
  { keywords: ["hijo", "hija", "nino", "nina", "crayon", "plastilina"], opener: "¡Los peques siempre dejan su huella artística! 🖍️" },
  { keywords: ["visita", "fiesta", "reunion"], opener: "¡Qué emoción recibir visitas! 🎉", products: ["pinol-fragancias-finas"] },
  { keywords: [" auto ", " autos ", "automovil", "carro", "coche ", "camioneta", "chapopote"], opener: "¡Tu nave merece brillar! 🚗" },
  { keywords: ["hormiga", "mosca", "mosquito", "zancudo", "cucaracha", "insecto", "bicho"], opener: "¡Nadie invitó a esos bichos! 🐜", products: ["pinol-repelente"] },
  { keywords: ["tenis", "zapato", "calzado", "suela"], opener: "¡Esos tenis van a quedar como nuevos! 👟" },
  { keywords: ["mezclilla", "jeans"], opener: "¡Tus jeans favoritos tienen salvación! 👖" },
  { keywords: ["salsa", "mole", "catsup", "guacamole"], opener: "¡Uy, la salsa siempre encuentra cómo escaparse! 🌶️" },
  { keywords: ["estufa", "cochambre", "campana", "freir", "grasa"], opener: "¡Cocinar rico siempre deja huella! 🍳", products: ["pinol-cocina"] },
  { keywords: ["bano", "inodoro", "coladera", "excusado"], opener: "¡El baño también merece oler rico! ✨", products: ["pinol-aromas"] },
  { keywords: ["vidrio", "espejo", "ventana", "pantalla", "cristal"], opener: "¡Brillo sin rayas, vamos con todo! ✨", products: ["pinol-vidrios"] },
  { keywords: ["ropa", "camisa", "cuello", "playera", "mancha"], opener: "¡Las manchas tienen solución! 👕", products: LAUNDRY },
  { keywords: ["relaj", "dormir", "recamara", "descans"], opener: "¡Qué rico descansar en un cuarto que huele bien! 😴", products: ["pinol-aromatherapy"] },
]

const GENERIC_OPENERS = ["¡Claro que sí!", "¡Con gusto te ayudo!", "¡Buena pregunta!"]

// Cuando la persona solo completa la pregunta anterior («es de madera»)
const FOLLOW_UP_OPENERS = ["¡Gracias por el dato!", "¡Perfecto, con eso te digo!"]

const CLOSERS = {
  "pinol-original": ["Hace magia con la mugre, sin varita. ✨", "El clásico que nunca falla. 🌲"],
  "pinol-cocina": ["La grasa no tiene ninguna oportunidad. 🍊", "Tu cocina, lista para la siguiente receta. 🍳"],
  "pinol-vidrios": ["Tan claro que vas a dudar si hay vidrio. ✨", "Vas a ver tu reflejo sonriendo. 😄"],
  "pinol-aromas": ["Tu casa va a oler rico todo el día. 🌸", "Cada paso libera más aroma. 💐"],
  "pinol-aromatherapy": ["Limpieza que también relaja. 🌿", "Tu casa, en modo spa. 🧘"],
  "pinol-fragancias-finas": ["Tu casa, con aroma de perfumería. 💫", "Elegancia en cada rincón. ✨"],
  "pinol-repelente": ["Los bichos, mejor afuera. 🍊", "Limpio y sin invitados indeseados. 🌲"],
  "pinol-jabon-blanca-color": ["Tus prendas, como nuevas. 👕", "Adiós al percudido. ✨"],
  "pinol-jabon-oscura-mezclilla": ["Tus oscuros, igual de intensos. 👖", "Mezclilla impecable, color intacto. ✨"],
}

export const openerFor = (text = "", { followUp = false, productId = null } = {}) => {
  const seed = textSeed(text)
  if (followUp) return pick(FOLLOW_UP_OPENERS, seed)
  // Espacios a los lados para que " auto " no se encuentre dentro de «automática»
  const normalized = ` ${normalizeText(text).replace(/[^a-z0-9ñ]+/g, " ")} `
  const rule = OPENER_RULES.find(
    (r) => hasAny(normalized, r.keywords) && (!r.products || !productId || r.products.includes(productId))
  )
  return rule ? rule.opener : pick(GENERIC_OPENERS, seed)
}

export const closerFor = (productId, seed = 0) => {
  const options = CLOSERS[productId]
  return options ? pick(options, seed) : ""
}

// Respuesta sin apertura, sin cierre y sin color (`subdued` lo lee utils/productTheme.js)
export const subdued = (result) => ({ ...result, subdued: true })

// Arma «apertura + cuerpo + cierre». Solo para recomendaciones: sin alerta, con producto
// y sin temas delicados.
export const withTone = (result, text, { followUp = false } = {}) => {
  if (!result || result.safetyAlert || !result.recommendedProduct || result.isFallback) return result
  if (isSensitive(text)) return subdued(result)
  const opener = openerFor(text, { followUp, productId: result.recommendedProduct.id })
  const closer = closerFor(result.recommendedProduct.id, textSeed(text))
  return { ...result, reply: [opener, result.reply, closer].filter(Boolean).join(" ") }
}
