import "./Marquee.css";

export default function Marquee() {
  const technologies = [
    { name: "Landing pages", special: true },
    { name: "Interfaces web", special: false },
    { name: "Sistemas internos", special: true },
    { name: "Automação de processos", special: false },
    { name: "Produtos digitais", special: false },
    { name: "Soluções com IA", special: true },
    { name: "Integrações e APIs", special: true },
    { name: "Dashboards operacionais", special: false },
    { name: "Presença digital", special: false }
  ];

  const listItems = [...technologies, ...technologies];

  return (
    <div className="marquee-container">
      <div className="marquee-content">
        {listItems.map((tech, index) => (
          <div key={`${tech.name}-${index}`} className={`marquee-item ${tech.special ? "special-tech" : ""}`}>
            <span className="tech-name">{tech.name}</span>
            <span className="tech-dot">•</span>
          </div>
        ))}
      </div>

      <div className="marquee-fade-left"></div>
      <div className="marquee-fade-right"></div>
    </div>
  );
}
