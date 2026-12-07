import React, {useEffect, useRef, useState} from 'react';
import {Brand} from '../components/ui';
import {Link} from '../context';
import {Check, ChevronLeft, ChevronRight, Edit3, ExternalLink, Eye, Layers3, Search, X} from '../components/icons';
import './evolution.css';

const steps = [
  {
    label: 'Registro manual', date: '24 nov 2026', commit: '3dcb347',
    title: 'Tudo começava no formulário.',
    text: 'Na primeira versão, quem encontrava uma vaga em outro site preenchia empresa, cargo e origem no elo. A partir desse registro, já podia acompanhar as etapas em lista ou quadro e marcar compromissos na agenda.',
    flow: [
      {icon: Search, label: 'Fora do elo', title: 'Encontrar a vaga', detail: 'Site da empresa ou plataforma de emprego'},
      {icon: Edit3, label: 'Dentro do elo', title: 'Registrar à mão', detail: 'Empresa, cargo e origem da candidatura'},
    ],
    screens: [
      ['elo-registro', 'O formulário original', 'Na primeira versão, a pessoa digitava os dados da vaga que havia encontrado.'],
      ['elo-painel', 'O painel do elo', 'Candidaturas, etapas e próximos compromissos já apareciam no painel inicial.'],
    ],
  },
  {
    label: 'Busca e fontes', date: '30 nov 2026', commit: '1407256',
    title: 'A busca ganhou duas páginas.',
    text: 'Em Buscar vagas, reunimos anúncios selecionados de diferentes plataformas, com filtros por origem, local e modelo de trabalho. Em Fontes de vagas, a pessoa escolhe quais fontes incluir e pode importar outras.',
    flow: [
      {icon: Layers3, label: 'Fontes de vagas', title: 'Escolher as fontes', detail: 'LinkedIn, InfoJobs, Gupy e comunidade'},
      {icon: Search, label: 'Buscar vagas', title: 'Filtrar oportunidades', detail: 'Uma busca entre as fontes habilitadas'},
    ],
    screens: [
      ['elo-busca', 'Buscar vagas', 'A busca e os filtros reúnem os resultados das fontes habilitadas.'],
      ['elo-fontes', 'Fontes de vagas', 'Cada fonte pode ser ativada ou desativada na seleção.'],
    ],
  },
  {
    label: 'Inscrição', date: '30 nov 2026', commit: '1407256',
    title: 'Da inscrição ao quadro.',
    text: 'A inscrição continua no site de origem. Ao voltar e clicar em “Já me inscrevi”, a pessoa registra a candidatura como enviada. Empresa, cargo e link vêm da vaga escolhida. Confirmar a mesma vaga outra vez mantém um único registro.',
    flow: [
      {icon: ExternalLink, label: 'No site de origem', title: 'Enviar a inscrição', detail: 'O anúncio abre em outra aba'},
      {icon: Check, label: 'De volta ao elo', title: 'Já me inscrevi', detail: 'A candidatura entra na etapa Enviada'},
    ],
    screens: [
      ['elo-vaga', 'As duas ações da vaga', '“Ver vaga na origem” abre o anúncio. “Já me inscrevi” registra a candidatura.'],
      ['elo-candidatura', 'O registro preenchido', 'Após a confirmação, os detalhes da candidatura guardam a empresa, a origem e o link.'],
    ],
  },
  {
    label: 'Marca sigo', date: '30 nov 2026', commit: '835adc9', graphic: 'brand',
    title: 'O elo passou a se chamar sigo.',
    text: 'A página inicial trocou os cartões de prévia por uma cena 3D. Nela, uma vaga avança até a entrevista e se transforma em lembrete. O novo símbolo acompanha a mudança de nome, e “Explorar vagas” leva direto à busca.',
    screens: [
      ['elo-inicio', 'A abertura do elo', 'A página inicial apresentava a proposta com cartões de candidatura e entrevista.'],
      ['sigo-inicio', 'A abertura do sigo', 'A nova marca, a cena da entrevista e o botão “Explorar vagas” ocupam a primeira tela.'],
    ],
  },
  {
    label: 'Ajustes finais', date: '07 dez 2026',
    title: 'Rolagem mais leve e novas preferências.',
    text: 'Depois de observar travamentos, passamos a recalcular as posições das seções quando o layout muda. As animações continuam. No perfil, acrescentamos os temas claro e escuro e a opção de sair da conta mantendo os registros locais.',
    screens: [
      ['sigo-claro', 'Preferências no tema claro', 'A escolha do tema fica em Perfil e preferências e é salva no navegador.'],
      ['sigo-escuro', 'O mesmo painel no tema escuro', 'Ao escolher Escuro, os controles mantêm suas posições e a paleta muda.'],
      ['sigo-sessao', 'Sair da conta', 'A seção Sessão reúne a ação de sair e explica o que acontece com os dados.'],
    ],
  },
];

