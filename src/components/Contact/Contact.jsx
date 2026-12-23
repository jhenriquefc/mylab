import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, BriefcaseBusiness, Mail, MessageCircle, Send } from "lucide-react";
import "./Contact.css";

export default function Contact() {
  const form = useRef();
  const location = useLocation();
  const [status, setStatus] = useState("");
  const requestedProject = location.state?.requestedProject || "";
  const projectLower = requestedProject.toLowerCase();
  const initialServiceType = projectLower.includes("3d") || projectLower.includes("suporte") || projectLower.includes("case") || projectLower.includes("letreiro")
    ? "3D_PROJECT"
    : projectLower.includes("integração") || projectLower.includes("sap") || projectLower.includes("api")
      ? "INTEGRATION_PROJECT"
      : "PRODUCT_PROJECT";
  const [messageText, setMessageText] = useState(() => requestedProject
    ? `Olá! Gostaria de conversar sobre algo parecido com "${requestedProject}". Podemos alinhar uma ideia?`
    : "");
  const [serviceType, setServiceType] = useState(initialServiceType);
  const isSending = status === "Enviando mensagem...";

  const sendEmail = (e) => {
    e.preventDefault();
    setStatus("Enviando mensagem...");

    emailjs.sendForm(
      "service_ubcclqy",
      "template_nmvs80v",
      form.current,
      "iTq66LJ95aGHDAPQd"
    )
    .then(() => {
      setStatus("Mensagem enviada com sucesso");
      form.current.reset();
      setMessageText("");
      setTimeout(() => setStatus(""), 5000);
    }, (error) => {
      setStatus("Não foi possível enviar agora");
      console.error(error.text);
    });
  };

  return (
    <section className="contact-section">
      <div className="contact-container" data-reveal>
        <header className="contact-header">
          <span className="contact-eyebrow">Contato</span>
          <h1>Vamos tirar sua ideia do papel.</h1>
          <p>
            Conte o essencial sobre o projeto. Eu retorno para entender o contexto e alinhar os próximos passos.
          </p>
        </header>

        <div className="contact-grid">
          <form ref={form} onSubmit={sendEmail} className="contact-form">
            <div className="contact-field-row">
              <div className="contact-field">
                <label htmlFor="contact-name">Nome</label>
                <input id="contact-name" type="text" name="user_name" placeholder="Como posso te chamar?" required />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">E-mail</label>
                <input id="contact-email" type="email" name="user_email" placeholder="voce@empresa.com" required />
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-service">Tipo de projeto</label>
              <select
                id="contact-service"
                name="service_type"
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
              >
                <option value="PRODUCT_PROJECT">Produto digital</option>
                <option value="WEB_PROJECT">Site ou landing page</option>
                <option value="INTERNAL_SYSTEM">Sistema interno</option>
                <option value="INTEGRATION_PROJECT">Integração ou API</option>
                <option value="AI_SOLUTION">IA e automação</option>
                <option value="3D_PROJECT">Projeto 3D</option>
              </select>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Sobre a ideia</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="O que você quer construir e qual problema precisa resolver?"
                required
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
              />
            </div>

            <button type="submit" className="contact-submit" disabled={isSending}>
              <Send size={17} />
              {isSending ? "Enviando..." : "Enviar mensagem"}
            </button>
            {status && (
              <div className="contact-status" aria-live="polite">
                <span className={status === "Não foi possível enviar agora" ? "is-error" : ""} />
                {status}
              </div>
            )}
          </form>

          <aside className="contact-direct">
            <div>
              <span className="contact-direct-label">Canais diretos</span>
              <h2>Prefere conversar agora?</h2>
              <p>Escolha o canal mais conveniente para apresentar sua ideia.</p>
            </div>

            <nav className="contact-channel-list" aria-label="Canais de contato">
              <a href="https://wa.me/5511981795210" target="_blank" rel="noreferrer">
                <span className="channel-icon"><MessageCircle size={19} /></span>
                <span><strong>WhatsApp</strong><small>Conversa direta</small></span>
                <ArrowUpRight size={17} />
              </a>

              <a href="mailto:jotaahcarvalho@gmail.com">
                <span className="channel-icon"><Mail size={19} /></span>
                <span><strong>E-mail</strong><small>jotaahcarvalho@gmail.com</small></span>
                <ArrowUpRight size={17} />
              </a>

              <a
                href="https://www.linkedin.com/in/jos%C3%A9-henrique-carvalho-6b1599372/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="channel-icon"><BriefcaseBusiness size={19} /></span>
                <span><strong>LinkedIn</strong><small>Perfil profissional</small></span>
                <ArrowUpRight size={17} />
              </a>
            </nav>

            <div className="contact-location">
              <span /> Atendimento remoto
              <small>São Paulo, Brasil</small>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
