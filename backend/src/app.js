import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import chatRoutes from "./routes/chatRoutes.js"
import ttsRoutes from "./routes/ttsRoutes.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || "http://localhost:5173",
  methods: ["POST"],
}))

app.use(express.json())

app.use("/api/chat", chatRoutes)
app.use("/api/tts", ttsRoutes)

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "AIEn Genius API" })
})

app.listen(PORT, () => {
  console.log(`🚀 AIEn Genius backend corriendo en http://localhost:${PORT}`)
})
