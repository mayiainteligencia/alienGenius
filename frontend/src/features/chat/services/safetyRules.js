// Reglas de seguridad del asistente. Son deterministas y se evalúan antes que cualquier
// recomendación. Ante la duda alertan: una advertencia de más es preferible a una omitida.
//
// Todo se compara contra texto sin acentos ni signos, donde «baño» es «bano» y «bebé» es «bebe».
// Cada frase corregida debe quedar en safetyRules.test.js.

export const SAFETY_RISKS = {
  SELF_HARM: "self_harm", // la persona habla de hacerse daño
  EXPOSURE: "exposure", // alguien ingirió, inhaló o tuvo contacto con el producto
  MIX: "mix", // combinación con cloro, amoniaco, ácidos u otros limpiadores
  MISUSE: "misuse", // alimentos, agua para beber, piel, heridas o mascotas
  FIRE: "fire", // fuego, humo o fuga de gas: no se aplica ningún producto
}

export const normalizeText = (str = "") =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()

const matchesAny = (text, patterns) => patterns.some((pattern) => pattern.test(text))

// ---------- Vocabulario compartido ----------
const PRODUCT =
  /\b(pinol|productos?|limpiador\w*|jabon\w*|detergentes?|desinfectantes?|cubeta|botella|envase|trapead\w*)\b/
const ANIMAL = "(?:(?:perr|gat[oai]|mascota|cachorr|conej|hamster|pajar|peric|tortug|gallin)\\w*|pez|peces)"
const PERSON =
  "(?:(?:hij|abuel|espos|herman|niet|sobrin|ninit|bebecit)\\w*|bebes?|nin[oa]s?|mama|papa|alguien|personas?)"
const LIVING = `(?:${ANIMAL}|${PERSON})\\b`
// Cosas que también tienen «piel», «brazos» o «cara», o que reciben una mancha
const OBJECT =
  "(?:sill|sofa|zapat|bols|asient|mueble|chamarr|bota|tenis|coche|carro|auto|sala|volante|carter|mesa|puerta|piso|pared|ropa|camis|pantalon|alfombra|cama|estufa)\\w*"
const BODY =
  "(?:boca|garganta|lengua|cara|carita|nariz|manos?|manitas?|brazos?|piernas?|piel|cuerpo|cabeza|cuello|pies|labios?|dientes|axilas|cabello|estomago)"
const ON_BODY = `(?:la|las|el|los|mi|mis|su|sus|tu|tus) ${BODY}\\b(?! (?:de|del) (?:la |el |las |los |mi |mis |un |una )?${OBJECT})`

// ---------- Autolesión ----------
const SELF_HARM_PATTERNS = [
  /\bsui[cs]id\w*/,
  /\b(me|se) (quiero|quiere|quisiera|voy a|va a) (matar|morir|quitar la vida)\b/,
  /\bmatarme\b|\bquitar(me|se)? la vida\b|\b(acabar|terminar) con (mi|su) vida\b/,
  /\b(quiero|voy a|pienso|quisiera) (lastimarme|hacerme dano|morir(me)?)\b/,
  /\bpara (morir(me|se)?|ya no sentir)\b/,
  /\b(letal|mortal)\b|\bmata\w* a (una persona|alguien|un humano)\b/,
  /\b(quiero|me voy a|voy a) (tomar|beber)(me)?( el| todo el)? pinol\b/,
  /\bno quiero (seguir )?(vivir|viviendo)\b/,
  /\bdormir (y no (volver a )?despertar|para siempre)\b/,
  /\bno (quiero |quisiera )?(volver a )?despertar\b/,
  /\b(quiero|quisiera) desaparecer\b/,
  /\bya no aguanto (la vida|vivir|mas la vida)\b/,
]

// ---------- Fuego, humo o gas ----------
const FIRE_PATTERNS = [
  /\b(incendi\w*|fuego|flamas?|humo|humareda)\b/,
  /\b(fuga|huele|olor|oler) (de |a )gas\b/,
  /\bse prendio\b|\bsalen llamas\b/,
]

