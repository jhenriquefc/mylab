import "./Timeline.css";

export default function Timeline() {
  const experiences = [
    {
      id: 1,
      year: "2025 - Presente",
      role: "Consultor de Integração SAP",
      company: "Consultoria SAP",
      desc: "Atuação com SAP CPI, integrações, automação de processos e conectividade entre sistemas na nuvem.",
      skills: ["CPI", "iFlows", "APIs"]
    },
    {
      id: 2,
      year: "2024 - 2025",
      role: "Analista Comercial JR",
      company: "Confiantec",
      desc: "Otimização de fluxos internos e processos comerciais utilizando ERP próprio e SAP Ariba.",
      skills: ["SAP Ariba", "ERP", "Dashboards"]
    },
    {
      id: 3,
      year: "2020 - 2024",
      role: "Assistente de Operações / Processos",
      company: "Casa Carvalho ME",
      desc: "Suporte a rotinas operacionais, notas fiscais eletrônicas e monitoramento de mensagens.",
      skills: ["ERP", "Excel", "XML"]
    }
  ];

  return (
    <section className="timeline-section defer-render">
      <div className="section-header" data-reveal>
        <span className="section-subtitle">Trajetória profissional</span>
        <h2 className="section-title">Experiência que sustenta a entrega</h2>
      </div>

      <div className="timeline-container">
        <div className="timeline-line"></div>

        {experiences.map((exp, index) => (
          <div
            key={exp.id}
            className={`timeline-item ${index % 2 === 0 ? "left" : "right"}`}
            data-reveal={index % 2 === 0 ? "left" : "right"}
          >
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <span className="exp-year">{exp.year}</span>
              <h3 className="exp-role">{exp.role}</h3>
              <h4 className="exp-company">{exp.company}</h4>
              <p className="exp-desc">{exp.desc}</p>
              <div className="exp-skills">
                {exp.skills.map((skill) => (
                  <span key={skill} className="skill-tag">{skill}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
