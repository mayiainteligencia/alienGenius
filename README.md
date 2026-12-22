# alienGenius · rama `pin1000`

Maqueta web para una tablet en un exhibidor de tienda. El visitante toca un espacio del hogar o pregunta por texto o voz, y recibe el producto Pinol sugerido, la dosis y un código QR para llevarse el tip al celular.

**Nivel:** L0, demo. **Última revisión:** 2026-12-22.

## Qué es real y qué es maqueta

| Módulo o pantalla | Estado | De dónde salen los datos |
|---|---|---|
| Mosaico de 11 espacios con sus tips | Datos de muestra | `frontend/src/data/pinolCatalog.js`; textos, dosis y números de uso sin validar por la marca |
| Movimiento del mosaico | Real | Cada 25 segundos dos parejas de azulejos cambian de lugar, también mientras alguien usa la pantalla; no se mueve si el dispositivo pide reducir animaciones (`frontend/src/utils/tileRotation.js`) |
| Asistente por texto | Real, con reglas fijas y sin IA | `pinolAdvisorEngine.js`: busca palabras clave y devuelve respuestas escritas a mano. Si la pregunta nueva solo completa la anterior («es de madera»), las une |
| Tono de las respuestas | Real; frases sin validar por la marca | `replyTone.js`: abre reaccionando a lo que contó la persona («¡Qué gusto que tengas un perrito!») y cierra con una frase ligera del producto. Siempre la misma respuesta para la misma pregunta. Las alertas de seguridad no lo usan |
| Color por producto | Real | Los botones toman el color del producto recomendado; el fondo sigue blanco, con sus orbes, puntos y partículas teñidos de ese color y un velo tenue arriba. La ficha del producto, el mosaico y los contenedores del chat brillan con su color, salvo junto a una alerta o la invitación a dar más detalle (`data/productThemes.js`, `utils/productTheme.js`). Una alerta, la invitación a dar más detalle o el reinicio regresan al verde |
| Alertas de seguridad | Reales, con reglas fijas; textos sin validar por la marca | `safetyRules.js`, se evalúa antes que cualquier recomendación |
| Modo voz (`es-MX`) | Real; depende del navegador | El botón del micrófono abre una conversación hablada: el navegador reconoce la pregunta (Web Speech API) y la respuesta se lee en voz alta |
| Botón de bocina | Real | A la izquierda del campo de texto. Encendido, también se leen las respuestas a preguntas escritas; apagado, que es como empieza, quedan en silencio |
| Voz de las respuestas | Real; necesita `backend/` y una llave de ElevenLabs. Falta probarla con la llave | El navegador pide el audio a `POST /api/tts` y el backend lo genera con ElevenLabs. Si el backend, la llave o la red fallan, lee la voz del navegador (`useSpeech.js`) |
| Vista de teléfono | Real | La misma dirección, en tamaño de teléfono, muestra solo el asistente. Al conversar, el robot grande se recoge y queda como ícono animado de las respuestas; su lugar lo ocupa una tira de espacios que se desliza sola; con la primera recomendación, una franja del producto que brilla con su color (`PhoneShowcase.jsx`). La caja del chat es semitransparente y deja ver levemente las partículas animadas del fondo. Mientras se escribe, la vista se ajusta al teclado y esa tira o franja se ocultan (`useKeyboardViewport.js`). La pantalla puede rotar: bloquearla queda pendiente |
| Código QR y vista móvil | Real | El QR se genera en el navegador y abre `?modo=movil&uso=<id>` en la misma dirección |
| Reinicio por inactividad | Real | `sessionTimer.js` y `useCampaignState.js` |
| Chat con Gemini | Existe en el backend, pero **el frontend no lo llama** | `POST /api/chat/message` en `backend/` |

No hay base de datos, inicio de sesión ni analítica. La app no guarda las conversaciones. Con la voz encendida, el texto de cada respuesta se envía a ElevenLabs; la pregunta del visitante no se le envía, aunque el navegador puede mandar el audio del micrófono a su propio servicio para reconocerlo.

## Reinicio para el siguiente visitante

No hay botón para reiniciar: la pantalla vuelve sola al inicio tras **2 minutos sin interacción**.

- A los 110 segundos aparece un aviso con cuenta regresiva y el botón «Seguir explorando».
- A los 120 segundos se borra la conversación, se cierran las ventanas de tips y QR, se apagan el modo voz y la bocina, y el QR vuelve al tip inicial.
- Cada toque, tecla, desplazamiento o consulta por voz reinicia la cuenta.
- Si nadie ha usado la pantalla, no hay aviso ni reinicio.
- En un teléfono no hay reinicio, ni en la vista del asistente ni en la del QR, porque es el equipo del visitante.

Los tiempos se cambian en `frontend/src/utils/sessionTimer.js`.

## Alertas de seguridad

Cada mensaje pasa primero por `frontend/src/features/chat/services/safetyRules.js`, en este orden:

1. **Autolesión:** da el teléfono de la Línea de la Vida y el 911.
2. **Emergencia** (ingestión, inhalación, contacto): remite al 911 y a la etiqueta, sin recomendar productos.
3. **Fuego, humo o gas:** pide no aplicar ningún producto, ventilar, salir y llamar al 911.
4. **Mezcla** con cloro, amoniaco, ácidos u otros limpiadores: advierte y da la dosis solo con agua.
5. **Uso indebido** en alimentos, agua para beber, personas o animales: advierte.

