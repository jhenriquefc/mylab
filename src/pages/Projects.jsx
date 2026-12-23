import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "../components/Projects/Projects.css";

export default function Projects() {
  const digitalItems = [
    {
      id: "casa-carvalho",
      title: "Casa Carvalho",
      category: "Site institucional",
      image: "/imagens/case-casa-carvalho.png",
      description: "Site publicado para negócio local, com foco em presença digital, categorias bem organizadas e comunicação mais clara com clientes."
    },
    {
      id: "gift-litoral",
      title: "Gift Litoral",
      category: "Produto digital",
      image: "/imagens/giftlitoral-site.webp",
      description: "Interface web pensada para apresentar uma experiência simples de compra, navegação responsiva e oferta fácil de entender."
    },
    {
      id: "sistemas-internos",
      title: "Sistemas e interfaces",
      category: "Gestão digital",
      image: "/imagens/sistemas-internos.webp",
      description: "Estudos de telas operacionais, dashboards e fluxos internos para transformar processos espalhados em interfaces mais fáceis de usar."
    },
    {
      id: "fluxos-integracao",
      title: "Fluxos de integração",
      category: "Integrações e APIs",
      image: "/imagens/fluxos-integracao-slate.webp",
      description: "Representações visuais de integrações, payloads, APIs e rastreabilidade para produtos digitais e sistemas internos."
    }
  ];

  const portfolioItems = [
    {
      id: 1,
      title: "Infinity-Pegboard",
      category: "Impressão 3D",
      image: "/imagens/projeto-ikea-skadis.webp",
      description: "Modelo de pegboard personalizado para organização de espaços de trabalho, com ganchos sob medida e design modular."
    },
    {
      id: 8,
      title: "Organizador de Console (VW Up!)",
      category: "Impressão 3D",
      image: "/imagens/console-vw-up.webp",
      description: "Solução de armazenamento sob medida para o console central do Volkswagen Up!, produzida em PETG pela resistência ao calor interno do veículo."
    },
    {
      id: 7,
      title: "Quilha de Surf Customizada",
      category: "Impressão 3D",
      image: "/imagens/quilha-surf.webp",
      description: "Quilha impressa em 3D para testes de formato, resistência, encaixe e comportamento na água."
    },
    {
      id: 2,
      title: "Quadros Fotográficos Personalizados",
      category: "Arte em 3D (HueForge)",
      image: "/imagens/HUEFORGE_PERSONALIZADO.webp",
      description: "Fotos transformadas em peças texturizadas, com camadas de cor e acabamento visual para decoração personalizada."
    },
    {
      id: 3,
      title: "Miniaturas e Action Figures Custom",
      category: "Colecionáveis 3D",
      image: "/imagens/BONECO_CUSTOM_MYLAB.webp",
      description: "Criação de personagens, bustos e miniaturas com impressão 3D de alta definição e acabamento personalizado."
    },
    {
      id: 4,
      title: "Case Customizado para Raspberry Pi",
      category: "Impressão 3D",
      image: "/imagens/projeto-case.webp",
      description: "Case protetora com refrigeração otimizada e encaixe pensado para automação, painéis ou projetos de bancada."
    },
    {
      id: 5,
      title: "Letreiro Luminoso (LED + 3D)",
      category: "Prototipagem mista",
      image: "/imagens/projeto-letreiro.webp",
      description: "Peça combinando carcaça impressa em 3D, iluminação LED interna e possibilidade de controle por aplicativo."
    },
    {
      id: 6,
      title: "Suporte Articulado para Monitor",
      category: "Impressão 3D",
      image: "/imagens/projeto-suporte.webp",
      description: "Design resistente impresso em PETG para setups de trabalho, com foco em durabilidade e personalização."
    }
  ];

  return (
    <main className="projects-page page-enter">
      <section className="digital-projects-section">
        <div className="projects-header" data-reveal>
          <span className="projects-subtitle">Portfólio</span>
          <h1 className="projects-title">Ideias que ganharam <em>forma.</em></h1>
          <p className="projects-desc">
            O Núcleo Digital começa pelo produto: páginas, sistemas e interfaces pensadas para
            negócios reais, processos mais claros e experiências que podem evoluir com o tempo.
          </p>
        </div>

        <div className="project-jumps"><a href="#digital">Produtos digitais</a><a href="#fisicos">Prototipagem física</a></div>
        <div className="digital-grid" id="digital">
          {digitalItems.map((item, index) => (
            <Link
              key={item.id}
              to="/contato"
              state={{ requestedProject: item.title }}
              className="digital-card"
              data-reveal
              style={{ "--reveal-delay": `${(index % 2) * 90}ms` }}
            >
              <div className="digital-image">
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                <div className="category-badge">{item.category}</div>
              </div>

              <div className="digital-info">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="digital-card-action">
                  Conversar sobre o projeto <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="showcase-separator" data-reveal>
        <span>Prototipagem física</span>
      </div>

      <section className="showcase-3d-section" id="fisicos">
        <div className="projects-header" data-reveal>
          <h2 className="projects-title">Prototipagem & Peças Físicas</h2>
          <p className="projects-desc">
            Do modelo digital à peça final: uma galeria de testes, acessórios e peças funcionais
            criadas para validar formato, encaixe, resistência e uso real.
          </p>
        </div>

        <div className="material-note" data-reveal>
          <div>
            <span>Materiais e impacto</span>
            <strong>Projetos 3D também apoiam conservação marinha.</strong>
          </div>
          <p>
            Nos projetos de impressão 3D, a escolha de material considera resistência,
            acabamento e redução de desperdício. Parte dos lucros dos projetos 3D do Núcleo
            Digital é destinada ao Instituto Argonauta, instituição do litoral norte dedicada
            ao resgate e à conservação da vida marinha.
          </p>
        </div>

        <div className="gallery-grid">
          {portfolioItems.map((item, index) => (
            <div
              key={item.id}
              className="gallery-card"
              data-reveal
              style={{ "--reveal-delay": `${(index % 3) * 70}ms` }}
            >
              <div className="gallery-image">
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                <div className="category-badge">{item.category}</div>
              </div>

              <div className="gallery-info">
                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <Link
                  to="/contato"
                  state={{ requestedProject: item.title }}
                  className="btn-quote"
                >
                  Solicitar orçamento
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
