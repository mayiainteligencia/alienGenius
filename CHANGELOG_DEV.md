# Bitácora de desarrollo: alienGenius

> Lo más reciente va arriba. El repositorio es público: no incluir datos del cliente ni llaves.

---

## 2026-12-22 · Voz de ElevenLabs y botón de bocina (rama: `pin1000`)

- **Entregado:**
  - Las respuestas habladas usan la voz de ElevenLabs. El backend tiene la ruta nueva `POST /api/tts` (`ttsRoutes.js`) y es el único que conoce la llave. Si falla, lee la voz del navegador (`useSpeech.js`).
  - Botón de bocina a la izquierda del campo de texto: encendido, también se leen las respuestas a preguntas escritas. Empieza apagado y se apaga con el reinicio (`useChat.js`, `ChatInterface.jsx`).
  - En desarrollo, Vite pasa `/api` al backend (`vite.config.js`). Variables nuevas: `ELEVENLABS_API_KEY` y `ELEVENLABS_VOICE_ID` en el backend, y `VITE_API_URL` (opcional) en el frontend.
  - `README.md` y `COMO_CORRER.md` al día con estos cambios.
- **Verificación (al documentar, después del cambio):**
  - `npm test` (330 de 330; ninguna cubre la voz) y `npm run build` sin errores.
  - Backend sin una llave real: `/health` responde, `/api/tts` da 500 si falta la llave y 400 si el texto está vacío.
  - Chromium a 1280 × 800 y 390 × 844 con `/api/tts` simulado: con la bocina apagada no se pide audio; encendida, se pide una vez y se reproduce; con error 500, lee la voz del navegador.
  - No se probó con una llave real de ElevenLabs, ni la conversación con micrófono, ni en la tablet o un teléfono.
- **Pendientes:**
  - [ ] Limitar el uso de `/api/tts` antes de publicar el backend: hoy cualquiera que conozca la dirección puede gastar los créditos.
  - [ ] Corregir la lectura doble cuando `/api/tts` responde 200 sin audio (se reprodujo en Chromium).
  - [ ] Poner tiempo límite a la petición de voz y liberar cada audio al terminar.
  - [ ] Probar con llave real en la tablet y en iPhone, que puede bloquear el audio que no empieza justo al tocar.

---

## 2026-12-21 · Teléfono: franja del producto con resplandor y chat semitransparente (rama: `pin1000`)

- **Entregado:**
  - La franja del producto de arriba brilla con el color de la familia, como la caja del chat (`PhoneShowcase.css`).
  - En el teléfono, la caja del chat es blanca al 70 % y sin desenfoque: las partículas animadas del fondo se ven levemente detrás del chat (`PhoneAssistantView.css`). En la tablet no cambia.
- **Verificación:** `npm run build` sin errores. Captura en Chromium a 390 × 844 con Pinol Cocina: la franja brilla en naranja, las partículas se ven a través del chat y el texto sigue legible.
- **Por qué:** el desarrollador quería que la franja brillara igual que los demás contenedores, y ver levemente las partículas animadas detrás del chat. Con el desenfoque de antes (20 px) no se alcanzaban a ver.

---

## 2026-12-21 · Resplandor en los contenedores, sugerencias solo al inicio y teclado en el teléfono (rama: `pin1000`)

- **Entregado:**
  - Con un producto, el contenedor del mosaico, la caja del chat y la cabecera del robot brillan con el color de la familia, igual que la ficha del producto. La ficha ya no lleva la franja gruesa de la izquierda. El azulejo activo ya no tiene halo ni borde.
  - La ficha brilla solo si su respuesta también pinta la página (`isThemedReply` en `utils/productTheme.js`): antes también brillaba en la invitación a dar más detalle («hola»).
  - Las sugerencias de conversación se ocultan con el primer mensaje, en la tablet y en el teléfono. En el teléfono, si después se elige un espacio en la tira, sí aparecen sus tips.
  - El teléfono tiene los puntos y las partículas del fondo, con el color del producto. Casi no se ven al conversar, porque el chat ocupa la pantalla.
  - Teléfono y teclado: la vista toma el alto que deja el teclado y la página vuelve arriba al abrirlo o cerrarlo; antes quedaba recorrida hacia arriba (`hooks/useKeyboardViewport.js`, `interactive-widget=resizes-content` en `index.html`). Mientras se escribe, la franja del producto o la tira de espacios se ocultan para dar espacio al chat. Se quitó el alto mínimo de 480 px de esa vista.
