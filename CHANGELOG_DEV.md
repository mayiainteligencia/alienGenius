# Bitácora de desarrollo: alienGenius

> Lo más reciente va arriba. El repositorio es público: no incluir datos del cliente ni llaves.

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
