# Cómo correr alienGenius (`pin1000`)

## 1. Requisitos

- Node.js 20 o posterior y npm. Se verificó con Node 26.14.
- Chrome o Edge para probar la voz. Si el navegador no reconoce voz, el botón del micrófono no aparece.

## 2. Frontend (suficiente para la demo con la voz del navegador)

```bash
cd frontend
npm ci
npm run dev          # http://localhost:5173
```

En desarrollo no necesita variables de entorno: Vite pasa `/api` a `http://localhost:3001`. Si el backend no está corriendo, la terminal muestra un error de proxy al leer una respuesta y la app usa la voz del navegador.

Al publicar, el frontend busca `/api/tts` en su misma dirección. Si el backend vive en otra, define `VITE_API_URL` (sin diagonal final) antes de `npm run build`, y pon la dirección del frontend en `ALLOWED_ORIGIN` del backend.

### Probar en una tablet o escanear el QR

El QR usa la dirección con la que se abrió la página; si es `localhost`, el teléfono no podrá abrirlo. En la misma red Wi-Fi:

```bash
npm run dev -- --host
```

Abre en la tablet la dirección «Network» que muestra Vite. El navegador solo permite el micrófono en `localhost` o con HTTPS, así que por esa dirección no podrás hablarle, aunque la bocina sí aparece y puede leer las respuestas. Para probar micrófono y QR juntos hay que publicar la app con HTTPS.

## 3. Backend (opcional: voz de ElevenLabs)

```bash
cd backend
npm ci
cp .env.example .env
npm run dev          # http://localhost:3001
```

| Variable | Requerida | Para qué sirve |
|---|:---:|---|
| `ELEVENLABS_API_KEY` | Solo para la voz de ElevenLabs | Sin ella, `/api/tts` responde error 500 y la app usa la voz del navegador |
| `ELEVENLABS_VOICE_ID` | No | Voz que se usa; tiene un valor por defecto |
| `GEMINI_API_KEY` | No | Llave de Gemini para `/api/chat/message`, que el frontend todavía no usa. Sin ella, esa ruta responde error 500 |
| `PORT` | No | Puerto; por defecto, 3001 |
| `ALLOWED_ORIGIN` | No | Origen permitido por CORS; por defecto, `http://localhost:5173` |

```bash
curl http://localhost:3001/health

# Con llave: guarda el audio y consume créditos de ElevenLabs. Sin llave: responde {"error":"Falta ELEVENLABS_API_KEY"}
curl -X POST http://localhost:3001/api/tts -H 'Content-Type: application/json' -d '{"text":"Hola"}' -o prueba.mp3
```

## 4. Verificación

```bash
cd frontend
npm test             # alertas, reinicio a los 2 minutos, mosaico, tono de las respuestas y color por producto
npm run build
```

Revisión manual:

1. Abre la página y espera más de 2 minutos sin tocarla: no debe aparecer ningún aviso.
2. Abre un espacio, pregunta algo y deja de tocar: el aviso sale a los 110 segundos y la pantalla inicial vuelve a los 120.
3. Repite con el QR ampliado y con el modo voz activo.
4. Escribe «mi hijo se tomó pinol»: debe remitir al 911, sin recomendar un producto.
5. Durante el aviso de reinicio, toca «Seguir explorando»: la conversación se conserva.
6. Abre un espacio y espera 25 segundos: el mosaico sigue cambiando de lugar.
7. Escribe «Se llenó de grasa mi estufa»: la página y los botones se vuelven naranjas. Después escribe «¿Puedo mezclar Pinol con cloro?»: regresa el verde.
8. Escribe «Tengo un perro y ensució el tapete»: la respuesta abre con «¡Qué gusto que tengas un perrito!» y recomienda Pinol El Original.
9. Abre la página en tamaño de teléfono (por ejemplo, 390 × 844 en las herramientas del navegador) y toca el campo de texto: el robot grande se recoge, queda como ícono de las respuestas y aparece la tira de espacios. Toca «Cocina»: las sugerencias cambian a sus tips. Al recibir una recomendación, la tira cambia por la franja del producto.
10. Escribe una pregunta con la bocina apagada: la respuesta no suena. Enciéndela y escribe otra: se lee en voz alta. Apágala durante la lectura: se calla.
11. Con el backend apagado, repite el paso anterior: se oye la voz del navegador.

## 5. Errores comunes

- **No aparece el micrófono:** el navegador no soporta reconocimiento de voz. Usa Chrome o Edge. La bocina sí aparece.
- **Se oye la voz del navegador y no la de ElevenLabs:** revisa que el backend esté corriendo y que `backend/.env` tenga `ELEVENLABS_API_KEY`. Reinicia el backend después de cambiarla.
- **La respuesta se lee dos veces:** `/api/tts` está devolviendo una página en lugar de audio. Revisa que esa ruta llegue al backend.
- **El micrófono no escucha:** revisa el permiso del navegador y que la página esté en `localhost` o HTTPS.
- **El celular no abre el QR:** la página se abrió como `localhost`. Sigue el paso «Probar en una tablet».