- **Verificación:** `npm test` (330 de 330) y `npm run build` sin errores. Capturas en Chromium a 1280 × 800 y 390 × 844; el teclado se simuló achicando la ventana. El desarrollador lo probó en su teléfono por Wi-Fi: la página ya no queda recorrida al cerrar el teclado.
- **Por qué:** el resplandor por azulejo se veía recargado; las sugerencias estorban una vez empezada la conversación; en el teléfono, el teclado dejaba la página fuera de lugar.
- **Pendientes:**
  - [ ] Bloquear la rotación en el teléfono. Una página no puede hacerlo en el navegador (`screen.orientation.lock()` solo funciona en pantalla completa o instalada en Android; Safari en iPhone no lo permite). Opciones: aviso «Gira tu teléfono» en horizontal, manifiesto con `orientation: portrait` al instalarla en Android, o girar el contenido con CSS (incómodo con el teclado).
  - [x] Decidir si la caja del chat en el teléfono se vuelve semitransparente para que se vean los puntos del fondo (hecho en la entrada de arriba, para las partículas animadas).
  - [ ] Probar el teclado y la tarjeta oculta en iPhone y en Android; solo se probó en un teléfono.

---

## 2026-12-21 · Fondo original teñido por familia y ficha con resplandor (rama: `pin1000`)

- **Entregado:** al hablar de un producto, el fondo ya no se vuelve un bloque de color: sigue blanco, con sus orbes, puntos y partículas, que cambian al color de la familia con una transición de 0.8 s, y un velo tenue arriba. Cada tema tiene un `glow` (color vivo para luz sobre blanco; en Fragancias Finas es el dorado). La ficha del producto en el chat brilla con su color al aparecer, excepto si trae una alerta, y el azulejo activo del mosaico tiene un halo del color. Se quitaron las placas blancas de los logos y el texto claro sobre color, que ya no hacen falta. La franja del producto en el teléfono sigue siendo de color sólido.
- **También:** `ParticlesBackground` se volvía a crear en cada render de `App` (cada mensaje o segundo del aviso de reinicio); ahora solo se recrea al cambiar de familia.
- **Verificación:** `npm test` (329 de 329; incluye contraste ≥ 4.5 del texto de la página sobre el velo de cada tema) y `npm run build` sin errores. Capturas en Chromium a 1280 × 800 (neutro, Vidrios, Cocina, Fragancias Finas) y 390 × 844 (Vidrios).
- **Por qué:** el color sólido se veía pesado y perdía la estética del fondo original.
- **Nota:** el gris secundario (`--text-muted`) apenas llega a 4.58:1 sobre blanco; con tema, el subtítulo del robot usa `#4E6F5F` para seguir arriba de 4.5.

---

## 2026-12-21 · La voz solo responde en modo voz (rama: `pin1000`)

- **Entregado:** el asistente lee sus respuestas en voz alta solo si la persona entró con el botón de voz. Las preguntas escritas o los botones de sugerencias responden en silencio (`useChat.js`).
- **Verificación:** `npm test` (325 de 325) y `npm run build` sin errores. No se probó con voz real en la tablet.
- **Por qué:** en el exhibidor, cada respuesta por texto sonaba aunque nadie hubiera pedido voz.

---

## 2026-12-21 · El robot como ícono de las respuestas y cabecera blanca en la tablet (rama: `pin1000`)

