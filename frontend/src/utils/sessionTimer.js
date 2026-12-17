// Regla de reinicio del exhibidor: sin interacción durante 2 minutos, la pantalla
// vuelve al inicio para el siguiente visitante.
export const SESSION_LIMIT_SECONDS = 120
export const SESSION_WARNING_SECONDS = 10

export const SESSION_PHASES = {
  RESTING: "resting", // nadie ha interactuado: no hay nada que reiniciar
  ACTIVE: "active",
  WARNING: "warning",
  EXPIRED: "expired",
}

export const getSessionStatus = ({ hasSession, lastActivityAt, now }) => {
  if (!hasSession) return { phase: SESSION_PHASES.RESTING, remaining: null }

  const elapsedSeconds = Math.floor((now - lastActivityAt) / 1000)
  const remaining = Math.max(0, SESSION_LIMIT_SECONDS - elapsedSeconds)

  if (remaining === 0) return { phase: SESSION_PHASES.EXPIRED, remaining }
  if (remaining <= SESSION_WARNING_SECONDS) return { phase: SESSION_PHASES.WARNING, remaining }
  return { phase: SESSION_PHASES.ACTIVE, remaining }
}
