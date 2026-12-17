/**
 * Codificador QR ligero en JavaScript puro conforme a ISO/IEC 18004
 * Soporta Modo Byte (UTF-8) con Corrección de Errores Nivel L (Versiones 1 a 10, hasta 271 bytes).
 * Produce una matriz booleana 2D lista para renderizar en <svg> escaneable por cámaras móviles.
 */

// Tabla ISO 18004 Nivel L: [totalCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCw, group2Blocks, group2DataCw, alignCoords]
const VERSION_TABLE_L = [
  null,
  [26, 7, 1, 19, 0, 0, []],
  [44, 10, 1, 34, 0, 0, [6, 18]],
  [70, 15, 1, 55, 0, 0, [6, 22]],
  [100, 20, 1, 80, 0, 0, [6, 26]],
  [134, 26, 1, 108, 0, 0, [6, 30]],
  [172, 18, 2, 68, 0, 0, [6, 34]],
  [196, 20, 2, 78, 0, 0, [6, 22, 38]],
  [242, 24, 2, 97, 0, 0, [6, 24, 42]],
  [292, 30, 2, 116, 0, 0, [6, 26, 46]],
  [346, 18, 2, 68, 2, 69, [6, 28, 50]],
]

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)

;(() => {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]
  }
})()

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]])

const rsGeneratorPoly = (degree) => {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0)
    const root = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], root)
    }
    poly = next
  }
  return poly
}

const rsComputeRemainder = (data, ecCount) => {
  const gen = rsGeneratorPoly(ecCount)
  const rem = new Uint8Array(ecCount)
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0]
    rem.copyWithin(0, 1)
    rem[ecCount - 1] = 0
    for (let j = 0; j < ecCount; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor)
    }
  }
  return rem
}

const getFormatBits = (mask) => {
  // ECC Level L = 01
  const data = (0b01 << 3) | mask
  let rem = data << 10
  for (let i = 4; i >= 0; i--) {
    if ((rem >> (i + 10)) & 1) rem ^= 0x537 << i
  }
  return ((data << 10) | rem) ^ 0x5412
}

const getVersionBits = (version) => {
  let rem = version << 12
  for (let i = 5; i >= 0; i--) {
    if ((rem >> (i + 12)) & 1) rem ^= 0x1f25 << i
  }
  return (version << 12) | rem
}

const applyMaskCondition = (mask, r, c) => {
  switch (mask) {
    case 0: return (r + c) % 2 === 0
    case 1: return r % 2 === 0
    case 2: return c % 3 === 0
    case 3: return (r + c) % 3 === 0
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    default: return false
  }
}

const placeFinderPattern = (modules, isFunction, r, c, size) => {
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const y = r + dy
      const x = c + dx
      if (y < 0 || y >= size || x < 0 || x >= size) continue
      const inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6
      const onBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6
      const inInner = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
      modules[y][x] = inOuter && (onBorder || inInner)
      isFunction[y][x] = true
    }
  }
}

const placeAlignmentPattern = (modules, isFunction, centerR, centerC) => {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy))
      modules[centerR + dy][centerC + dx] = dist !== 1
      isFunction[centerR + dy][centerC + dx] = true
    }
  }
}

const drawFormatBits = (modules, isFunction, mask, size) => {
  const bits = getFormatBits(mask)
  // Primera copia alrededor del finder superior izquierdo: [row][col]
  for (let i = 0; i <= 5; i++) {
    modules[i][8] = ((bits >> i) & 1) === 1
    isFunction[i][8] = true
  }
  modules[7][8] = ((bits >> 6) & 1) === 1
  isFunction[7][8] = true
  modules[8][8] = ((bits >> 7) & 1) === 1
  isFunction[8][8] = true
  modules[8][7] = ((bits >> 8) & 1) === 1
  isFunction[8][7] = true
  for (let i = 9; i < 15; i++) {
    modules[8][14 - i] = ((bits >> i) & 1) === 1
    isFunction[8][14 - i] = true
  }

  // Segunda copia dividida: superior derecha (row=8) + inferior izquierda (col=8)
  for (let i = 0; i < 8; i++) {
    modules[8][size - 1 - i] = ((bits >> i) & 1) === 1
    isFunction[8][size - 1 - i] = true
  }
  for (let i = 8; i < 15; i++) {
    modules[size - 15 + i][8] = ((bits >> i) & 1) === 1
    isFunction[size - 15 + i][8] = true
  }
  modules[size - 8][8] = true
  isFunction[size - 8][8] = true
}

const computePenalty = (modules, size) => {
  let penalty = 0
  // Regla 1: 5+ módulos iguales consecutivos en fila o columna
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0]
    let runLen = 1
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++
        if (runLen === 5) penalty += 3
        else if (runLen > 5) penalty += 1
      } else {
        runColor = modules[r][c]
        runLen = 1
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c]
    let runLen = 1
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++
        if (runLen === 5) penalty += 3
        else if (runLen > 5) penalty += 1
      } else {
        runColor = modules[r][c]
        runLen = 1
      }
    }
  }
  // Regla 2: Bloques 2x2
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = modules[r][c]
      if (
        color === modules[r][c + 1] &&
        color === modules[r + 1][c] &&
        color === modules[r + 1][c + 1]
      ) {
        penalty += 3
      }
    }
  }
  return penalty
}

