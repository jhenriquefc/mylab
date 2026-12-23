import { Activity, ArrowDownUp, Check, CircleGauge, Database, FileCode2, GitBranch, Layers3, LayoutDashboard, Network, Settings } from 'lucide-react';
import './ProjectCover.css';

function BrowserFrame({ image, className = '' }) {
  return (
    <div className={`cover-browser ${className}`}>
      <div className="cover-browser-bar"><i /><i /><i /><span /></div>
      <img src={image} alt="" loading="lazy" decoding="async" />
    </div>
  );
}

function RetailCover() {
  return (
    <div className="cover-art cover-retail">
      <div className="cover-retail-geometry" />
      <div className="cover-retail-window">
        <BrowserFrame image="/imagens/case-casa-carvalho.png" />
      </div>
      <span className="cover-footnote">Identidade digital · Comércio</span>
    </div>
  );
}

function GiftCover() {
  return (
    <div className="cover-art cover-gift">
      <div className="cover-gift-disc" />
      <BrowserFrame className="cover-gift-desktop" image="/imagens/giftlitoral-site.webp" />
      <div className="cover-gift-phone">
        <img src="/imagens/giftlitoral-mobile.png" alt="" loading="lazy" decoding="async" />
      </div>
      <span className="cover-footnote">Web · Mobile</span>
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
  'casa-carvalho': { artwork: <RetailCover />, title: 'Casa Carvalho: captura real do site em uma janela de navegador.' },
  'gift-litoral': { artwork: <GiftCover />, title: 'Gift Litoral: capturas reais das versões desktop e mobile.' },
  'sistemas-internos': { artwork: <DashboardCover />, title: 'Estudo visual de uma interface de gestão operacional com dados ilustrativos.' },
  'fluxos-integracao': { artwork: <IntegrationCover />, title: 'Representação ilustrativa de um fluxo de integração entre sistemas.' },
};

export default function ProjectCover({ project }) {
  const cover = covers[project];
  return <div className="project-cover" role="img" aria-label={cover.title}>{cover.artwork}</div>;
}
