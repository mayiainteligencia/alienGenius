import alienHouse from "../../../assets/alienHouse.png"
import "./Navbar.css"

const RefreshIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M21 12a9 9 0 1 1-2.64-6.36"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M21 3v6h-6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default function Navbar({ onNewConsultation }) {
  return (
    <header className="navbar">
      <div className="navbar__brand">
        <div className="navbar__logo">
          <div className="navbar__logo-icon">
            <img src={alienHouse} alt="AlEn logo" className="navbar__logo-img" />
          </div>
          <div className="navbar__logo-copy">
            <span className="navbar__logo-text">
              <span className="logo-ai">Al</span>
              <span className="logo-en">En</span>
              <sup>®</sup>
              <span className="logo-genius">Genius</span>
            </span>
          </div>
        </div>

        <span className="navbar__divider" aria-hidden="true" />

        <div className="navbar__pinol-lockup">
          <img
            src="/images/logo-pinol.svg"
            alt="Pinol"
            className="navbar__pinol-logo"
          />
          <span className="campaign-pill__gold">+1,000 USOS COTIDIANOS</span>
        </div>
      </div>

      <div className="navbar__actions">
        <button
          type="button"
          className="navbar__btn navbar__btn--primary"
          onClick={onNewConsultation}
        >
          <RefreshIcon />
          <span>Nueva consulta</span>
        </button>
      </div>
    </header>
  )
}
