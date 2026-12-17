import { useEffect, useState } from "react"
import { swapTiles, TILE_SWAP_SECONDS } from "../../../utils/tileRotation"

// Alterna los azulejos mientras `paused` sea falso. Se detiene durante una sesión para que
// ningún azulejo cambie justo cuando alguien va a tocarlo.
// `previous` es el orden anterior: permite difuminar en cada lugar el azulejo que se va.
export const useTileRotation = (ids, paused) => {
  const [rotation, setRotation] = useState({ order: ids, previous: ids, turn: 0 })

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const interval = setInterval(() => {
      setRotation(({ order, turn }) => ({
        order: swapTiles(order),
        previous: order,
        turn: turn + 1,
      }))
    }, TILE_SWAP_SECONDS * 1000)
    return () => clearInterval(interval)
  }, [paused])

  return rotation
}
