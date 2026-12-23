import { useEffect, useState } from 'react';
import { Menu, X, Moon, Sun } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import BrandNucleusIcon from '../BrandNucleusIcon';
import './Header.css';

export default function Header({ theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const dark = theme === 'dark';
  const closeMenu = () => setMenuOpen(false);
  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo-link" aria-label="Núcleo Digital, início" onClick={closeMenu}>
          <BrandNucleusIcon />
          <span className="logo-text">núcleo <span>digital</span></span>
        </Link>
        <nav id="primary-navigation" className={`menu ${menuOpen ? 'is-open' : ''}`} aria-label="Navegação principal">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/projetos" onClick={closeMenu}>Projetos</NavLink>
          <NavLink to="/sobre" onClick={closeMenu}>Sobre</NavLink>
          <NavLink to="/contato" onClick={closeMenu}>Contato</NavLink>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-pressed={dark} aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}>
            <span className="theme-thumb" aria-hidden="true" /><Sun size={15} aria-hidden="true" /><Moon size={15} aria-hidden="true" />
          </button>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(value => !value)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
