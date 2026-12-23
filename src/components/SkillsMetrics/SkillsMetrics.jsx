import { Bot, Braces, Network, Workflow } from "lucide-react";
import "./SkillsMetrics.css";

export default function SkillsMetrics() {
  const competencies = [
    {
      title: "Integração de sistemas",
      context: "Atuação profissional",
      description:
        "Desenho e desenvolvimento de integrações entre aplicações, APIs e ambientes corporativos, com atenção a mapeamento, segurança e rastreabilidade.",
      technologies: ["SAP CPI", "Integration Suite", "API Management", "REST / SOAP"],
      evidence: "SAP Certified Integration Developer",
      icon: <Network size={20} strokeWidth={1.8} />,
    },
    {
      title: "Produtos e interfaces web",
      context: "Projetos publicados",
      description:
        "Construção de landing pages, sites institucionais, dashboards e sistemas internos pensados para uso real, clareza e responsividade.",
      technologies: ["React", "JavaScript", "APIs", "UX responsiva"],
      evidence: "Projetos próprios disponíveis no portfólio",
      icon: <Braces size={20} strokeWidth={1.8} />,
    },
    {
      title: "Processos e arquitetura",
      context: "Visão de solução",
      description:
        "Organização de necessidades em fluxos técnicos, definindo entradas, validações, regras, tratamento de erros e evolução da solução.",
      technologies: ["Mapeamento", "Clean Code", "Git", "Observabilidade"],
      evidence: "Experiência conectando processo, dados e produto",
      icon: <Workflow size={20} strokeWidth={1.8} />,
    },
    {
      title: "IA e automação",
      context: "Aplicação em evolução",
      description:
        "Uso de modelos de IA e automações para atendimento, triagem, organização de informações e criação de experiências mais úteis.",
      technologies: ["Gemini API", "Assistentes", "Prompts", "Automação"],
      evidence: "Assistente do Núcleo Digital em produção",
      icon: <Bot size={20} strokeWidth={1.8} />,
    },
  ];

  return (
    <section className="skills-metrics defer-render">
      <div className="skills-heading" data-reveal>
        <div>
          <span className="section-subtitle">Base técnica</span>
          <h2 className="section-title">Competências aplicadas em projetos</h2>
        </div>
        <p>
          Integração corporativa, desenvolvimento de interfaces e visão de processo reunidos
          para transformar necessidades em produtos digitais funcionais.
        </p>
      </div>

      <div className="competencies-grid">
        {competencies.map(({ title, context, description, technologies, evidence, icon }, index) => (
          <article
            key={title}
            className="competency-card"
            data-reveal
            style={{ "--reveal-delay": `${(index % 2) * 80}ms` }}
          >
            <div className="competency-card-header">
              <span className="competency-icon" aria-hidden="true">
                {icon}
              </span>
              <span className="competency-context">{context}</span>
            </div>

            <h3>{title}</h3>
            <p>{description}</p>

            <div className="competency-tags" aria-label={`Tecnologias de ${title}`}>
              {technologies.map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>

            <div className="competency-proof">
              <span>Evidência</span>
              <strong>{evidence}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
