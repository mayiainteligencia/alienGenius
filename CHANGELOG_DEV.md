# Bitácora de desarrollo: alienGenius

> Lo más reciente va arriba. El repositorio es público: no incluir datos del cliente ni llaves.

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
