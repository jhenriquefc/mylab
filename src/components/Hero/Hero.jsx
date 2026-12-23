import { Link } from "react-router-dom";
import BrandNucleusIcon from "../BrandNucleusIcon";
import Typewriter from "../Typewriter/Typewriter";
import "./Hero.css";

export default function Hero() {
  const techStrings = [
    "interfaces web.",
    "landing pages.",
    "sistemas internos.",
    "produtos digitais.",
    "soluções com IA."
  ];

  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title">
          Soluções digitais para transformar ideias em <br />
          <Typewriter texts={techStrings} />
        </h1>

        <p className="hero-subtitle">
          Criação de interfaces, landing pages e sistemas sob medida para negócios que
          precisam se apresentar melhor, organizar processos e validar produtos digitais.
        </p>

        <div className="hero-buttons">
          <Link to="/contato" className="site-button btn-primary">
            Iniciar projeto
          </Link>

          <Link to="/projetos" className="site-button btn-secondary">
            Ver projetos
          </Link>

          <a
            href="/Curriculo Jose Carvalho - 2026.pdf"
            download="Curriculo_Jose_Carvalho_2026.pdf"
            className="site-button btn-tertiary"
          >
            Baixar currículo
          </a>
        </div>

        <div className="hero-signature">
          <div className="hero-logo-orbit" aria-hidden="true">
            <span className="hero-logo-icon">
              <BrandNucleusIcon />
            </span>
            <span className="particle particle-a"></span>
            <span className="particle particle-b"></span>
            <span className="particle particle-c"></span>
            <span className="particle particle-d"></span>
            <span className="particle particle-e"></span>
          </div>

          <span className="hero-tag">
            <span className="live-dot"></span>
            <span>Núcleo Digital, desenvolvendo um universo de ideias</span>
          </span>
        </div>
      </div>
    </section>
  );
}
