import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import "./SystemStatus.css";

export default function SystemStatus() {
  return (
    <section className="project-invitation" aria-labelledby="project-invitation-title">
      <div className="project-invitation-inner">
        <div>
          <h2 id="project-invitation-title">Vamos tirar sua ideia do papel?</h2>
          <p>Conte o que você tem em mente. A gente encontra o próximo passo.</p>
        </div>
        <Link to="/contato" className="site-button btn-primary"><MessageCircle size={18} aria-hidden="true" /> Vamos conversar</Link>
      </div>
    </section>
  );
}