export const encodeQrMatrix = (text = "") => {
  const bytes = new TextEncoder().encode(text)

  let version = 1
  while (version <= 10) {
    const [, , g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_TABLE_L[version]
    const totalDataCodewords = g1Blocks * g1Data + g2Blocks * g2Data
    const lengthBits = version <= 9 ? 8 : 16
    const capacityBytes = Math.floor((totalDataCodewords * 8 - 4 - lengthBits) / 8)
    if (bytes.length <= capacityBytes) break
    version++
  }

  if (version > 10) {
    // Recorta de forma segura si excede 271 bytes
    return encodeQrMatrix(text.slice(0, 240))
  }

  const [totalCw, ecCwPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCoords] =
    VERSION_TABLE_L[version]
  const totalDataCw = g1Blocks * g1Data + g2Blocks * g2Data

  const bitBuffer = []
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bitBuffer.push((val >>> i) & 1)
    }
  }

  // Modo Byte = 0100
  pushBits(0b0100, 4)
  pushBits(bytes.length, version <= 9 ? 8 : 16)
  for (const b of bytes) pushBits(b, 8)

  // Terminador hasta 4 ceros
  const maxDataBits = totalDataCw * 8
  const terminatorLen = Math.min(4, maxDataBits - bitBuffer.length)
  pushBits(0, terminatorLen)

  while (bitBuffer.length % 8 !== 0) bitBuffer.push(0)

  const dataCodewords = new Uint8Array(totalDataCw)
  for (let i = 0; i < bitBuffer.length / 8; i++) {
    let byte = 0
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bitBuffer[i * 8 + b]
    dataCodewords[i] = byte
  }

  const padBytes = [0xec, 0x11]
  let padIdx = 0
  for (let i = bitBuffer.length / 8; i < totalDataCw; i++) {
    dataCodewords[i] = padBytes[padIdx % 2]
    padIdx++
  }

  // División en bloques y Reed-Solomon
  const dataBlocks = []
  const ecBlocks = []
  let offset = 0
  for (let i = 0; i < g1Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + g1Data)
    offset += g1Data
    dataBlocks.push(block)
    ecBlocks.push(rsComputeRemainder(block, ecCwPerBlock))
  }
  for (let i = 0; i < g2Blocks; i++) {
    const block = dataCodewords.slice(offset, offset + g2Data)
    offset += g2Data
    dataBlocks.push(block)
    ecBlocks.push(rsComputeRemainder(block, ecCwPerBlock))
  }

  const finalCodewords = []
  const maxBlockLen = Math.max(g1Data, g2Data)
  for (let i = 0; i < maxBlockLen; i++) {
    for (const b of dataBlocks) {
      if (i < b.length) finalCodewords.push(b[i])
    }
  }
  for (let i = 0; i < ecCwPerBlock; i++) {
    for (const ec of ecBlocks) {
      finalCodewords.push(ec[i])
    }
  }

  const size = version * 4 + 17
  const baseModules = Array.from({ length: size }, () => Array(size).fill(false))
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false))

  placeFinderPattern(baseModules, isFunction, 0, 0, size)
  placeFinderPattern(baseModules, isFunction, 0, size - 7, size)
  placeFinderPattern(baseModules, isFunction, size - 7, 0, size)

  // Patrones de sincronización (Timing)
  for (let i = 8; i < size - 8; i++) {
    baseModules[6][i] = i % 2 === 0
    isFunction[6][i] = true
    baseModules[i][6] = i % 2 === 0
    isFunction[i][6] = true
  }

  // Patrones de alineación
  for (let i = 0; i < alignCoords.length; i++) {
    for (let j = 0; j < alignCoords.length; j++) {
      const isCornerFinder =
        (i === 0 && j === 0) ||
        (i === 0 && j === alignCoords.length - 1) ||
        (i === alignCoords.length - 1 && j === 0)
      if (!isCornerFinder) {
        placeAlignmentPattern(baseModules, isFunction, alignCoords[i], alignCoords[j])
      }
    }
  }

  // Información de versión (V7+)
  if (version >= 7) {
    const vBits = getVersionBits(version)
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >> i) & 1) === 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      baseModules[b][a] = bit
      isFunction[b][a] = true
      baseModules[a][b] = bit
      isFunction[a][b] = true
    }
  }

  // Reserva temporal de bits de formato antes de colocar datos
  drawFormatBits(baseModules, isFunction, 0, size)

  // Colocación zigzag de codewords
  let bitIdx = 0
  const totalBits = totalCw * 8
  let upward = true
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert
      for (let j = 0; j < 2; j++) {
        const c = right - j
        if (!isFunction[r][c]) {
          let dark = false
          if (bitIdx < totalBits) {
            const cw = finalCodewords[bitIdx >>> 3]
            dark = ((cw >>> (7 - (bitIdx & 7))) & 1) === 1
            bitIdx++
          }
          baseModules[r][c] = dark
        }
      }
    }
    upward = !upward
  }

  // Selección de la mejor máscara (0..7)
  let bestMask = 0
  let bestPenalty = Infinity
  let bestMatrix = null

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseModules.map((row, r) =>
      row.map((val, c) => (!isFunction[r][c] && applyMaskCondition(mask, r, c) ? !val : val))
    )
    drawFormatBits(candidate, isFunction, mask, size)
    const p = computePenalty(candidate, size)
    if (p < bestPenalty) {
      bestPenalty = p
      bestMask = mask
      bestMatrix = candidate
    }
  }

  return { matrix: bestMatrix, size, version, mask: bestMask }
}
