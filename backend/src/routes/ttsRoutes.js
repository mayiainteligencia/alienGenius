import { Router } from "express"

const router = Router()

// La llave de ElevenLabs vive solo aquí: el frontend nunca la ve
router.post("/", async (req, res) => {
  const key = process.env.ELEVENLABS_API_KEY
  const text = String(req.body?.text || "").trim().slice(0, 1000)
  if (!key) return res.status(500).json({ error: "Falta ELEVENLABS_API_KEY" })
  if (!text) return res.status(400).json({ error: "Texto vacío" })

  const voiceId = process.env.ELEVENLABS_VOICE_ID || "ojGau167OE7nUATM1xDa"
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
    })
    if (!r.ok) return res.status(502).json({ error: `ElevenLabs ${r.status}` })
    res.set("Content-Type", "audio/mpeg")
    res.send(Buffer.from(await r.arrayBuffer()))
  } catch {
    res.status(502).json({ error: "No se pudo contactar a ElevenLabs" })
  }
})

export default router
