import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Pause, Play } from 'lucide-react';
import FundoCircuito from '../FundoCircuito';
import './Hero.css';

export default function Hero({ theme }) {
  const [paused, setPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('nucleo-motion') === 'paused';
  });
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = (event) => { if (event.matches) setPaused(true); };
    motion.addEventListener('change', change);
    return () => motion.removeEventListener('change', change);
  }, []);
  function toggleMotion() {
    const next = !paused;
    setPaused(next);
    localStorage.setItem('nucleo-motion', next ? 'paused' : 'playing');
  }
  return (
    <section className="hero">
      <FundoCircuito theme={theme} paused={paused} />
      <div className="hero-content">
        <div className="hero-copy">
          <p className="hero-kicker"><span />Design, engenharia e software</p>
          <h1 className="hero-title">Boas ideias.<br /><em>Boas soluções.</em></h1>
          <p className="hero-subtitle">Sites, sistemas e produtos digitais para transformar ideias em realidade.</p>
          <div className="hero-buttons">
            <Link to="/projetos" className="site-button btn-primary">Conheça nosso trabalho <ArrowUpRight size={16} /></Link>
            <Link to="/contato" className="hero-contact">Vamos conversar <ArrowRight size={15} /></Link>
          </div>
        </div>
        <button type="button" className="hero-motion" onClick={toggleMotion} aria-pressed={paused}>
          {paused ? <Play size={12} /> : <Pause size={12} />}{paused ? 'Retomar movimento' : 'Pausar movimento'}
        </button>
      </div>
    </section>
  );
}
