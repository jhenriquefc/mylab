import { MessageCircle, Lightbulb, ListChecks, Flag } from "lucide-react";
import "./NexoIntro.css";

export default function NexoIntro() {
  return (
    <section className="nexo-intro" aria-labelledby="nexo-intro-title">
      <div className="nexo-intro-inner" data-reveal>
        <div className="nexo-intro-copy">
          <span className="nexo-intro-eyebrow">Nexo · seu parceiro de ideias</span>
          <h2 id="nexo-intro-title">Uma ideia na cabeça?<br />Converse com o <span>Nexo.</span></h2>
          <p>Seu próximo projeto pode começar com uma conversa. O Nexo ajuda a organizar a ideia, encontrar o essencial e montar um plano para tirar do papel.</p>
          <button className="site-button btn-primary nexo-intro-button" type="button" onClick={() => window.dispatchEvent(new Event("nexo:open"))}>
            <MessageCircle size={19} aria-hidden="true" /> Explorar minha ideia
          </button>
          <span className="nexo-intro-note">Para projetos pessoais, profissionais ou aquela ideia que ainda não tem nome.</span>
        </div>
        <figure className="nexo-intro-art">
          <img src="/imagens/nexo/nexo-planejamento-v1.webp" alt="Nexo, o robô do Núcleo Digital, apresenta o caminho de uma ideia até um plano e o próximo passo." width="1000" height="500" loading="lazy" decoding="async" />
        </figure>
        <ol className="nexo-intro-steps" aria-label="Da ideia ao próximo passo">
          <li><Lightbulb size={20} aria-hidden="true" /><div><strong>Conte sua ideia</strong><span>Não precisa chegar com tudo pronto.</span></div></li>
          <li><ListChecks size={20} aria-hidden="true" /><div><strong>Encontre um caminho</strong><span>Organize o objetivo e o que vem primeiro.</span></div></li>
          <li><Flag size={20} aria-hidden="true" /><div><strong>Dê o próximo passo</strong><span>Leve seu plano para uma conversa com a gente.</span></div></li>
        </ol>
      </div>
    </section>
  );
}
