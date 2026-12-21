import { resolvePinolConsultation } from "./pinolAdvisorEngine"

export const getBotConsultation = async (userMessage, { previousMessage = "" } = {}) => {
  // Latencia natural breve para lucir las animaciones del robot 3D (THINKING -> WORKING -> SUCCESS)
  await new Promise((resolve) => setTimeout(resolve, 680))
  return resolvePinolConsultation(userMessage, { previousMessage })
}

export const getBotResponse = async (userMessage) => {
  const result = await getBotConsultation(userMessage)
  return result.reply
}

export const createMessage = (role, text, meta = {}) => ({
  id: Date.now() + Math.random(),
  role,
  text,
  time: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
  ...meta,
})
