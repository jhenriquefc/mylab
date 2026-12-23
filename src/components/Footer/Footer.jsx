import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span>© Núcleo Digital · {year}</span>
        <nav aria-label="Redes sociais">
          <a href="https://www.linkedin.com/in/jos%C3%A9-henrique-carvalho-6b1599372" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/jhenriquefc" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