- **Entregado:** el ícono genérico del asistente en la conversación ahora es el robot, en un círculo blanco (`assets/alienAvatar.png`, un cuadro del video de saludo). En el teléfono se quitó la barra de color con el nombre y el robot: al conversar, el robot grande se recoge y el ícono de «escribiendo» o de la última respuesta se anima con el video del estado (pensando, trabajando, listo); los anteriores quedan fijos para no reproducir varios videos a la vez. En la tablet, al conversar, la cabecera (robot, logo y subtítulo) va en un contenedor blanco como la caja del chat, en lugar del círculo y la placa sueltos sobre el color.
- **Verificación:** `npm test` (325 de 325) y `npm run build` sin errores. Recorrido en Chromium a 390 × 844, 820 × 1180 y 1280 × 800 sin errores de página, con fondo neutro, naranja y negro: la barra ya no aparece, hay un solo ícono animado y los demás son imagen.
- **Por qué:** la barra repetía al robot y al nombre y ocupaba espacio en el teléfono.

---

## 2026-12-21 · Color por producto, tono amable y nueva vista de teléfono (rama: `pin1000`)

- **Entregado:**
  - La página y los botones toman el color del producto recomendado, como en la página de la marca: naranja para Cocina, azul para Vidrios, negro y dorado para Fragancias Finas, etc. (`data/productThemes.js`, `utils/productTheme.js`). Una alerta de seguridad, la invitación a dar más detalle o el reinicio regresan al verde.
  - Las respuestas abren reaccionando a lo que contó la persona («¡Qué gusto que tengas un perrito!»), recomiendan con «te recomiendo» y cierran con una frase ligera del producto (`replyTone.js`). Las alertas de seguridad siguen igual, sin bromas.
  - Una respuesta corta que completa la anterior («es de madera» tras «ensucié mi mesa con salsa») se entiende junto con ella.
  - Nueva regla: mesa de madera → Pinol El Original.
  - Teléfono: al conversar, el robot pasa a una barra arriba (después se quitó; ver la entrada de arriba); su lugar lo ocupa una tira de espacios que se desliza sola (al tocar uno, las sugerencias muestran sus tips) y, con la primera recomendación, una franja del producto con su botella (`PhoneShowcase.jsx`).
  - El botón de voz conserva su ícono, pero toma el color del producto y tiene un anillo que late.
  - Cada tarjeta de tip y cada ficha de producto del chat llevan el color de su propio producto. El robot va en un círculo blanco para que su video no se vea como recuadro sobre el color.
  - `.gitignore` en la raíz con `*.xlsx` y `*.xls`: los archivos del cliente quedan fuera del repo.
  - Correcciones de la revisión adversarial:
    - Nuevas frases de autolesión («quiero dormir y no despertar», «quisiera desaparecer») y nueva alerta de fuego, humo o gas (`safetyRules.js`). Antes, «se incendió la grasa de la estufa» recomendaba aplicar Pinol Cocina.
    - Después de una autolesión o una emergencia, las respuestas siguientes no llevan tono alegre ni color y recuerdan a dónde llamar. Si la pregunta nueva junto con la anterior describe un riesgo, se repite la alerta.
    - Temas delicados que las alertas no cubren (mascota enferma o muerta, sangre, alguien herido) se responden sin apertura, cierre ni color.
    - «Hola», «gracias» y otras cortesías ya no repiten la recomendación anterior (podían venir del siguiente visitante).
    - La apertura debe corresponder al producto recomendado; «automática» ya no se toma como auto; «con agua» después de una pregunta de dosis da la dosis.
    - Los tips de puertas y de sillas de patio recomendaban el jabón de ropa en lugar de El Original, como dice su tarjeta. Una prueba ahora revisa los 26 tips.
    - La tira de espacios del teléfono se queda quieta después de elegir un espacio.
- **Decisiones rápidas:**
  - Los colores de la marca se oscurecieron un poco donde el texto no alcanzaba un contraste de 4.5:1; una prueba lo revisa.
  - La variación de frases sale de un hash de la pregunta, no del azar, para que las pruebas sean repetibles.
  - Los decorados que entran desde los bordes (cocos, naranjas, flores detrás de la botella) quedan para después.
