import "../components/About/About.css";

export default function About() {
  return (
    <section className="about-page">
      <div className="about-container" data-reveal>
        <div className="about-image-side">
          <div className="image-scanner">
            <div className="scan-line"></div>
            <img
              src="/imagens/eu.jpg"
              alt="José Carvalho"
              className="profile-img"
              decoding="async"
            />
            <div className="image-overlay-dark"></div>
            <div className="corner-decor top-left"></div>
            <div className="corner-decor bottom-right"></div>
            <div className="tech-specs">
              <span>Integração SAP</span>
              <span>Produtos digitais</span>
            </div>
          </div>
        </div>

        <div className="about-text-side">
          <div className="status-badge">
            <span className="pulse-mini"></span>
            Núcleo Digital
          </div>

          <h1 className="about-title">
            José <span>Carvalho</span>
          </h1>
          <h2 className="about-role">Integração SAP, interfaces web e produtos digitais</h2>

          <div className="about-description">
            <p>
              O Núcleo Digital reúne meus projetos de interface, sistemas internos, landing
              pages e experiências digitais. É um espaço para mostrar como penso produto,
              processo e apresentação visual.
            </p>
            <p>
              Minha base vem da integração SAP, APIs e fluxos entre sistemas. Esse repertório
              ajuda a desenhar soluções com mais clareza, organização e atenção ao caminho que
              a informação percorre.
            </p>
          </div>

          <a className="site-button btn-secondary about-resume" href="/Curriculo Jose Carvalho - 2026.pdf" download>Baixar currículo</a>

          <div className="tech-dna-section">
            <h4 className="section-subtitle">Principais frentes</h4>
            <div className="dna-grid">
              <div className="dna-bar">
                <div className="dna-label">Integrações e APIs</div>
                <div className="bar-bg">
                  <div className="bar-fill" style={{ width: "95%" }}></div>
                </div>
              </div>
              <div className="dna-bar">
                <div className="dna-label">Sistemas internos</div>
                <div className="bar-bg">
                  <div className="bar-fill" style={{ width: "90%" }}></div>
                </div>
              </div>
              <div className="dna-bar">
                <div className="dna-label">Interfaces web</div>
                <div className="bar-bg">
                  <div className="bar-fill" style={{ width: "85%" }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="about-extras">
            <div className="extra-card">
              <span className="extra-label">Foco: </span>
              <span className="extra-value">produtos digitais, processos e presença web</span>
            </div>
            <div className="extra-card social-link">
              <span className="extra-label">Contato: </span>
              <a
                href="https://www.linkedin.com/in/jos%C3%A9-henrique-carvalho-6b1599372/"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="about-eco-section defer-render" data-reveal>
        <div className="eco-card">
          <div className="eco-card-image">
            <img
              src="/imagens/litoral-norte.jpg"
              alt="Resgate de baleia no litoral norte"
              className="eco-img-element"
              loading="lazy"
              decoding="async"
            />
            <div className="eco-image-overlay"></div>
            <span className="eco-badge">Impacto ambiental</span>
          </div>

          <div className="eco-card-content">
            <h2>Projetos 3D com apoio ao Instituto Argonauta</h2>
            <p>
              A prototipagem 3D continua como uma frente física do Núcleo Digital: peças sob
              demanda, testes de formato, acessórios e soluções funcionais. Nessa área, cada
              projeto também carrega uma responsabilidade ambiental.
            </p>
            <p>
              Parte dos lucros de projetos 3D do Núcleo Digital é destinada ao Instituto
              Argonauta, instituição do litoral norte que atua no resgate e na conservação da
              vida marinha. A escolha de materiais como PLA e PETG reciclável também entra
              nessa lógica: produzir melhor, desperdiçar menos e apoiar uma causa próxima.
            </p>

            <div className="eco-stats">
              <div className="stat-item">
                <span className="stat-value">3D</span>
                <span className="stat-label">Projetos com doação</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">Argonauta</span>
                <span className="stat-label">Conservação marinha</span>
              </div>
            </div>

            <a
              href="https://institutoargonauta.org/new/"
              target="_blank"
              rel="noreferrer"
              className="eco-btn"
            >
              Conhecer Instituto Argonauta
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
