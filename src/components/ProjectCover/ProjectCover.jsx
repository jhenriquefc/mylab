import { Activity, ArrowDownUp, ArrowRight, ArrowUpRight, Check, CircleGauge, Database, Droplets, FileCode2, GitBranch, Layers3, LayoutDashboard, Menu, Network, Search, Settings, ShoppingBag, Wrench, Zap } from 'lucide-react';
import './ProjectCover.css';

const retailCategories = [
  { icon: <Zap />, label: 'Elétrica' },
  { icon: <Droplets />, label: 'Hidráulica' },
  { icon: <Wrench />, label: 'Ferramentas' },
];

function CaseWindow({ children, className = '' }) {
  return (
    <div className={`case-window ${className}`}>
      <div className="case-window-chrome"><i /><i /><i /><span /></div>
      {children}
    </div>
  );
}

function RetailCover() {
  return (
    <div className="cover-art cover-retail">
      <span className="case-caption">CONCEITO DE INTERFACE · COMÉRCIO</span>
      <CaseWindow className="retail-window">
        <div className="retail-nav">
          <strong className="retail-logo"><i /> casa<span>carvalho</span></strong>
          <div><span>Materiais</span><span>Sobre</span></div>
          <span className="retail-nav-contact">Fale conosco <ArrowUpRight /></span>
        </div>
        <div className="retail-hero">
          <div className="retail-hero-copy">
            <small>MATERIAIS PARA SUA OBRA</small>
            <strong>O essencial<br />para construir<span>.</span></strong>
            <p>Encontre materiais e fale com nossa equipe para o seu próximo projeto.</p>
            <span className="retail-cta">Explorar categorias <ArrowRight /></span>
          </div>
          <div className="retail-key-visual">
            <div className="retail-construction-grid" />
            <div className="retail-graphic"><div className="retail-graphic-shape" /><div className="retail-graphic-hole" /></div>
            <div className="retail-graphic-detail"><Zap /></div>
          </div>
        </div>
        <div className="retail-categories">
          {retailCategories.map(({icon,label}) => (
            <div key={label}>{icon}<strong>{label}</strong><ArrowUpRight /></div>
          ))}
        </div>
      </CaseWindow>
    </div>
  );
}

function GiftWordmark() {
  return <strong className="gift-wordmark">Gift <i>Litoral</i></strong>;
}

function GiftArt() {
  return <div className="gift-art"><i className="gift-art-light" /><i className="gift-loop gift-loop-main" /><i className="gift-loop gift-loop-second" /></div>;
}

function GiftCover() {
  return (
    <div className="cover-art cover-gift">
      <span className="case-caption">CONCEITO DE INTERFACE · JOIAS</span>
      <CaseWindow className="gift-window">
        <div className="gift-nav">
          <GiftWordmark />
          <div><span>Coleções</span><span>Sobre</span></div>
          <span className="gift-nav-tools"><Search /><ShoppingBag /></span>
        </div>
        <div className="gift-hero">
          <div className="gift-hero-copy">
            <small>JOIAS & PRESENTES</small>
            <strong>Detalhes<br />que ficam.</strong>
            <p>Descubra a beleza de presentear.</p>
            <span className="gift-cta">Explore a coleção <ArrowRight /></span>
          </div>
          <GiftArt />
        </div>
        <div className="gift-bottomline"><span>Curadoria de joias</span><span>Presentes para celebrar</span></div>
      </CaseWindow>
      <div className="gift-device">
        <div className="gift-device-chrome"><i /></div>
        <div className="gift-device-nav"><GiftWordmark /><Menu /></div>
        <GiftArt />
        <div className="gift-device-copy">
          <small>JOIAS & PRESENTES</small>
          <strong>Detalhes<br />que ficam.</strong>
          <span className="gift-cta">Conheça as coleções <ArrowRight /></span>
        </div>
      </div>
    </div>
  );
}

