import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import BrandNucleusIcon from "../BrandNucleusIcon";
import "./Header.css";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className={`header ${menuOpen ? "is-menu-open" : ""}`}>
      <div className="grid-bg"></div>

      <div className="header-content">
        <Link to="/" className="logo-link" aria-label="Voltar para a home" onClick={() => setMenuOpen(false)}>
          <div className="logo">
            <span className="logo-mark" aria-hidden="true">
              <BrandNucleusIcon />
            </span>
            <span className="logo-text"><span>Núcleo</span>{" "}<span className="logo-text-digital">Digital</span></span>
            <span className="logo-badge">// portfolio</span>
          </div>
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((current) => !current)}
          title={menuOpen ? "Fechar menu" : "Abrir menu"}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav id="primary-navigation" className={`menu ${menuOpen ? "is-open" : ""}`} aria-label="Navegação principal">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/projetos" onClick={() => setMenuOpen(false)}>Projetos</NavLink>
          <NavLink to="/sobre" onClick={() => setMenuOpen(false)}>Sobre</NavLink>
          <NavLink to="/contato" onClick={() => setMenuOpen(false)}>Contato</NavLink>
        </nav>
      </div>
    </header>
  );
}
