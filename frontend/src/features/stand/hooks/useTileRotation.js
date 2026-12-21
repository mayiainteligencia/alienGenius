import { useEffect, useState } from "react"
import { swapTiles, TILE_SWAP_SECONDS } from "../../../utils/tileRotation"

// Alterna los azulejos todo el tiempo, también durante una sesión: en la demo se muestra
// el exhibidor mientras se usa. Solo se apaga si el dispositivo pide reducir animaciones.
// `previous` es el orden anterior: permite difuminar en cada lugar el azulejo que se va.
export const useTileRotation = (ids) => {
  const [rotation, setRotation] = useState({ order: ids, previous: ids, turn: 0 })

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const interval = setInterval(() => {
      setRotation(({ order, turn }) => ({
        order: swapTiles(order),
        previous: order,
        turn: turn + 1,
      }))
    }, TILE_SWAP_SECONDS * 1000)
    return () => clearInterval(interval)
  }, [])

  return rotation
}
