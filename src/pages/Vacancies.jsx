import React,{useState} from 'react';
import {Search,X,MapPin,BriefcaseBusiness,ExternalLink,Check,SlidersHorizontal,Layers3} from '../components/icons';
import {useApp,Link} from '../context';
import {PageHeading,CompanyMark,EmptyState,Modal} from '../components/ui';
import {SourceMark,CommunityPreference} from '../components/JobSources';
import {CATALOG_UPDATED_AT,enabledSources,filterOpportunities,findApplication,linkHost} from '../opportunities';
import {formatDate} from '../data';
import './discovery.css';

function ApplyAction({vacancy}) {
  const {jobs,markOpportunityApplied}=useApp();
  const application=findApplication(jobs,vacancy);
  return application?<Link to={`/candidaturas/${application.id}`} className="button vac-applied"><Check size={17}/>Inscrito · acompanhar</Link>:<button type="button" className="button button-outline" onClick={()=>markOpportunityApplied(vacancy)}><Check size={17}/>Já me inscrevi</button>;
}

export default function Vacancies() {
  const {jobSources,opportunities,discovery,jobs}=useApp();
  const [query,setQuery]=useState(''),[sourceId,setSourceId]=useState(''),[mode,setMode]=useState(''),[location,setLocation]=useState(''),[applied,setApplied]=useState(''),[details,setDetails]=useState(null);
  const sources=enabledSources(jobSources,discovery);
  // A source that was disabled on this screen must not leave an invisible filter behind.
  const selectedSource=sources.some(source=>source.id===sourceId)?sourceId:'';
  const filtered=filterOpportunities(opportunities,jobSources,discovery,{query,sourceId:selectedSource,mode,location,applied},jobs);
  const hasFilters=Boolean(query||selectedSource||mode||location||applied);
  const clear=()=>{setQuery('');setSourceId('');setMode('');setLocation('');setApplied('');};
  const detailSource=details&&jobSources.find(source=>source.id===details.sourceId);
  return <div className="vac-page page-enter">
    <PageHeading eyebrow="BUSCA DE OPORTUNIDADES" title={<>Seu próximo passo<br/>pode estar aqui.</>} description="Encontre vagas de diferentes sites e acompanhe suas inscrições em um só lugar."><Link className="button button-outline" to="/fontes"><Layers3 size={18}/>Gerenciar fontes</Link></PageHeading>
    <section className="vac-search-panel" aria-label="Buscar vagas">
      <div className="vac-search-intro"><span className="icon-badge"><Search size={22}/></span><div><h2>Uma busca. Diferentes caminhos.</h2><p>LinkedIn, InfoJobs, Gupy e as fontes que você escolher.</p></div></div>
      <label className="vac-search-field"><Search size={21}/><span className="sr-only">Buscar vagas por cargo, empresa ou tecnologia</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Busque por cargo, empresa ou tecnologia"/>{query&&<button type="button" className="icon-button" aria-label="Limpar busca de vagas" onClick={()=>setQuery('')}><X size={18}/></button>}</label>
      <div className="vac-search-foot"><span>{sources.length} {sources.length===1?'fonte ativa':'fontes ativas'}</span><span>Inscreva-se no site de origem. Organize-se por aqui.</span></div>
    </section>
    <div className="vac-layout">
      <aside className="vac-filters panel" aria-label="Filtros de vagas">
        <div className="vac-filter-heading"><h2>Refine sua busca</h2><SlidersHorizontal size={18}/></div>
        <label>Fonte<select value={selectedSource} onChange={event=>setSourceId(event.target.value)}><option value="">Todas as fontes ativas</option>{sources.map(source=><option key={source.id} value={source.id}>{source.name}</option>)}</select></label>
        <label>Modelo de trabalho<select value={mode} onChange={event=>setMode(event.target.value)}><option value="">Todos os modelos</option>{['Remoto','Híbrido','Presencial','Não informado'].map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Cidade ou região<input value={location} onChange={event=>setLocation(event.target.value)} placeholder="Ex.: São Paulo ou Brasil"/></label>
        <label>Suas inscrições<select value={applied} onChange={event=>setApplied(event.target.value)}><option value="">Todas as vagas</option><option value="no">Ainda não me inscrevi</option><option value="yes">Já me inscrevi</option></select></label>
        {hasFilters&&<button type="button" className="button button-ghost" onClick={clear}>Limpar filtros</button>}
        <div className="vac-filter-community"><CommunityPreference compact/><Link className="text-link" to="/fontes">Escolher fontes</Link></div>
      </aside>
      <section className="vac-results" aria-label="Resultados da busca">
        <div className="vac-results-heading"><h2 aria-live="polite" aria-atomic="true">{filtered.length} {filtered.length===1?'oportunidade encontrada':'oportunidades encontradas'}</h2><span>Seleção de links</span></div>
        {!filtered.length?<div className="panel"><EmptyState title={sources.length?'Nenhuma vaga com esses filtros.':'Escolha de onde começar.'} description={sources.length?'Experimente outro termo, ajuste os filtros ou habilite mais fontes.':'Ative uma fonte para consultar suas oportunidades.'} action={hasFilters?<button className="button button-primary" onClick={clear}>Limpar filtros</button>:<Link className="button button-primary" to="/fontes">Gerenciar fontes</Link>}/></div>:<div className="vac-grid">{filtered.map(vacancy=>{
          const source=jobSources.find(item=>item.id===vacancy.sourceId);
          return <article className="panel vac-card" key={vacancy.id}>
            <div className="vac-card-top"><CompanyMark name={vacancy.company}/><span className="vac-origin"><SourceMark source={source}/>{source.name}</span></div>
            <h3><a href={vacancy.url} target="_blank" rel="noopener noreferrer" aria-label={`${vacancy.role} na ${vacancy.company} — abrir no site de origem em nova aba`}>{vacancy.role}</a></h3>
            <p className="vac-company">{vacancy.company}</p>
            <div className="vac-facts"><span><MapPin size={15}/>{vacancy.location} · {vacancy.mode}</span><span><BriefcaseBusiness size={15}/>{vacancy.level} · {vacancy.contract}</span></div>
            <p className="vac-description">{vacancy.description}</p>
            <div className="vac-tags">{vacancy.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
            <div className="vac-salary"><span>Remuneração</span><strong>{vacancy.salary}</strong></div>
            <button type="button" className="text-link vac-details-link" onClick={()=>setDetails(vacancy)} aria-label={`Ver detalhes de ${vacancy.role} na ${vacancy.company}`}>Ver detalhes</button>
            <div className="vac-card-actions"><a className="button button-primary" href={vacancy.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/>Ver vaga na origem</a><ApplyAction vacancy={vacancy}/></div>
            <p className="vac-card-host">{source.kind==='community'?'Fonte da comunidade · ':''}{linkHost(vacancy.url)}</p>
          </article>;
        })}</div>}
        <div className="vac-catalog-note"><p>Links selecionados em {formatDate(CATALOG_UPDATED_AT,{year:'numeric'})}. A disponibilidade e as informações completas são confirmadas no site de origem.</p><p>Catálogo pré-cadastrado para este protótipo, sem atualização automática. Abrir uma vaga não registra uma inscrição.</p></div>
      </section>
    </div>
    {details&&<Modal title={details.role} description={details.company} wide onClose={()=>setDetails(null)}><div className="vac-detail-content"><div className="vac-detail-origin"><SourceMark source={detailSource}/><strong>{detailSource.name}</strong><span>{detailSource.kind==='community'?'Fonte da comunidade':'Fonte do sigo'}</span></div><dl className="vac-detail-facts"><div><dt>Local e modelo</dt><dd>{details.location} · {details.mode}</dd></div><div><dt>Nível e contrato</dt><dd>{details.level} · {details.contract}</dd></div><div><dt>Remuneração</dt><dd>{details.salary}</dd></div></dl><h3>Sobre a oportunidade</h3><p>{details.description}</p>{details.requirements.length>0&&<><h3>O que considerar</h3><ul>{details.requirements.map(item=><li key={item}>{item}</li>)}</ul></>}<p className="vac-destination">Site de destino: <strong>{linkHost(details.url)}</strong></p><div className="vac-detail-instruction"><Check size={19}/><p>Enviou sua candidatura no site externo? Volte e clique em <strong>Já me inscrevi</strong> para começar o acompanhamento no sigo.</p></div><div className="modal-actions"><ApplyAction vacancy={details}/><a className="button button-primary" href={details.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={17}/>Abrir vaga no site de origem</a></div></div></Modal>}
  </div>;
}
