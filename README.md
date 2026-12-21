# alienGenius · rama `pin1000`

Maqueta web para una tablet en un exhibidor de tienda. El visitante toca un espacio del hogar o pregunta por texto o voz, y recibe el producto Pinol sugerido, la dosis y un código QR para llevarse el tip al celular.

**Nivel:** L0, demo. **Última revisión:** 2026-12-21.

## Qué es real y qué es maqueta

| Módulo o pantalla | Estado | De dónde salen los datos |
|---|---|---|
| Mosaico de 11 espacios con sus tips | Datos de muestra | `frontend/src/data/pinolCatalog.js`; textos, dosis y números de uso sin validar por la marca |
| Movimiento del mosaico | Real | Cada 25 segundos dos parejas de azulejos cambian de lugar, también mientras alguien usa la pantalla; no se mueve si el dispositivo pide reducir animaciones (`frontend/src/utils/tileRotation.js`) |
| Asistente por texto | Real, con reglas fijas y sin IA | `pinolAdvisorEngine.js`: busca palabras clave y devuelve respuestas escritas a mano |
| Alertas de seguridad | Reales, con reglas fijas; textos sin validar por la marca | `safetyRules.js`, se evalúa antes que cualquier recomendación |
| Modo voz (`es-MX`) | Real; depende del navegador | Web Speech API |
| Vista de teléfono | Real | La misma dirección, en tamaño de teléfono, muestra solo el asistente |
| Código QR y vista móvil | Real | El QR se genera en el navegador y abre `?modo=movil&uso=<id>` en la misma dirección |
| Reinicio por inactividad | Real | `sessionTimer.js` y `useCampaignState.js` |
| Backend con Gemini | Existe, pero **el frontend no lo llama** | `backend/` |

No hay base de datos, inicio de sesión ni analítica. La app no guarda las conversaciones.

## Reinicio para el siguiente visitante

No hay botón para reiniciar: la pantalla vuelve sola al inicio tras **2 minutos sin interacción**.

- A los 110 segundos aparece un aviso con cuenta regresiva y el botón «Seguir explorando».
- A los 120 segundos se borra la conversación, se cierran las ventanas de tips y QR, se apaga el modo voz y el QR vuelve al tip inicial.
- Cada toque, tecla, desplazamiento o consulta por voz reinicia la cuenta.
- Si nadie ha usado la pantalla, no hay aviso ni reinicio.
- En un teléfono no hay reinicio, ni en la vista del asistente ni en la del QR, porque es el equipo del visitante.

Los tiempos se cambian en `frontend/src/utils/sessionTimer.js`.

## Alertas de seguridad

Cada mensaje pasa primero por `frontend/src/features/chat/services/safetyRules.js`, en este orden:

1. **Autolesión:** da el teléfono de la Línea de la Vida y el 911.
2. **Emergencia** (ingestión, inhalación, contacto): remite al 911 y a la etiqueta, sin recomendar productos.
3. **Mezcla** con cloro, amoniaco, ácidos u otros limpiadores: advierte y da la dosis solo con agua.
4. **Uso indebido** en alimentos, agua para beber, personas o animales: advierte.

Además, si un mensaje menciona a una persona o un animal junto con Pinol y no habla de limpiar, también advierte. En modo voz, la alerta aparece escrita. El chat ya no muestra un aviso fijo de seguridad; antes de producción hay que definir esa leyenda (ver pendientes de `CHANGELOG_DEV.md`). Ante la duda, las reglas alertan. Para corregir una frase, primero agrégala a `safetyRules.test.js`.

## Cómo correrlo y verificarlo

Los pasos están en [COMO_CORRER.md](COMO_CORRER.md). En resumen, desde `frontend/`: `npm ci` y `npm run dev`. Para verificar, `npm test` y `npm run build`.

## Estructura

```text
frontend/                      React 18 + Vite 5 (JavaScript)
  public/images/               Logo, fotos de espacios y botellas
  src/app/App.jsx              Une el chat, la campaña y el reinicio
  src/hooks/useCampaignState.js  Espacio y tip activos, reinicio de sesión
  src/utils/sessionTimer.js    Regla de los 2 minutos, con pruebas
  src/utils/qrEncoder.js       Generador del QR
  src/utils/tileRotation.js    Intercambio de azulejos del mosaico, con pruebas
  src/data/pinolCatalog.js     Productos, espacios y tips
  src/features/stand/          Pantalla del exhibidor y vista móvil
                               (hooks/useTileRotation.js mueve el mosaico)
  src/features/chat/           Chat, voz, reglas de seguridad y recomendaciones
backend/                       Node + Express + Gemini (sin conectar)
  src/app.js                   Servidor, GET /health
  src/routes/chatRoutes.js     POST /api/chat/message
```

## Deuda conocida

1. **Las alertas dependen de palabras clave y no pueden cubrir todas las formas de decir algo.** En una muestra de frases nuevas (2026-12-17) alertaron en 21 de 25 riesgos, y de más en 1 de 25 preguntas normales; las 4 omitidas ya se corrigieron, pero habrá otras. Antes de usarse con público, la marca debe validar los textos y hay que probar con frases reales de visitantes.
2. El backend con Gemini no usa estas reglas. Si se conecta, deben evaluarse antes de llamar al modelo.
3. Las recomendaciones de producto no tienen pruebas; solo las alertas, el reinicio y el intercambio del mosaico.
4. La app necesita internet para las fuentes de Google y, según el navegador, para reconocer la voz. No hay modo sin conexión.
5. `StandKioskExperience.css` conserva estilos `.attract-*` de una pantalla de reposo que ya no existe.
6. `frontend/src/assets/alienGenius.png` tiene una errata en el subtítulo del logo, y `alienLogo.png` pesa 5 MB aunque solo se usa como ícono de la pestaña.
7. El mosaico se mueve aunque alguien lo esté usando, así que un azulejo puede cambiar de lugar justo cuando alguien va a tocarlo. Hay que decidirlo antes del piloto (ver pendientes de `CHANGELOG_DEV.md`).

La bitácora de cambios está en [CHANGELOG_DEV.md](CHANGELOG_DEV.md).
