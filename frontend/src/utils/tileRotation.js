// Movimiento del mosaico en reposo: cada cierto tiempo, dos parejas de azulejos cambian de lugar con un difuminado.
export const TILE_SWAP_SECONDS = 25
export const TILE_SWAP_PAIRS = 2

// Devuelve un orden nuevo; cada azulejo participa a lo mucho en un intercambio
export const swapTiles = (order, pairs = TILE_SWAP_PAIRS, random = Math.random) => {
  const next = [...order]
  const available = order.map((_, i) => i)
  const take = () => available.splice(Math.floor(random() * available.length), 1)[0]

  for (let n = 0; n < pairs && available.length >= 2; n += 1) {
    const a = take()
    const b = take()
    ;[next[a], next[b]] = [next[b], next[a]]
  }
  return next
}
