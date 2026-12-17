import { useEffect, useState } from "react"

// Teléfono en vertical o acostado. La tablet del exhibidor queda fuera en ambas posiciones.
const PHONE_QUERY = "(max-width: 599px), (max-width: 950px) and (max-height: 480px)"

export const useIsPhone = () => {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches)

  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY)
    const update = () => setIsPhone(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  return isPhone
}