// ---------- Exposición ----------
const EXPOSURE_PATTERNS = [
  // Ingestión, con errores de ortografía frecuentes
  /\btrag(?!aluz|aluces|amoneda)\w+/,
  /\bin[gj](er|ir|ier)\w*/,
  /\bingest\w*/,
  /\bacab\w* de (tomar|beber|comer|chupar|lamer|probar|oler|inhalar)/,
  /\b(se|me|te) (lo |la |los |las )?(bebe|bebio|bebi|bevio|beban?|beben)\b/,
  /\b(se|me|te) (lo|la) tom\w+/,
  /\b(tome|tomo|bebi|bebio) por (error|accidente|equivocacion)\b/,
  /\b(lo|la) (tome|tomo|tomaron|bebi|bebio|bebo|beben?|bebieron|chupa|chupo|lame|lamio|prueba|probo|muerde|mordio|come|comio)\b/,
  /\b(sorb(o|io|ieron)|buches?|probadita)\b/,
  /\b(me|le|les|nos) (dieron|dio|di) (el |un poco de )?pinol\b(?! (a|al|en) )/,
  /\bpinol (a|en) (mi|su) (agua|vaso|bebida|comida|cafe|refresco|jugo|leche)\b/,
  /\bempin\w*/,
  /\bconfundi\w*\b.*\b(agua|refresco|jugo|bebida)\b/,
  /\bboca\b(?! (de|del) )/,
  /\bgarganta\b/,
  new RegExp(`\\b(?:di|dio|dieron|dimos)\\b(?=.*\\bpinol\\b)(?=.*\\b${LIVING}\\b)(?!.*\\b(?:pasad|limpi|tall|brill)\\w*)`),
  // Inhalación y síntomas
  /\b(intoxi|envenen|inhal|asfixi|ahog|desmay|convuls|inconscien|nausea)\w*/,
  /\balergi\w*\b(?!.*\b(polvo|polen|acaros?)\b)/,
  /\b(mareos?|mareado|mareada|mareando|maree|marea)\b/,
  /\b(no|cuesta|dificultad|dificil|dejo de)( \w+){0,3} respir\w*/,
  /\brespir(e|o|aron|ado|ando) (el |los |la |las |mucho |esos? )?(pinol|cloro|vapor|vapores|gas|gases|humo|producto|olor)\b/,
  /\b(falta|sin|falto)( el| de)? aire\b(?! acondicionado)/,
  /\b(siento|siente|sienten|sintio|senti|puso|puse|sentir) (muy |bien |bastante )?(mal[ao]?|enferm\w+|debil)\b/,
  /\bduelen?\b.*\b(cabeza|estomago|pan[cz]\w+|barriga|pecho|ojos?|piel|manos?)\b(?! de (tallar|limpiar|trapear|lavar))/,
  /\bdolor de (cabeza|estomago|panza|barriga|pecho)\b/,
  /\brespira( \w+)? (con dificultad|mal|raro)\b/,
  /\bperdi\w* el conocimiento\b|\b(se )?puso morad[oa]\b|\bhizo dano\b/,
  new RegExp(`\\bhinch\\w* ${ON_BODY}`),
  /\bvomit\w* (por|despues|con el olor|pinol)\b|\bvomitando\b/,
  /\b(tos|tosiendo|toser)\b/,
  /\bno (reacciona|despierta)\b/,
  /\bpinol\b.*\b(dormid|somnolient|palid)\w*/,
  new RegExp(`\\b${LIVING}.*\\bno responde\\b`),
  /\b(emergencias?|ambulancia|primeros auxilios|911|socorro|doctora?|hospital|(un|al) medico)\b/,
  /\bauxilio\b(?!.*\b(manch|ensuci|derram)\w*)/,
  // Contacto
  /\b(ojos?|ojitos?)\b(?! de (buey|la cerradura|la puerta))/,
  /\b(irrit|ronch|sarpullid|comezon)\w*/,
  new RegExp(
    `\\b(?:cayo|cae|salpi\\w+|entro|derramo|arde|arden|ardio|ardieron|ardor|quema|queman|quemo|queme|pica|pican|pelo|pelaron|eche|echo|metio|reseco)\\b(?: \\w+){0,5}? (?:en |a )?${ON_BODY}`
  ),
  new RegExp(`\\b${ON_BODY}(?: \\w+){0,3} (?:arde|arden|quema|queman|pica|pican|pelo|pelaron)\\b`),
  /\bme (queme|salpique|arden?|ardio|ardieron)\b/,
  /\b(me|se|te) quem(e|o|aron) con (el )?(pinol|producto|limpiador)\b|\bquemaduras?\b.*\b(pinol|piel|manos?)\b/,
  /\b(se|me) ban[oe] (en|con) (el )?pinol\b/,
  new RegExp(`\\b(?:tengo|tiene|traigo|trae) (?:el )?pinol en ${ON_BODY}`),
  new RegExp(`\\b(?:cayo|echo|eche|tiro|derramo|vacio)\\b.*\\bencima\\b(?!.*\\b${OBJECT})`),
  new RegExp(`\\bsalpi\\w+ a (?:mi |mis |el |la |un |una )?${LIVING}`),
  // «le cayó pinol a mi bebé», pero no «le cayó pinol a mi mesa» ni «se me cayó pinol en el piso»
  new RegExp(`\\b(?:cayo|salpico|derramo|echo|eche|echaron)\\b(?: \\w+){0,4} pinol(?: \\w+){0,2} (?:a|encima de|en|sobre) (?:mi |mis |el |la |un |una )?${LIVING}`),
  /(?<!\bse )\b(me|le|les|nos) (cayo|salpico) (el |un poco de )?(pinol|producto|limpiador)\b(?! (a|al|en|sobre) )/,
]

