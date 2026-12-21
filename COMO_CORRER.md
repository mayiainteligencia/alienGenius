# Cómo correr alienGenius (`pin1000`)

## 1. Requisitos

- Node.js 20 o posterior y npm. Se verificó con Node 26.14.
- Chrome o Edge para probar la voz. Si el navegador no reconoce voz, el botón del micrófono no aparece.

## 2. Frontend (lo único que necesita la demo)

```bash
cd frontend
npm ci
npm run dev          # http://localhost:5173
```

No usa variables de entorno.

### Probar en una tablet o escanear el QR

El QR usa la dirección con la que se abrió la página; si es `localhost`, el teléfono no podrá abrirlo. En la misma red Wi-Fi:

```bash
npm run dev -- --host
```

Abre en la tablet la dirección «Network» que muestra Vite. El navegador solo permite el micrófono en `localhost` o con HTTPS, así que por esa dirección la voz no funcionará. Para probar voz y QR juntos hay que publicar la app con HTTPS.

## 3. Backend (opcional, sin conectar al frontend)

```bash
cd backend
npm ci
cp .env.example .env
npm run dev          # http://localhost:3001
```

| Variable | Requerida | Para qué sirve |
|---|:---:|---|
| `GEMINI_API_KEY` | Solo para el chat | Llave de Gemini. Sin ella el servidor arranca, pero el chat responde error 500 |
| `PORT` | No | Puerto; por defecto, 3001 |
| `ALLOWED_ORIGIN` | No | Origen permitido por CORS; por defecto, `http://localhost:5173` |

```bash
curl http://localhost:3001/health
```

## 4. Verificación

```bash
cd frontend
npm test             # alertas de seguridad, reinicio a los 2 minutos e intercambio del mosaico
npm run build
```

Revisión manual:

1. Abre la página y espera más de 2 minutos sin tocarla: no debe aparecer ningún aviso.
2. Abre un espacio, pregunta algo y deja de tocar: el aviso sale a los 110 segundos y la pantalla inicial vuelve a los 120.
3. Repite con el QR ampliado y con el modo voz activo.
4. Escribe «mi hijo se tomó pinol»: debe remitir al 911, sin recomendar un producto.
5. Durante el aviso de reinicio, toca «Seguir explorando»: la conversación se conserva.
6. Abre un espacio y espera 25 segundos: el mosaico sigue cambiando de lugar.

## 5. Errores comunes

- **No aparece el micrófono:** el navegador no soporta reconocimiento de voz. Usa Chrome o Edge.
- **El micrófono no escucha:** revisa el permiso del navegador y que la página esté en `localhost` o HTTPS.
- **El celular no abre el QR:** la página se abrió como `localhost`. Sigue el paso «Probar en una tablet».
