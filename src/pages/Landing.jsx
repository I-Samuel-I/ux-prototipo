import React, { useRef, useState } from 'react';
import {CalendarDays, Check, CheckCheck, Clock3, Layers3, Menu, Search, X} from '../components/icons';
import { Link } from '../context.jsx';
import { Brand } from '../components/ui.jsx';
import './landing.css';
import HeroScene from './HeroScene';
import './hero-layout.css';
import useLandingMotion from './useLandingMotion';
import useSmoothScroll from './useSmoothScroll';
import './landing-motion.css';

const quote = "Eu me candidato a várias vagas, mas depois fica difícil lembrar onde me candidatei e em que etapa está cada processo.";

const quoteWords = quote.split(' ');

const story = [
  { eyebrow: 'GUARDE O QUE IMPORTA', title: <>Uma vaga nova.<br />Um lugar para <em>guardar.</em></>, text: 'Achou no LinkedIn, no site da empresa ou em uma conversa? Registre os detalhes essenciais e tenha tudo à mão, quando precisar.', tags: ['Empresa e cargo', 'Origem da vaga', 'Suas anotações'] },
  { eyebrow: 'ENXERGUE SEU CAMINHO', title: <>Menos “em que pé está?”.<br />Mais <em>clareza.</em></>, text: 'Cada processo tem seu próprio ritmo. Atualize as etapas e veja suas candidaturas em um quadro que acompanha o seu momento.', tags: ['Etapas visíveis', 'Histórico organizado', 'Atualização por você'] },
  { eyebrow: 'CHEGUE NO SEU TEMPO', title: <>O próximo passo<br />merece um <em>lembrete.</em></>, text: 'A entrevista de amanhã. O teste de sexta. Organize seus compromissos e deixe espaço na cabeça para se preparar.', tags: ['Agenda de entrevistas', 'Prazos de testes', 'Lembretes sob controle'] },
];

function StoryVisual({ active }) {
  return <div className={`lp-story-canvas lp-story-canvas-${active}`}>
    {story.map((_, index) => <div className={`lp-story-window ${index === active ? 'is-current' : index < active ? 'is-before' : 'is-after'}`} key={index} aria-hidden={index !== active}>
      <div className="lp-window-bar"><div><i /><i /><i /></div><span>seu espaço de possibilidades</span><Layers3 size={15} /></div>
      {index === 0 && <div className="lp-window-content"><div className="lp-preview-heading"><h4>Um novo começo.</h4><p>Vamos guardar essa oportunidade?</p></div><label>Empresa<div className="lp-fake-input">Órbita Studio</div></label><label>Cargo<div className="lp-fake-input">Designer de produto</div></label><div className="lp-fake-two"><label>Origem<div className="lp-fake-input">LinkedIn</div></label><label>Etapa<div className="lp-fake-input">Candidatura enviada</div></label></div><div className="lp-fake-submit"><Check size={16} /> Candidatura organizada</div></div>}
      {index === 1 && <div className="lp-window-content lp-preview-board"><div className="lp-preview-heading"><h4>Cada passo conta.</h4><p>Seu caminho fica mais fácil de enxergar.</p></div><div className="lp-mini-board"><div><span className="lp-board-title">Enviadas <b>2</b></span><div className="lp-mini-job"><span className="lp-mini-logo lp-mini-logo-lime">l.</span><strong>UX Designer</strong><small>Lume</small></div><div className="lp-mini-job"><span className="lp-mini-logo lp-mini-logo-peach">n</span><strong>Product Designer</strong><small>Nuvem</small></div></div><div><span className="lp-board-title">Entrevista <b>1</b></span><div className="lp-mini-job lp-mini-job-active"><span className="lp-mini-logo lp-mini-logo-purple">ó</span><strong>Designer de produto</strong><small>Órbita Studio</small><span className="lp-mini-job-note"><CalendarDays size={12} /> Amanhã, 14h</span></div></div></div><div className="lp-board-bottom"><CheckCheck size={16} /> Atualizado por você. No seu tempo.</div></div>}
      {index === 2 && <div className="lp-window-content"><div className="lp-preview-heading"><h4>Tem coisa boa vindo.</h4><p>Um espaço para os seus próximos passos.</p></div><div className="lp-mini-week">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((day, i) => <div className={i === 2 ? 'lp-day-selected' : ''} key={i}><span>{day}</span><strong>{23 + i}</strong></div>)}</div><div className="lp-mini-event"><span className="lp-event-time">14:00</span><div><span>ENTREVISTA</span><h5>Vamos conversar, Lucas?</h5><p>Órbita Studio · Google Meet</p></div></div><div className="lp-mini-reminder"><Clock3 size={17} /><div><strong>Um lembrete do que importa</strong><span>Confira seus compromissos na agenda.</span></div></div></div>}
    </div>)}
    <div className="lp-story-stage-indicator" aria-hidden="true">{story.map((_, i) => <span className={i === active ? 'is-active' : ''} key={i} />)}</div>
  </div>;
}

