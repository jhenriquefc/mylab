import { Link } from "react-router-dom";
import BrandNucleusIcon from "../BrandNucleusIcon";
import "./Footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-main">
          <div className="site-footer-brand">
            <Link to="/" className="site-footer-wordmark" aria-label="Núcleo Digital, início">
              <BrandNucleusIcon />
              <span>Núcleo <span>Digital</span></span>
            </Link>
            <p>Desenvolvendo um universo de ideias.</p>
          </div>
          <nav className="site-footer-nav" aria-label="Navegação do rodapé">
            <h2>Explore</h2>
            <Link to="/projetos">Projetos</Link>
            <Link to="/sobre">Sobre</Link>
            <Link to="/contato">Contato</Link>
          </nav>
          <div className="site-footer-social">
            <h2>Conecte-se</h2>
            <a href="https://www.linkedin.com/in/jos%C3%A9-henrique-carvalho-6b1599372" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://github.com/jhenriquefc" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
        <div className="site-footer-bottom">
          <p>© {currentYear} Núcleo Digital.</p>
          <p>Por José Carvalho.</p>
        </div>
      </div>
    </footer>
  );
}
