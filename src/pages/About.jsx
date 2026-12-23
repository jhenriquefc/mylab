import { ArrowUpRight, Download, Network, Braces, Workflow, Bot } from "lucide-react";
import { Link } from "react-router-dom";
import "../components/About/About.css";

const competencies = [
  { icon: <Network size={31} strokeWidth={1.45} />, title: "Integração de sistemas", text: "Integrações entre aplicações, APIs e ambientes corporativos, com atenção a mapeamento, segurança e rastreabilidade.", tools: "SAP CPI · Integration Suite · REST / SOAP" },
  { icon: <Braces size={31} strokeWidth={1.45} />, title: "Produtos e interfaces web", text: "Sites institucionais, dashboards e sistemas internos pensados para uso real, com clareza e responsividade.", tools: "React · JavaScript · APIs · UX" },
  { icon: <Workflow size={31} strokeWidth={1.45} />, title: "Processos e arquitetura", text: "Do entendimento da necessidade ao fluxo técnico, com validações, regras e tratamento de casos reais.", tools: "Mapeamento · Git · Observabilidade" },
  { icon: <Bot size={31} strokeWidth={1.45} />, title: "IA e automação", text: "Assistentes e automações para atendimento, triagem e experiências digitais, incluindo o Nexo.", tools: "Gemini · Assistentes · Automação" },
];
const experiences = [
  { period: "2025 — Presente", role: "Consultor de Integração SAP", company: "Consultoria SAP", detail: "SAP CPI, integrações e automação de processos." },
  { period: "2024 — 2025", role: "Analista Comercial JR", company: "Confiantec", detail: "Otimização de fluxos internos com ERP e SAP Ariba." },
  { period: "2020 — 2024", role: "Assistente de Operações / Processos", company: "Casa Carvalho ME", detail: "Rotinas operacionais, notas fiscais eletrônicas e monitoramento." },
];

export default function About() {
  return (
    <main className="about-page page-enter">
      <section className="about-intro">
        <div className="about-text-side">
          <p className="about-kicker">Sobre o Núcleo Digital</p>
          <h1>Design conectado<br />à <em>engenharia.</em></h1>
          <p className="about-lead">Sou José Carvalho. Trabalho com integração SAP, desenvolvimento de interfaces e produtos digitais, conectando processos, tecnologia e experiência.</p>
          <div className="about-actions">
            <a className="site-button btn-primary" href="/Curriculo Jose Carvalho - 2026.pdf" download>Baixar currículo <Download size={16} /></a>
            <a className="about-link" href="https://www.linkedin.com/in/jos%C3%A9-henrique-carvalho-6b1599372/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17} /></a>
          </div>
        </div>
        <figure className="about-portrait">
          <div className="portrait-frame"><img src="/imagens/eu.jpg" alt="José Carvalho" decoding="async" /></div>
          <figcaption><strong>José Carvalho</strong><span>Integração SAP · Produtos digitais</span></figcaption>
        </figure>
      </section>
      <section className="about-expertise" aria-labelledby="expertise-title">
        <div className="about-section-head" data-reveal><h2 id="expertise-title">O que conecta meu trabalho<span>.</span></h2><p>Uma base técnica que vai do fluxo de informação à interface que as pessoas usam.</p></div>
        <div>
          {competencies.map(({ icon, title, text, tools }) => (
            <article className="expertise-row" key={title} data-reveal>
              {icon}
              <h3>{title}</h3>
              <div><p>{text}</p><small>{tools}</small></div>
            </article>
          ))}
        </div>
      </section>
      <section className="about-journey" aria-labelledby="journey-title">
        <div className="about-section-head" data-reveal><h2 id="journey-title">Trajetória<span>.</span></h2><p>Experiência em operações, processos e integração corporativa.</p></div>
        <ol className="journey-list">
          {experiences.map(({period, role, company, detail}) => (
            <li key={period} data-reveal><span className="journey-period">{period}</span><div><h3>{role}</h3><p>{company} · {detail}</p></div></li>
          ))}
        </ol>
      </section>
      <section className="about-eco-section" data-reveal>
        <div className="eco-card-image"><img src="/imagens/litoral-norte.jpg" alt="Resgate de baleia no litoral norte" loading="lazy" decoding="async" /></div>
        <div className="eco-card-content"><p className="about-kicker">Impacto ambiental</p><h2>Da prototipagem à preservação.</h2>
          <p>Parte dos lucros de projetos 3D do Núcleo Digital é destinada ao Instituto Argonauta, que atua no resgate e na conservação da vida marinha no litoral norte.</p>
          <p>A escolha de materiais como PLA e PETG reciclável faz parte do compromisso com a redução de desperdício.</p>
          <a className="about-link" href="https://institutoargonauta.org/new/" target="_blank" rel="noreferrer">Conhecer Instituto Argonauta <ArrowUpRight size={17} /></a>
        </div>
      </section>
      <Link className="about-cta" to="/contato" data-reveal><span>Vamos construir algo juntos?</span><ArrowUpRight size={34} /></Link>
    </main>
  );
}
