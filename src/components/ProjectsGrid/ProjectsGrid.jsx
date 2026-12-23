import { Link } from "react-router-dom";
import "./ProjectsGrid.css";

export default function ProjectsGrid() {
  const solutions = [
    {
      id: 1,
      title: "Sites e landing pages",
      desc: "Páginas para apresentar negócios, validar ofertas e transformar visitantes em contatos.",
      techs: ["Presença digital", "Responsivo", "Conversão"],
      icon: "WEB",
      image: "/imagens/case-casa-carvalho.png"
    },
    {
      id: 2,
      title: "Sistemas internos",
      desc: "Interfaces para organizar cadastros, painéis, rotinas e fluxos que hoje ficam espalhados.",
      techs: ["Gestão", "Dashboards", "Fluxos"],
      icon: "SYS",
      image: "/imagens/sistemas-internos.webp"
    },
    {
      id: 3,
      title: "Produtos digitais",
      desc: "Protótipos, assistentes com IA e experiências web para testar ideias com mais velocidade.",
      techs: ["Produto", "IA aplicada", "Validação"],
      icon: "UX",
      image: "/imagens/giftlitoral-site.webp"
    },
    {
      id: 4,
      title: "Prototipagem 3D",
      desc: "Peças físicas e protótipos sob demanda para testar formato, encaixe e uso real.",
      techs: ["Impressão 3D", "PETG", "PLA"],
      icon: "3D",
      image: "/imagens/quilha-surf.webp"
    }
  ];

  return (
    <section className="projects-section defer-render">
      <div className="section-header" data-reveal>
        <span className="section-subtitle">Núcleo Digital</span>
        <h2 className="section-title">Soluções digitais e prototipagem</h2>
        <p className="section-intro">
          A vitrine principal é digital: sites, interfaces e sistemas. A impressão 3D aparece
          como uma área complementar para protótipos, peças sob medida e testes físicos.
        </p>
      </div>

      <div className="bento-grid">
        {solutions.map((solution, index) => (
          <Link
            to="/projetos"
            key={solution.id}
            className="bento-card clickable-card"
            data-reveal
            style={{ "--reveal-delay": `${(index % 2) * 90}ms` }}
          >
            <div className="card-image-single">
              <img src={solution.image} alt={solution.title} loading="lazy" decoding="async" />
            </div>

            <div className="card-content">
              <div className="card-header">
                <div className="card-icon">{solution.icon}</div>
                <h3>{solution.title}</h3>
              </div>
              <p>{solution.desc}</p>

              <div className="tech-tags">
                {solution.techs.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="card-border-glow"></div>
          </Link>
        ))}
      </div>

      <div className="impact-callout" data-reveal>
        <div>
          <span>Impacto ambiental no 3D</span>
          <h3>Parte dos lucros em projetos 3D vai para o Instituto Argonauta</h3>
        </div>
        <p>
          Na prototipagem física, o Núcleo Digital trabalha com escolha consciente de material
          e redução de desperdício. Projetos 3D também ajudam a apoiar o Instituto Argonauta,
          referência no resgate e na conservação da vida marinha no litoral norte.
        </p>
      </div>
    </section>
  );
}
