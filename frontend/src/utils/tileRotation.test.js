import test from "node:test"
import assert from "node:assert/strict"
import { swapTiles } from "./tileRotation.js"

const ORDER = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"]

test("mueve exactamente dos parejas y no pierde ni repite azulejos", () => {
  for (let i = 0; i < 500; i += 1) {
    const next = swapTiles(ORDER)
    assert.deepEqual([...next].sort(), ORDER)
    assert.equal(next.filter((id, pos) => id !== ORDER[pos]).length, 4)
  }
})

test("no modifica el orden recibido", () => {
  const order = [...ORDER]
  swapTiles(order)
  assert.deepEqual(order, ORDER)
})

test("con menos de dos azulejos no hay cambio", () => {
  assert.deepEqual(swapTiles(["a"]), ["a"])
  assert.deepEqual(swapTiles([]), [])
})