- **Verificado con:**
  - `npm test` (325 de 325; 27 nuevas en `pinolAdvisorEngine.test.js`, `productTheme.test.js` y `safetyRules.test.js`) y `npm run build` sin errores.
  - Revisión adversarial con el subagente `mayia-revisor-adversarial` (cambio R2 de unas 300 líneas): 2 hallazgos bloqueantes y 2 importantes, todos corregidos y con prueba. El recorrido en el navegador se hizo antes de estas correcciones, que no tocan la presentación salvo la pausa de la tira.
  - Recorrido en Chromium sin errores de página: tablet 1280 × 800 (fondo naranja con grasa, verde con El Original, neutro con la alerta de mezcla; tarjetas de tips), teléfono 390 × 844 (barra, tira, chips de Cocina, franja de El Original y de Fragancias) y vista del QR. Falta probar en un teléfono real y esperar el reinicio con color activo.
- **Pendientes:**
  - [ ] La marca debe validar las frases de apertura y cierre, la regla de mesa de madera y el texto de la alerta de fuego o gas.
  - [ ] Las palabras de temas delicados son una lista fija: probar con frases reales de visitantes, igual que las alertas.
  - [ ] En el teléfono, la tira de espacios no regresa después de la primera recomendación (solo con una alerta o una pregunta sin pistas).
  - [ ] Decorados PNG que entran desde los bordes, con y sin desenfoque, y flores detrás de la botella.
  - [ ] Ampliar los usos con el archivo de productos que mandó el cliente (guardado fuera del repo).

---

## 2026-12-21 · El mosaico se mueve también durante la sesión (rama: `pin1000`)

- **Entregado:**
  - Los azulejos siguen cambiando de lugar cada 25 segundos aunque alguien esté usando la pantalla. Antes se detenían con la primera interacción.
  - El pie de página en pantallas angostas ya no menciona el mes de la campaña.
- **Decisiones rápidas:**
  - En la demo se muestra el exhibidor mientras se usa, y casi nunca queda en reposo el tiempo suficiente para ver el movimiento. Se acepta el riesgo de que un azulejo cambie justo cuando alguien va a tocarlo.
  - Sigue sin haber movimiento si el dispositivo pide reducir animaciones.
- **Verificado con:**
  - `npm test` (298 de 298) y `npm run build` sin errores.
- **Pendientes:**
  - [ ] Antes del piloto con público, decidir si se pausa el intercambio mientras el puntero o el dedo está sobre un azulejo.

---

## 2026-12-17 · Vista de teléfono con solo el asistente (rama: `pin1000`)

- **Entregado:**
  - La misma dirección, abierta en tamaño de teléfono, muestra solo el asistente, sin mosaico ni reinicio. El QR sigue abriendo el tip con su chat; ahí, el botón «Ver vista exhibidor» ya solo sale en pantallas grandes.
  - Los mensajes ya no muestran la hora y los números de uso van como texto, sin recuadro.
- **Verificado con:**
  - `npm test` (298 de 298), `npm run build` y recorrido en Chromium con tamaños de teléfono, tablet y escritorio. Falta probar en un teléfono real.
- **Pendientes:**
  - [ ] Para el piloto, métrica anónima de interacciones: evento (sesión, espacio, tip, pregunta por texto o voz, QR ampliado), fecha y hora, exhibidor y un identificador de sesión al azar que cambia con cada reinicio. No guarda el texto de las preguntas ni audio. Los escaneos del QR se cuentan al abrir la página en el celular. Requiere definir dónde se guardan los datos.

---

## 2026-12-17 · Mosaico en movimiento y con menos texto (rama: `pin1000`)

- **Entregado:**
  - Los azulejos muestran solo el nombre del espacio y el número de tips. El subtítulo sigue en la ventana de tips.
  - En reposo, dos parejas de azulejos cambian de lugar cada 25 segundos con un difuminado (`utils/tileRotation.js`). El QR no se mueve.
- **Decisiones rápidas:**
  - Con la primera interacción el movimiento se detiene, en lugar de ir más lento, para que ningún azulejo se mueva cuando alguien va a tocarlo. Se reanuda con el reinicio de los 2 minutos.
  - No hay movimiento si el dispositivo pide reducir animaciones.
- **Verificado con:**
  - `npm test` (298 de 298), `npm run build` y recorrido en Chromium con reloj simulado, en horizontal y vertical.

---

