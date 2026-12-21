import { useState } from "react"
import { ALL_PINOL_CASES, PINOL_SPACES } from "../../../data/pinolCatalog"
import "./PhoneShowcase.css"

// Tira de los 11 espacios que se desliza sola, como el mosaico de la tablet.
// Al tocar un espacio, sus tips aparecen como sugerencias del chat y la tira se queda quieta.
function SpacesStrip({ selectedSpaceId, onSelectSpace }) {
  const [touching, setTouching] = useState(false)
  const paused = touching || Boolean(selectedSpaceId)
  // La lista va dos veces para que el bucle no tenga corte; la copia no se anuncia
  const loop = [...PINOL_SPACES, ...PINOL_SPACES]

  return (
    <div
      className={`spaces-strip ${paused ? "spaces-strip--paused" : ""}`}
      onPointerDown={() => setTouching(true)}
      onPointerLeave={() => setTouching(false)}
      onPointerCancel={() => setTouching(false)}
      role="region"
      aria-label="Espacios del hogar"
    >
      <div className="spaces-strip__track">
        {loop.map((space, i) => {
          const isCopy = i >= PINOL_SPACES.length
          return (
            <button
              key={`${space.id}-${i}`}
              type="button"
              className={`spaces-strip__card ${
                space.id === selectedSpaceId ? "spaces-strip__card--active" : ""
              }`}
              onClick={() => onSelectSpace(space)}
              aria-hidden={isCopy || undefined}
              tabIndex={isCopy ? -1 : undefined}
            >
              <img src={space.image} alt="" loading="lazy" />
              <span>{space.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// Franja del producto recomendado, con su color (variables del tema en el contenedor)
function ProductHeroBand({ product, useId }) {
  const useCase = ALL_PINOL_CASES.find((c) => c.id === useId)

  return (
    <div className="product-band">
      <div className="product-band__text">
        {useCase && <span className="product-band__kicker">USO {useCase.useNumber}</span>}
        <strong className="product-band__name">{product.name}</strong>
        <p className="product-band__tagline">{product.tagline}</p>
      </div>
      <img src={product.image} alt="" className="product-band__bottle" />
    </div>
  )
}

export default function PhoneShowcase({ product, useId, selectedSpaceId, onSelectSpace }) {
  return product ? (
    <ProductHeroBand key={product.id} product={product} useId={useId} />
  ) : (
    <SpacesStrip selectedSpaceId={selectedSpaceId} onSelectSpace={onSelectSpace} />
  )
}