const metrics = [
  { label: 'Em andamento', value: '24', detail: '12 em análise' },
  { label: 'Concluídos', value: '86', detail: 'Neste período' },
  { label: 'Tempo médio', value: '2,4h', detail: 'Por solicitação' },
];
const activities = [
  { name: 'Revisão de cadastro', team: 'Operações', status: 'Concluído' },
  { name: 'Validação de dados', team: 'Integração', status: 'Em análise' },
  { name: 'Atualização de fluxo', team: 'Processos', status: 'Em andamento' },
];

function DashboardCover() {
  return (
    <div className="cover-art cover-dashboard">
      <div className="dash-sheet dash-sheet-back" />
      <div className="dash-sheet">
        <div className="dash-sidebar">
          <span className="dash-mark"><Layers3 /></span>
          <LayoutDashboard /><Activity /><Database /><Settings className="dash-settings" />
        </div>
        <div className="dash-main">
          <div className="dash-heading">
            <div><small>GESTÃO OPERACIONAL</small><strong>Visão geral</strong></div>
            <span>Este mês <span>⌄</span></span>
          </div>
          <div className="dash-metrics">
            {metrics.map(({ label, value, detail }) => (
              <div key={label}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
            ))}
          </div>
          <div className="dash-graph">
            <div className="dash-graph-title"><strong>Solicitações por semana</strong><span>Fev · Mar</span></div>
            <div className="dash-plot">
              <div className="dash-bars">{[38, 57, 45, 78, 61, 86, 71, 91, 66, 81, 93, 76].map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}</div>
              <div className="dash-axis"><span>01</span><span>08</span><span>15</span><span>22</span><span>29</span></div>
            </div>
          </div>
          <div className="dash-activity">
            <strong>Atividade recente</strong>
            {activities.map(({name,team,status}) => (
              <div key={name}><span>{name}</span><span>{team}</span><span>{status}</span></div>
            ))}
          </div>
        </div>
      </div>
      <span className="cover-footnote">Estudo de interface · Dados ilustrativos</span>
    </div>
  );
}

function IntegrationNode({ icon, title, note, className = '' }) {
  return <div className={`flow-node ${className}`}><span className="flow-node-icon">{icon}</span><div><strong>{title}</strong><small>{note}</small></div></div>;
}

function IntegrationCover() {
  return (
    <div className="cover-art cover-integration">
      <div className="flow-board">
        <div className="flow-heading"><span><GitBranch /> Fluxo de integração</span><small>ARQUITETURA ILUSTRATIVA</small></div>
        <div className="flow-diagram">
          <IntegrationNode icon={<Network />} title="API de origem" note="Requisição" className="flow-origin" />
          <div className="flow-link flow-link-a"><i /></div>
          <IntegrationNode icon={<FileCode2 />} title="Validação" note="Payload & regras" className="flow-validate" />
          <div className="flow-link flow-link-b"><i /></div>
          <IntegrationNode icon={<ArrowDownUp />} title="Mapeamento" note="Transformação" className="flow-map" />
          <div className="flow-link flow-link-c"><i /></div>
          <IntegrationNode icon={<Database />} title="Sistema destino" note="Persistência" className="flow-target" />
          <div className="flow-branch" />
          <div className="flow-monitor"><CircleGauge /><span>Rastreabilidade</span></div>
        </div>
        <div className="flow-console"><span><i /> Exemplo de execução</span><span><Check /> Validação</span><span><Check /> Entrega</span></div>
      </div>
      <span className="cover-footnote">Integrações · APIs · Observabilidade</span>
    </div>
  );
}

const covers = {
  'casa-carvalho': { artwork: <RetailCover />, title: 'Conceito de interface para Casa Carvalho, com navegação por categorias e contato comercial.' },
  'gift-litoral': { artwork: <GiftCover />, title: 'Conceito de interface para Gift Litoral, com vitrine editorial de joias em desktop e celular.' },
  'sistemas-internos': { artwork: <DashboardCover />, title: 'Estudo visual de uma interface de gestão operacional com dados ilustrativos.' },
  'fluxos-integracao': { artwork: <IntegrationCover />, title: 'Representação ilustrativa de um fluxo de integração entre sistemas.' },
};

export default function ProjectCover({ project }) {
  const cover = covers[project];
  return <div className="project-cover" role="img" aria-label={cover.title}>{cover.artwork}</div>;
}