## 2026-12-17 · Robot grande en reposo y chat más legible (rama: `pin1000`)

- **Entregado:**
  - En reposo, el robot ocupa la mitad de la sección del asistente. Con la primera interacción con el chat se encoge hacia arriba, y vuelve a crecer al reiniciarse la sesión.
  - Las preguntas sugeridas van en una sola fila deslizable: antes le quitaban espacio a la respuesta y la cortaban.
  - Si una respuesta no cabe, el chat la muestra desde el inicio.
  - Se quitó el aviso fijo de seguridad bajo el chat. Las alertas dentro de las respuestas no cambian.
- **Verificado con:**
  - `npm test` (295 de 295) y `npm run build` sin errores.
  - Recorrido en Chromium a 1123×638, 1280×800, 800×1280 y 375×740: reposo, foco, respuesta y reinicio.
- **Pendientes:**
  - [ ] Antes de producción, definir con el área legal de la marca la leyenda de prevención de riesgos: el artículo 57 del Reglamento de la Ley General de Salud en Materia de Publicidad la pide en la publicidad de productos de aseo, y el 10 regula su formato.

---

## 2026-12-17 · Alertas de seguridad y llave de Gemini (rama: `pin1000`)

- **Entregado:**
  - Las alertas pasaron a `safetyRules.js` y se evalúan antes que cualquier recomendación. Cubren autolesión, emergencia, mezcla y uso indebido.
  - Una emergencia remite al 911, sin ficha de producto ni cambio de QR. En modo voz, la alerta también se lee en pantalla.
  - «¿Cuánto Pinol mezclo con agua?» responde la dosis en lugar de una advertencia.
  - Al reiniciar se descartan la respuesta y el audio pendientes del visitante anterior.
  - El backend ya no imprime `GEMINI_API_KEY` en la consola.
- **Verificado con:**
  - `npm test` (295 de 295) y `npm run build` sin errores.
  - Recorrido en Chromium, en horizontal y vertical, con voz simulada: emergencia por texto y por voz, y reinicio.
  - Revisión adversarial (R3), dos pasadas: se corrigieron los bloqueantes de código y los importantes. Después de la segunda hubo más ajustes, verificados con pruebas propias pero sin una tercera pasada.
- **Decisiones rápidas:**
  - Ante la duda se alerta. Diluir en agua y usar Aroma Therapy con detergente son excepciones, solo si todas las palabras de la frase son conocidas.
- **Pendientes:**
  - [ ] Validación técnica y legal de los textos por parte de la marca.
  - [ ] Prueba con frases reales y voz en la tablet.

---

## 2026-12-17 · Pantalla sin header, reinicio a los 2 minutos y documentación (rama: `pin1000`)

- **Entregado:**
  - Se quitaron el header y el botón «Nueva consulta». El logo de Pinol quedó junto al título y el mosaico ocupa el espacio liberado.
  - El reinicio por inactividad pasó de 60 a 120 segundos y ahora limpia todo: también cierra las ventanas de tips y QR, y devuelve el QR al tip inicial.
  - El reinicio también funciona en modo voz. Antes se desactivaba, y la pantalla se quedaba ahí si el visitante se iba.
  - Si nadie ha usado la pantalla, ya no aparece el aviso.
  - Documentación de nivel L0: `README.md`, `COMO_CORRER.md`, esta bitácora y `backend/.env.example`. La propuesta de campaña se movió a la documentación privada.
- **Verificado con:**
  - `npm test` (4 de 4) y `npm run build` sin errores.
  - Recorrido en Chromium con reloj simulado, en 1280×800 y 800×1280: tips, QR, chat y voz vuelven al inicio; «Seguir explorando» conserva la sesión; la vista móvil no se reinicia. La voz se simuló.
  - Backend: instalación limpia, `/health` y validación de mensajes. No se probó con una llave real.
- **Decisiones rápidas:**
  - Se conserva el aviso de 10 segundos para no cortar a quien sigue leyendo.
  - Mover el puntero prolonga una sesión, pero no la inicia.
- **Pendientes:**
  - [ ] Probar en la tablet del exhibidor, con micrófono y ruido reales.
