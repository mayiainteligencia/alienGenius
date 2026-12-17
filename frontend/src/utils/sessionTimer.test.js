import test from "node:test"
import assert from "node:assert/strict"
import { getSessionStatus, SESSION_PHASES } from "./sessionTimer.js"

const START = 1_000_000
const statusAfter = (seconds, hasSession = true) =>
  getSessionStatus({ hasSession, lastActivityAt: START, now: START + seconds * 1000 })

test("sin interacción previa nunca avisa ni vence", () => {
  assert.equal(statusAfter(0, false).phase, SESSION_PHASES.RESTING)
  assert.equal(statusAfter(3600, false).phase, SESSION_PHASES.RESTING)
})

test("la sesión sigue activa hasta los 109 segundos", () => {
  assert.equal(statusAfter(0).phase, SESSION_PHASES.ACTIVE)
  assert.equal(statusAfter(60).phase, SESSION_PHASES.ACTIVE)
  assert.equal(statusAfter(109).phase, SESSION_PHASES.ACTIVE)
})

test("avisa durante los últimos 10 segundos", () => {
  assert.deepEqual(statusAfter(110), { phase: SESSION_PHASES.WARNING, remaining: 10 })
  assert.deepEqual(statusAfter(119), { phase: SESSION_PHASES.WARNING, remaining: 1 })
})

test("vence a los 120 segundos y también si el reloj llega tarde", () => {
  assert.deepEqual(statusAfter(120), { phase: SESSION_PHASES.EXPIRED, remaining: 0 })
  assert.deepEqual(statusAfter(900), { phase: SESSION_PHASES.EXPIRED, remaining: 0 })
})