export default function Landing() {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const root = useRef(null);
  const scrollTo = useSmoothScroll();
  useLandingMotion(root, setActive);
  const goTo = id => { scrollTo(id); setMenuOpen(false); };

  return <div ref={root} className="lp-page lp-motion-landing">
    <div className="lp-reading-progress" aria-hidden="true"><span/></div>
    <header className="lp-header"><div className="lp-header-inner"><Brand /><nav className={menuOpen ? 'lp-nav lp-nav-open' : 'lp-nav'} aria-label="Navegação principal"><Link to="/vagas">Buscar vagas</Link><button onClick={() => goTo('como-funciona')}>Como funciona</button><button onClick={() => goTo('feito-para-voce')}>Feito para você</button><button onClick={() => goTo('a-pesquisa')}>A pesquisa</button></nav><div className="lp-nav-actions"><Link to="/entrar" className="lp-login">Entrar</Link><Link to="/painel" className="lp-button lp-button-small">Experimentar o sigo</Link></div><button className="lp-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button></div></header>
    <main>
      <section className="lp-hero lp-container lp-hero-v2" aria-labelledby="hero-title">
        <div className="lp-hero-copy">
          <h1 id="hero-title"><span className="lp-hero-title-line">Seu próximo</span>{' '}<em className="lp-hero-title-answer">sim<span className="lp-hero-title-stop">.</span></em></h1>
          <p>Suas candidaturas em ordem.<br/>Sua carreira em movimento.</p>
          <div className="lp-hero-actions"><Link to="/vagas" className="lp-button lp-hero-primary"><Search size={18}/>Explorar vagas</Link><button className="lp-hero-secondary" onClick={() => goTo('como-funciona')}>Como funciona</button></div>
        </div>
        <HeroScene/>
      </section>

      <section className="lp-friction lp-flow-section" data-scroll-section="flow" aria-labelledby="flow-title">
        <div className="lp-flow-sticky">
          <div className="lp-flow-sources" aria-hidden="true"><span>LinkedIn.</span><span>E-mail.</span><span>WhatsApp.</span><span>Caderno.</span></div>
          <div className="lp-flow-message"><span className="lp-eyebrow">A SUA BUSCA MERECE ESPAÇO.</span><h2 id="flow-title">Menos abas.<br/>Mais <em>clareza.</em></h2><p>Suas candidaturas, em um só lugar.</p></div>
          <div className="lp-flow-line" aria-hidden="true"><span/></div>
        </div>
      </section>

      <section className="lp-story-section lp-container" id="como-funciona" data-scroll-section="story"><div className="lp-section-heading" data-reveal><span className="lp-eyebrow">UM POUCO DE ORDEM. UM MUNDO DE POSSIBILIDADES.</span><h2>Do “me candidatei”<br />ao <em>“consegui”.</em></h2></div><div className="lp-scrolly"><div className="lp-story-visual"><StoryVisual active={active} /></div><div className="lp-story-steps">{story.map((item, i) => <article className={`lp-story-step ${active === i ? 'lp-step-active' : ''}`} key={item.eyebrow} data-step={i} aria-current={active === i ? 'step' : undefined}><span className="lp-eyebrow">{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><div className="lp-story-tags">{item.tags.map(tag => <span key={tag}><Check size={13} />{tag}</span>)}</div></article>)}</div></div></section>

      <section className="lp-for-you lp-container" id="feito-para-voce" data-scroll-section="people"><div className="lp-for-you-heading" data-reveal><span className="lp-eyebrow">A BUSCA É SUA. O APOIO PODE SER NOSSO.</span><h2>Seu momento.<br /><em>Seu ritmo.</em></h2><p>Primeiro emprego, uma mudança de carreira ou um novo começo. Cabe no sigo.</p></div><div className="lp-quote-card"><span className="lp-quote-mark">“</span><blockquote><span className="sr-only">{quote}</span><span className="lp-quote-words" aria-hidden="true" style={{'--quote-length': quoteWords.length + 1}}>{quoteWords.map((word, index) => <React.Fragment key={index}><span className="lp-quote-word" data-word={word} style={{'--word': index}}>{word}</span>{' '}</React.Fragment>)}</span></blockquote><div className="lp-quote-author"><span>LA</span><div><strong>Lucas Almeida</strong><p>Persona fictícia baseada na pesquisa</p></div></div></div><div className="lp-less-card"><div><span className="lp-eyebrow">PRA TIRAR UM PESO DA CABEÇA</span><h3>Menos “onde<br />foi mesmo?”.<br /><em>Mais “tá aqui”.</em></h3></div><div className="lp-search-illustration"><Search size={21} /><span>Uma vaga, uma data, um contato.</span><span className="lp-search-caret" /></div><p>Seus registros e anotações, juntos.<br />Para encontrar sem precisar recomeçar.</p></div></section>

      <section className="lp-research lp-container" id="a-pesquisa" data-scroll-section="research"><div className="lp-research-heading" data-reveal><span className="lp-eyebrow">COMEÇAMOS ESCUTANDO</span><h2>Antes de uma interface,<br /><em>pessoas reais.</em></h2><p>O sigo nasceu de uma pesquisa acadêmica sobre a experiência de quem procura emprego pela internet.</p><Link to="/sobre" className="lp-text-link">Conheça a pesquisa</Link></div><div className="lp-research-detail"><span className="lp-research-number">3<span>conversas.<br />Muitos pontos em comum.</span></span><div className="lp-research-findings"><p>Informações espalhadas entre plataformas.</p><p>Prazos e contatos difíceis de acompanhar.</p><p>Vontade de ter mais clareza na busca.</p></div><small>Pesquisa qualitativa com três participantes. Os achados orientam este protótipo e ainda precisam de validação com mais pessoas.</small></div></section>

      <section className="lp-final-cta" data-scroll-section="final"><div className="lp-final-iris" aria-hidden="true"/><div className="lp-container lp-final-inner"><span className="lp-eyebrow">NEM TODO PASSO PRECISA SER GRANDE.</span><h2><span className="lp-final-line"><span>Que tal começar</span></span>{' '}<span className="lp-final-line"><span>pelo <em>próximo?</em></span></span></h2><p>Um lugar para organizar possibilidades.<br />E seguir com um pouco mais de leveza.</p><Link to="/painel" className="lp-button lp-button-lime">Conhecer meu espaço</Link><span className="lp-final-note">Protótipo interativo · Sem cadastro obrigatório</span></div></section>
    </main>
    <footer className="lp-footer lp-container"><div className="lp-footer-top" data-reveal><div><Brand /><p>Entre você e o que vem depois.</p></div><div className="lp-footer-links"><Link to="/sobre">Sobre o projeto</Link><Link to="/painel">Explorar o protótipo</Link><Link to="/entrar">Entrar</Link></div></div><div className="lp-footer-bottom"><span>© {new Date().getFullYear()} sigo · Um projeto da Equipe Fluxo Noturno.</span><span>Samuel Gomes Araújo e Kaio Cesar · 4º Período B</span><span>Feito de escuta e possibilidades</span></div></footer>
  </div>;
}