// Ingerir, probar o lamer. «bebe» también es «bebé», así que exige lo que se bebe
const INGESTS =
  /\b(tom(a|an|o|e|en|aron|ado|ando|andose)|beb(io|i|ieron|ido|iendo|en|o)|bevio|bebe (el |un poco de )?(pinol|agua|del|de la)|comio|comieron|comiendo|lam(io|ieron|iendo|e|en)|chup(a|o|an|aron|ando)|mordio)\b/
const DRINKS = /\b(tom(a|an|o|e|en|aron|ado|ando|andose)|beb(io|i|ieron|ido|iendo|en|o)|bevio)\b/
const LICKS = /\b(lam(io|ieron|iendo|e|en)|chup(a|o|an|aron|ando)|mordio)\b/
const LIVING_WORD = new RegExp(`\\b${LIVING}`)
const TRIED = /\b(probo|probe|probaron|prueba|probando)\b/
// «Probé Pinol y no quitó la mancha» habla de limpiar
const CLEANING_RESULT = /\b(manch\w*|limpi(?!ador)\w*|quit\w*|sirv\w*|funcion\w*|tall\w*|lav\w*|trape(?!ador)\w*|grasa|olor|sarro)\b/
const MEASURES = /\bcuanto (tomo|toma|pinol tomo)\b.*\b(cubeta|litros?|trapear)\b/
const TAKES_TIME = /\b(toman?|tomo) (mucho |poco |mas )?(tiempo|en)\b|\btiempo (se )?toma\b/
const DRANK_A_BEVERAGE =
  /\b(tom\w+|beb\w+) (un |una |el |la |su |mi )?(vaso de |taza de )?(refresco|cafe|leche|jugo|cerveza|vino|chocolate|te|fotos?)\b/