function StageGraphic({step}) {
  if (step.flow) {
    return <div className="ev-art ev-flow">
      {step.flow.map(({icon: Icon, label, title, detail}, i) => <React.Fragment key={label}>
        {i === 1 && <div className="ev-connector" aria-hidden="true"><ChevronRight size={16}/></div>}
        <div className="ev-flow-card"><span className="ev-icon"><Icon size={23}/></span><div>
          <small>{label}</small><strong>{title}</strong><p>{detail}</p>
        </div></div>
      </React.Fragment>)}
    </div>;
  }
  if (step.graphic === 'brand') {
    return <div className="ev-art ev-brands" aria-label="Mudança de identidade do elo para o sigo">
      <div><small>Primeira versão</small><strong>elo</strong></div>
      <ChevronRight size={28}/>
      <div><small>Nova identidade</small><img src="/brand/sigo-logo-clara.svg" alt="sigo" width="148" height="60"/></div>
    </div>;
  }
  return <div className="ev-art ev-metric">
    <p>Leituras de posição durante a rolagem</p>
    <div><span><small>Antes</small><strong>1.280</strong></span><ChevronRight size={28}/><span><small>Depois</small><strong>0</strong></span></div>
    <p>Comparação técnica no navegador durante a mesma rolagem de 128 quadros.</p>
  </div>;
}

export default function Evolution() {
  const [current, setCurrent] = useState(0);
  const [screen, setScreen] = useState(0);
  const [showScreens, setShowScreens] = useState(false);
  const gallery = useRef(null);
  const stage = useRef(null);
  const step = steps[current];
  const [image, caption, description] = step.screens[screen] || step.screens[0];

  function changeStage(index) {
    if (index < 0 || index >= steps.length || index === current) return;
    setCurrent(index);
    setScreen(0);
    if (stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({block: 'start'});
  }

  function openScreens() {
    setScreen(0);
    setShowScreens(true);
    gallery.current.showModal();
  }

  useEffect(() => {
    function handleKey(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      if (gallery.current.open) {
        setScreen(i => Math.max(0, Math.min(step.screens.length - 1, i + direction)));
      } else changeStage(current + direction);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [current]);

  return <div className="ev-page">
    <header className="ev-header"><div className="ev-width"><div className="ev-header-title"><Brand/><span>Apresentação do projeto</span></div><Link to="/sobre">Sobre o projeto <ChevronRight size={15}/></Link></div></header>
    <main className="ev-width ev-main">
      <div className="ev-intro"><div><p className="ev-kicker">Evolução do protótipo</p><h1>Do elo ao <em>sigo.</em></h1></div>
        <p>Como o protótipo passou do registro manual à busca de vagas e ao acompanhamento das inscrições.</p>
      </div>
      <nav className="ev-timeline" aria-label="Etapas da evolução">
        {steps.map(({label}, i) => <button type="button" key={label} aria-current={i === current ? 'step' : undefined} onClick={() => changeStage(i)}>
          <span>{String(i + 1).padStart(2, '0')}</span>{label}
        </button>)}
      </nav>
      <section ref={stage} className="ev-stage" aria-labelledby="ev-stage-title">
        <div className="ev-stage-copy" aria-live="polite">
          <div className="ev-meta"><strong>{step.date}</strong>
            {step.commit ? <a href={`https://github.com/I-Samuel-I/ux-prototipo/commit/${step.commit}`} target="_blank" rel="noreferrer">Commit {step.commit} <ExternalLink size={12}/></a> : <span>Versão local</span>}
          </div>
          <h2 id="ev-stage-title">{step.title}</h2><p>{step.text}</p>
          <button className="ev-show" type="button" onClick={openScreens} aria-haspopup="dialog"><Eye size={18}/>Mostrar telas desta etapa</button>
        </div>
        <StageGraphic step={step}/>
      </section>
      <div className="ev-controls">
        <p>Etapa <strong>{current + 1}</strong> de {steps.length}</p>
        <div><button type="button" disabled={current === 0} onClick={() => changeStage(current - 1)}><ChevronLeft size={16}/>Anterior</button>
          <button type="button" disabled={current === steps.length - 1} onClick={() => changeStage(current + 1)}>Próxima<ChevronRight size={16}/></button></div>
      </div>
    </main>
    <dialog className="ev-gallery" ref={gallery} aria-labelledby="ev-image-caption" aria-describedby="ev-image-description"
      onClose={() => setShowScreens(false)} onClick={event => {if (event.target === gallery.current) gallery.current.close();}}>
      <div className="ev-gallery-inner">
        <header><div><p className="ev-kicker">{step.label} · Tela {screen + 1} de {step.screens.length}</p><h2 id="ev-image-caption">{caption}</h2></div>
          <button type="button" aria-label="Fechar exemplos" onClick={() => gallery.current.close()}><X size={21}/></button></header>
        <div className="ev-image">{showScreens && <img src={`/assets/evolucao/${image}.webp`} alt={caption}/>}</div>
        <div className="ev-gallery-footer"><div aria-live="polite"><p id="ev-image-description">{description}</p>
          <a href={`/assets/evolucao/${image}.webp`} target="_blank" rel="noreferrer">Abrir em tamanho original <ExternalLink size={13}/></a></div>
          <div className="ev-image-controls"><button type="button" aria-label="Tela anterior" disabled={screen === 0} onClick={() => setScreen(screen - 1)}><ChevronLeft size={19}/></button>
            <button type="button" aria-label="Próxima tela" disabled={screen === step.screens.length - 1} onClick={() => setScreen(screen + 1)}><ChevronRight size={19}/></button></div>
        </div>
      </div>
    </dialog>
  </div>;
}
