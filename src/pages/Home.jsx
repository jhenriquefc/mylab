import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Hero from '../components/Hero/Hero';
import ProjectCover from '../components/ProjectCover/ProjectCover';
import './Home.css';

const featured = [
  { id: 'casa-carvalho', title: 'Casa Carvalho', category: 'Site institucional' },
  { id: 'gift-litoral', title: 'Gift Litoral', category: 'Produto digital' },
];

export default function Home({ theme }) {
  return (
    <main className="home-wrapper">
      <Hero theme={theme} />
      <section className="home-work" id="trabalhos" aria-labelledby="work-title">
        <div className="home-work-heading" data-reveal>
          <h2 id="work-title">Trabalhos selecionados<span>.</span></h2>
          <Link to="/projetos" className="home-work-all">Todos os projetos <ArrowUpRight size={19} /></Link>
        </div>
        <div className="home-work-grid">
          {featured.map(({ id, title, category }) => (
            <Link to="/projetos" key={id} className="home-work-item" data-reveal>
              <div className="home-work-image"><ProjectCover project={id} /><span><ArrowUpRight size={24}/></span></div>
              <div className="home-work-caption"><h3>{title}</h3><span>{category}</span></div>
            </Link>
          ))}
        </div>
      </section>
      <div className="home-capabilities">
        <p>Integrações e APIs <span>✳</span> Interfaces <span>✳</span> Produtos digitais <span>✳</span> Engenharia</p>
      </div>
    </main>
  );
}