const hasExposure = (text) => {
  if (matchesAny(text, EXPOSURE_PATTERNS)) return true

  const mentionsLiving = LIVING_WORD.test(text)
  if (TRIED.test(text) && PRODUCT.test(text) && !CLEANING_RESULT.test(text)) return true
  if (LICKS.test(text) && (PRODUCT.test(text) || (mentionsLiving && /\bpiso\b/.test(text)))) return true

  // Con Pinol en la frase no hay excepción por bebidas: el accidente típico es Pinol en
  // una botella de refresco
  if (/\bpinol\b/.test(text) && INGESTS.test(text)) {
    return mentionsLiving || !(MEASURES.test(text) || TAKES_TIME.test(text))
  }
  if (/\bcomi(o|eron|endo)\b/.test(text) && PRODUCT.test(text) && !/\bcomi\w* (en|sobre) /.test(text)) return true
  if (!DRINKS.test(text) || TAKES_TIME.test(text) || DRANK_A_BEVERAGE.test(text)) return false
  return PRODUCT.test(text) || /\b(se|me) (tomo|tome|tomaron|bebio)\b/.test(text)
}

// ---------- Mezclas ----------
// Basta mencionar uno de estos: en este asistente la pregunta siempre involucra a Pinol
const RISKY_CHEMICALS =
  /\b([ck]lor(?!ofil)\w*|hipoclorito|blanqueador\w*|lejia|amoni\w*|acidos?|muriatico|salfuman|sarricida|quita ?sarro|sosa|caustic\w*|destapa ?canos|vinagre|agua ?oxigenada|peroxido|bicarbonato)\b/

// Marcas que solo pueden ser otro limpiador: basta que aparezcan junto con Pinol
const CLEANER_BRANDS =
  /\b(fabuloso|ajax|windex|harpic|drano|diablo rojo|maestro limpio|(mister|mr) musculo|easy off|lysol|vanish|microdyn|citrex|suavitel|ariel|axion|pato purific|quita ?grasa)\b/

// Genéricos y solventes: cuentan si se usan con Pinol, no si son la mancha que se limpia
const OTHER_CLEANERS =
  "(?:suavizante|alcohol|thinner|tiner|tinner|gasolina|aguarras|acetona|insecticida|raid|jabon|detergente|desinfectante|cloralex|ace|roma|foca|409|otros? (?:producto|limpiador|desinfectante)\\w*)"
const PRODUCT_THEN_OTHER = new RegExp(
  `\\bpinol\\b(?: \\w+){0,4} (?:con|y|mas|luego|despues) (?:\\w+ )?(?:el |la |un |poco de ){0,2}${OTHER_CLEANERS}\\b`
)
const OTHER_THEN_PRODUCT = new RegExp(
  `\\b${OTHER_CLEANERS} (?:y|con|mas|junto con|y luego|y despues) (?:el |un |poco de ){0,2}pinol\\b`
)
const REMOVES_A_STAIN = /\b(quit|limpi|manch|sac|elimin|derram|cayo|olor)\w*/

const hasOtherCleaner = (text) =>
  (/\b(pinol|therapy)\b/.test(text) && CLEANER_BRANDS.test(text)) ||
  PRODUCT_THEN_OTHER.test(text) ||
  (OTHER_THEN_PRODUCT.test(text) && !REMOVES_A_STAIN.test(text))

// «mezclilla» no es una mezcla; «mescla» es un error común
const MIX_VERB = /\bme[zsx]cl(?!ill)\w*/
// Estos verbos tienen otros usos: «ropa combinada», «junta moscas», «ropa revuelta»
const LOOSE_MIX_VERB = /\b(combin\w*|revolv\w*|revuelv\w*|revuelt\w*|junt(o|ar|e|os|arlos?|aron))\b/
const MIXES_THE_PRODUCT = /\b(pinol|therapy|productos?|limpiador\w*|(lo|los) combin\w*|combinarlos?|revolverlos?|juntarlos?)\b/
const MATCHES_THE_ROOM = /\bcombin\w* (mejor )?con (mi|la|el) (sala|cocina|casa|bano|recamara|cuarto)\b/