Además, si un mensaje menciona a una persona o un animal junto con Pinol y no habla de limpiar, también advierte.

El tono amable (`replyTone.js`) nunca se aplica a una alerta. Tampoco a temas delicados que las reglas no cubren (una mascota enferma, alguien herido, sangre). Después de una autolesión o una emergencia, las respuestas siguientes recuerdan a dónde llamar, sin bromas ni color, y si la pregunta nueva junto con la anterior describe un riesgo se repite la alerta. Las cortesías como «hola» o «gracias» no se unen con la pregunta anterior, porque pueden venir del siguiente visitante. En modo voz, la alerta aparece escrita. El chat ya no muestra un aviso fijo de seguridad; antes de producción hay que definir esa leyenda (ver pendientes de `CHANGELOG_DEV.md`). Ante la duda, las reglas alertan. Para corregir una frase, primero agrégala a `safetyRules.test.js`.

## Cómo correrlo y verificarlo

Los pasos están en [COMO_CORRER.md](COMO_CORRER.md). En resumen, desde `frontend/`: `npm ci` y `npm run dev`. El backend solo hace falta para la voz de ElevenLabs. Para verificar, `npm test` y `npm run build`.

## Estructura

```text
frontend/                      React 18 + Vite 5 (JavaScript)
  public/images/               Logo, fotos de espacios y botellas
  src/app/App.jsx              Une el chat, la campaña y el reinicio
  src/hooks/useCampaignState.js  Espacio y tip activos, reinicio de sesión
  src/utils/sessionTimer.js    Regla de los 2 minutos, con pruebas
  src/utils/qrEncoder.js       Generador del QR
  src/utils/tileRotation.js    Intercambio de azulejos del mosaico, con pruebas
  src/utils/productTheme.js    Color del producto del que se habla, con pruebas
  src/data/pinolCatalog.js     Productos, espacios y tips
  src/data/productThemes.js    Colores de cada producto
  src/features/stand/          Pantalla del exhibidor y vista móvil
                               (hooks/useTileRotation.js mueve el mosaico)
  src/features/chat/           Chat, voz (hooks/useSpeech.js), reglas de seguridad y recomendaciones
                               (services/replyTone.js da el tono; components/PhoneShowcase.jsx
                               es la tira de espacios y la franja del teléfono)
  vite.config.js               En desarrollo, pasa /api al backend (puerto 3001)
backend/                       Node + Express
  src/app.js                   Servidor, GET /health
  src/routes/ttsRoutes.js      POST /api/tts: voz de ElevenLabs
  src/routes/chatRoutes.js     POST /api/chat/message: Gemini (sin conectar)
```

## Deuda conocida

1. **Las alertas dependen de palabras clave y no pueden cubrir todas las formas de decir algo.** En una muestra de frases nuevas (2026-12-17) alertaron en 21 de 25 riesgos, y de más en 1 de 25 preguntas normales; las 4 omitidas ya se corrigieron, pero habrá otras. Antes de usarse con público, la marca debe validar los textos y hay que probar con frases reales de visitantes.
2. El chat con Gemini no usa estas reglas. Si se conecta, deben evaluarse antes de llamar al modelo.
3. Las recomendaciones tienen pruebas solo de los casos de ejemplo (`pinolAdvisorEngine.test.js`): el tono, el contexto de la pregunta anterior y que las alertas no lleven frases ligeras. Las demás reglas de palabras clave no.
4. La app necesita internet para las fuentes de Google y, según el navegador, para reconocer la voz; también para la voz de ElevenLabs. No hay modo sin conexión.
5. `StandKioskExperience.css` conserva estilos `.attract-*` de una pantalla de reposo que ya no existe.
6. `frontend/src/assets/alienGenius.png` tiene una errata en el subtítulo del logo, y `alienLogo.png` pesa 5 MB aunque solo se usa como ícono de la pestaña.
7. El mosaico se mueve aunque alguien lo esté usando, así que un azulejo puede cambiar de lugar justo cuando alguien va a tocarlo. Hay que decidirlo antes del piloto (ver pendientes de `CHANGELOG_DEV.md`).
8. Los decorados que en pinol.com.mx entran desde los bordes (cocos, naranjas, flores) aún no existen: hoy solo cambian los colores.
9. **`POST /api/tts` no tiene límite de uso ni autenticación.** Corta el texto a 1,000 caracteres, pero lee cualquier texto que reciba, y CORS no detiene llamadas hechas fuera de un navegador. Publicado así, cualquiera podría gastar los créditos de ElevenLabs. Hay que limitarlo antes de publicar el backend.
10. Si `/api/tts` contesta 200 con algo que no es audio (por ejemplo, un hosting estático que devuelve `index.html` en cualquier ruta), la respuesta se lee **dos veces** con la voz del navegador (`useSpeech.js`: `onerror` y el `catch` de `play()` se disparan juntos).
11. La petición de voz no tiene tiempo límite: si ElevenLabs tarda, la respuesta queda en silencio hasta que conteste o falle. Además, cada audio queda en memoria hasta recargar la página (falta `URL.revokeObjectURL`), algo que importa en un exhibidor encendido todo el día.
12. La voz no tiene pruebas automatizadas.

La bitácora de cambios está en [CHANGELOG_DEV.md](CHANGELOG_DEV.md).
