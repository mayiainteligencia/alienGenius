import { useEffect } from "react"

// En el teléfono, el teclado tapa la parte de abajo y el navegador recorre la página hacia
// arriba para mostrar el campo de texto; al cerrar el teclado no la regresa. Aquí la vista
// toma el alto de lo que de verdad se ve (visualViewport) en `--phone-height` y la página
// vuelve arriba cada vez que el teclado se abre o se cierra. Con el teclado abierto marca la
// vista con `data-keyboard` (el CSS oculta la tarjeta de arriba para dar espacio al chat).

// El teclado se da por abierto si el alto visible baja más de esto respecto al de sin teclado
const KEYBOARD_MIN_HEIGHT = 150

export const useKeyboardViewport = (ref) => {
  useEffect(() => {
    const viewport = window.visualViewport
    const el = ref.current
    if (!viewport || !el) return undefined

    let frame = 0
    let timer = 0
    // Alto sin teclado: el mayor visto con el ancho actual (al rotar, se vuelve a medir)
    let fullHeight = 0
    let fullWidth = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (Math.round(viewport.width) !== fullWidth) {
          fullWidth = Math.round(viewport.width)
          fullHeight = 0
        }
        fullHeight = Math.max(fullHeight, viewport.height)
        el.toggleAttribute("data-keyboard", fullHeight - viewport.height > KEYBOARD_MIN_HEIGHT)
        el.style.setProperty("--phone-height", `${Math.round(viewport.height)}px`)
        // Si la persona hizo zoom con los dedos, no le movemos la página
        if (viewport.scale <= 1.01) window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      })
    }
    // Al dejar de escribir, algunos navegadores avisan el cambio de tamaño hasta que el
    // teclado termina de cerrarse: se vuelve a medir un momento después
    const afterBlur = () => {
      clearTimeout(timer)
      timer = setTimeout(update, 150)
    }

    update()
    viewport.addEventListener("resize", update)
    document.addEventListener("focusout", afterBlur)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      viewport.removeEventListener("resize", update)
      document.removeEventListener("focusout", afterBlur)
      el.removeAttribute("data-keyboard")
    }
  }, [ref])
}