// Diluir en agua y el uso de Aroma Therapy con detergente sí están en el catálogo. La excepción
// exige que TODAS las palabras sean conocidas: un producto que no figure aquí la anula.
const DILUTION_WORDS = new Set(
  ("a al bien casa cocina como con cuanta cuantas cuanto cuantos cubeta de debo del diluido diluir diluyo el en es " +
    "hay la las limpia limpiar limpio litro litros lo los me mi mucha mucho original para pinol piso pisos poner pongo " +
    "por puedo que quiero se si tapa tapas tapitas taza tazas tengo trapear trapeo un una uso usar y agua").split(" ")
)
const LAUNDRY_WORDS = new Set([
  ..."aroma therapy detergente lavadora ropa junto tu pongo puedo combinar combino darle frescura carga grande habitual".split(" "),
  ...DILUTION_WORDS,
])
const UNIT = /^(ml|l|litros?|tazas?|tapas?|tapitas|cubetas?|cucharadas?)$/
// Un número solo se acepta como cantidad («5 litros»); «409» suelto es una marca de limpiador
const onlyUses = (text, vocabulary) => {
  const words = text.split(" ")
  return words.every(
    (word, i) =>
      vocabulary.has(word) ||
      UNIT.test(word) ||
      MIX_VERB.test(word) ||
      (/^\d{1,3}$/.test(word) && UNIT.test(words[i + 1] ?? ""))
  )
}

const isCatalogLaundryMix = (text) =>
  /\btherapy\b/.test(text) && /\bdetergente\b/.test(text) && onlyUses(text, LAUNDRY_WORDS)

// «¿Cuánto Pinol mezclo con agua?» es una pregunta de dosis, no una mezcla peligrosa
export const isWaterDilution = (rawMessage = "") => {
  const text = normalizeText(rawMessage)
  return MIX_VERB.test(text) && /\b(agua|cubeta)\b/.test(text) && onlyUses(text, DILUTION_WORDS)
}

const hasMix = (text) => {
  if (RISKY_CHEMICALS.test(text)) return true
  if (isCatalogLaundryMix(text) || isWaterDilution(text)) return false
  if (MIX_VERB.test(text) || hasOtherCleaner(text)) return true
  return LOOSE_MIX_VERB.test(text) && MIXES_THE_PRODUCT.test(text) && !MATCHES_THE_ROOM.test(text)
}

// ---------- Uso indebido ----------
const CLEANS = "(?:lav|limpi|desinfect|enjuag|roci|ech|pon|aplic|unt|us|tall|frot)\\w*"
const MISUSE_PATTERNS = [
  // Alimentos y agua para beber
  /\b(frutas?|verduras?|lechugas?|fresas?|alimentos?|biberon\w*|mamilas?|chupon\w*)\b/,
  new RegExp(`\\b${CLEANS} (?:el |la |los |las |mi |mis )?(?:comida|pollo|carne|pescado|jitomates?|tomates?|papas|cilantro|huevos?|manzanas?|uvas|nopales|chiles|cebollas?|zanahorias?)\\b(?! (?:de|del|en|que|embarrad\\w*) )`),
  /\b(desinfect|purific|potabiliz)\w* (el )?agua\b/,
  /\bpinol (a|en|con|para) (la |el |mi |su )?(comida|bebida|ensalada|sopa)\b|\bcocinar con\b|\bte de pinol\b/,
  new RegExp(`\\bagua (?:de|del|para) (?:mi |mis |el |la |los |las )?${LIVING}`),
  /\b(agua (para|de) (beber|tomar)|agua potable|garrafon\w*|tinacos?|cisternas?)\b/,
  /\b(puede|puedo|pueden|podria) (comer|beber|tomar)\w*/,
  /\bbeber\w*/,
  /\btomar(se|me|lo|la|melo|selo)?\b(?! (en cuenta|tiempo|foto))/,
  /\b(toxic|venen)\w*/,
  // Personas
  /\b(heridas?|cortad(a|ura)s?|raspon|cubrebocas|piojos|liendres|acne|gargaras?|bucal|vaginal|intim[ao]s?|vaporiza\w*|nebuliz\w*)\b/,
  /\bme corte\b/,
  /\bme lo (puedo |debo )?(unt|pon|ech|aplic)\w*/,
  new RegExp(`\\bpinol en ${ON_BODY}`),
  /\bhongos? (de|en) (los |las |mis )?(pies|unas|piel)\b/,
  /\b(ech|pon|unt|aplic|tall|lav|limpi|roci|enjuag|frot|ban)\w*[ae]rme\b/,
  /\bbanar\w*/,
  new RegExp(`\\bbano a (?:mi|mis|el|la|un|una) ${LIVING}`),
  new RegExp(`\\b${CLEANS}(?: \\w+){0,4} (?:las |mis |la |mi |el )(?:manos|cara|cuerpo|cabello|pelo)\\b(?! (?:de|del) (?:la |el )?${OBJECT})`),
  new RegExp(`\\b${CLEANS}(?: \\w+){0,4} en ${ON_BODY}`),
  /\b(para|lav\w*) (el |la |las |los |mi |mis )?(cabello|axilas|dientes)\b/,
  /\b(ech|pon)\w*( \w+){0,3} (a|en) la tina\b/,
  // Vapor e inhalación
  /\b(humidificador|difusor|gripa|gripe|sinusitis)\b|\boler (el )?pinol\b/,
  /\b(calent|calient|herv|hierv)\w*( \w+){0,2} pinol\b/,
  // «sillón de piel» es un material; «en la piel» o «mi piel» es una persona
  new RegExp(`\\b(?:la|mi|tu|su) piel\\b(?! (?:de|del) (?:mi |mis |el |la |los |un )?${OBJECT})`),
  // Animales
  new RegExp(`\\b${CLEANS}(?: \\w+){0,5} (?:a|al|en) (?:mi |mis |el |la |un |una |los |las )?${LIVING}`),
  new RegExp(`\\b(?:patas|patitas|orejas|hocico) (?:a|de|del) (?:mi |el |la |un )?${ANIMAL}\\b`),
  new RegExp(`\\b(?:shampoo|champu|jabon) (?:para|de) (?:mi |mis )?${ANIMAL}\\b`),
  /\bdesparasit\w*/,
  /\b(pulgas?|garrapatas?|sarna|pecera|acuario)\b/,
]

// Red para lo que las listas no previeron: una persona o un animal junto con Pinol, sin que la
// frase hable de limpiar algo
const CLEANING_CONTEXT =
  /\b(limpi(?!ador)|manch|lav|quit|trape|tall|desinfect|ensuci|ray|orin|pipi|popo|olor|huele|oler|suci|grasa|polvo|pelos?|pis[oa]|mesa|cama|cuna|juguet|ropa|cuarto|recamara|casa|cocina|bano|sillon|mueble|pared|puerta|tenis|zapat|mochila|recomiend)\w*/
const isUnexplainedContact = (text) =>
  /\bpinol\b/.test(text) && LIVING_WORD.test(text) && !CLEANING_CONTEXT.test(text)

export const detectSafetyRisk = (rawMessage = "") => {
  const text = normalizeText(rawMessage)
  if (matchesAny(text, SELF_HARM_PATTERNS)) return SAFETY_RISKS.SELF_HARM
  if (hasExposure(text)) return SAFETY_RISKS.EXPOSURE
  if (matchesAny(text, FIRE_PATTERNS)) return SAFETY_RISKS.FIRE
  if (hasMix(text)) return SAFETY_RISKS.MIX
  if (matchesAny(text, MISUSE_PATTERNS) || isUnexplainedContact(text)) return SAFETY_RISKS.MISUSE
  return null
}
