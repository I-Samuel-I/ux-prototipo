import React,{useState} from 'react';
import {Layers3,ExternalLink,Check,Plus,ChevronLeft,Info} from '../components/icons';
import {useApp,Link} from '../context';
import {PageHeading,Modal} from '../components/ui';
import {CommunityPreference,SourceMark} from '../components/JobSources';
import {enabledSources,linkHost,parseSourcePackage,loadSourcePackage} from '../opportunities';
import {uid} from '../data';
import './discovery.css';

function ImportSource({onClose}) {
  const {installSourcePackage,jobSources}=useApp();
  const [preview,setPreview]=useState(null),[error,setError]=useState(''),[reading,setReading]=useState(false),[mode,setMode]=useState('link'),[packageURL,setPackageURL]=useState('');
  function showPreview(parsed) {
    if(jobSources.some(source=>source.name.toLocaleLowerCase('pt-BR')===parsed.name.toLocaleLowerCase('pt-BR')))throw new Error('Você já tem uma fonte com esse nome.');
    setPreview(parsed);
  }
  const showError=error=>setError(error instanceof SyntaxError?'Não foi possível ler esse pacote. Use um pacote JSON no formato sigo.':error.name==='AbortError'?'O pacote demorou para responder. Tente novamente ou importe o arquivo.':error.message);
  async function readLink() {
    setPreview(null);setError('');setReading(true);
    try {showPreview(await loadSourcePackage(packageURL,`community-${uid()}`));} catch(error){showError(error);} finally {setReading(false);}
  }
  async function readFile(event) {
    const file=event.target.files?.[0];setPreview(null);setError('');if(!file)return;
    if(file.size>200*1024){setError('Escolha um pacote de até 200 KB.');return;}
    setReading(true);
    try {
      showPreview(parseSourcePackage(await file.text(),`community-${uid()}`));
    } catch(error) {showError(error);} finally {setReading(false);}
  }
  return <Modal title="Adicionar uma fonte" description="Importe um pacote de links compartilhado pela comunidade. Confira a prévia antes de adicionar." onClose={onClose}>
    <form className="form-stack source-import" onSubmit={event=>{event.preventDefault();if(reading)return;if(preview){installSourcePackage(preview);onClose();}else if(mode==='link')readLink();}}>
      <div className="source-import-modes" aria-label="Como adicionar a fonte">{[['link','Colar link'],['file','Arquivo']].map(([value,label])=><button type="button" key={value} aria-pressed={mode===value} disabled={reading} onClick={()=>{setMode(value);setPreview(null);setError('');}}>{label}</button>)}</div>
      {mode==='link'?<><label>Link do pacote de vagas<input type="url" required value={packageURL} disabled={reading} onChange={event=>{setPackageURL(event.target.value);setPreview(null);setError('');}} placeholder="https://exemplo.com/vagas.json" aria-describedby="source-package-help"/></label><button type="button" className="button button-outline" disabled={reading||!packageURL} onClick={readLink}>Conferir pacote</button></>:<label>Pacote de vagas<input type="file" accept=".json,application/json" disabled={reading} onChange={readFile} aria-describedby="source-package-help"/></label>}
      <p id="source-package-help" className="source-help">Use um pacote de links no formato sigo, com até 100 vagas e 200 KB. <a href="/fontes-exemplo.json" download className="text-link">Baixar exemplo</a></p>
      {reading&&<p role="status">Lendo pacote…</p>}{error&&<p className="source-import-error" role="alert">{error}</p>}
      {preview&&<div className="source-package-preview"><strong>{preview.name}</strong><p>{preview.description}</p><span>{linkHost(preview.url)} · {preview.opportunities.length} {preview.opportunities.length===1?'vaga':'vagas'}</span><ul>{preview.opportunities.map(vacancy=><li key={vacancy.id}><strong>{vacancy.role}</strong><span>{vacancy.company} · {linkHost(vacancy.url)}</span></li>)}</ul></div>}
      <p className="source-help">O pacote será adicionado apenas neste navegador. A importação não publica nem aprova uma fonte para outras pessoas.</p>
      <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancelar</button><button type="submit" className="button button-primary" disabled={!preview||reading}><Plus size={17}/>Adicionar fonte</button></div>
    </form>
  </Modal>;
}

export default function Sources() {
  const {jobSources,opportunities,discovery,toggleJobSource}=useApp();
  const [importing,setImporting]=useState(false);
  const active=enabledSources(jobSources,discovery);
  const groups=[{kind:'elo',title:'Fontes do sigo',description:'Sites pré-cadastrados para você começar. Os links e resumos são selecionados pelo sigo.'},{kind:'community',title:'Fontes da comunidade',description:'Amplie seu catálogo com fontes adicionais, como complementos para sua busca.'}];
  return <div className="vac-page sources-page page-enter"><Link className="back-link" to="/vagas"><ChevronLeft size={17}/>Voltar à busca de vagas</Link>
    <PageHeading eyebrow="SUAS FONTES DE OPORTUNIDADES" title="Mais caminhos. Você escolhe." description="Reúna os sites que fazem sentido para sua busca e controle de onde vêm os resultados."><button type="button" className="button button-primary" onClick={()=>setImporting(true)}><Plus size={18}/>Adicionar fonte</button></PageHeading>
    <CommunityPreference/>
    {groups.map(group=><section className="source-section" key={group.kind} aria-label={group.title}><div className="source-section-heading"><div><h2>{group.title}</h2><p>{group.description}</p></div>{group.kind==='community'&&!discovery.communityEnabled&&<span className="source-paused">Aguardando sua escolha</span>}</div>
      <div className="source-grid">{jobSources.filter(source=>source.kind===group.kind).map(source=>{
        const enabled=active.some(item=>item.id===source.id),chosen=!discovery.disabledSourceIds.includes(source.id),blocked=source.kind==='community'&&!discovery.communityEnabled;
        const count=opportunities.filter(vacancy=>vacancy.sourceId===source.id).length;
        return <article className={`panel source-card ${enabled?'source-card-enabled':''}`} key={source.id}><div className="source-card-top"><SourceMark source={source}/><span className={`source-state ${enabled?'source-state-active':''}`}>{enabled?'Ativa':blocked?'Comunidade desabilitada':'Desativada'}</span></div><h3>{source.name}</h3><p>{source.description}</p><span className="source-attribution">{source.custom?'Adicionada por você':group.kind==='elo'?'Pré-cadastrada pelo sigo':'Catálogo da comunidade · demonstração'}</span><div className="source-card-bottom"><span>{count} {count===1?'link de vaga':'links de vagas'}</span><button type="button" className={`button ${enabled?'button-outline':'button-primary'}`} aria-pressed={enabled} disabled={blocked} aria-label={blocked?`Habilite a comunidade para usar ${source.name}`:`${chosen?'Desativar':'Ativar'} fonte ${source.name}`} onClick={()=>toggleJobSource(source.id)}>{chosen?<Check size={16}/>:<Plus size={16}/>} {blocked?'Habilite a comunidade':chosen?'Desativar':'Ativar fonte'}</button></div><a className="source-site" href={source.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/>{linkHost(source.url)}</a></article>;
      })}</div>
    </section>)}
    <div className="source-explanation"><Info size={21}/><div><h2>As fontes ampliam a busca. O acompanhamento continua no sigo.</h2><p>Abra a vaga no site de origem e faça sua inscrição por lá. Depois, marque “Já me inscrevi” para guardar a candidatura. Desativar uma fonte mantém as candidaturas que você já registrou.</p><p>Este protótipo usa pacotes de links pré-cadastrados e importados. Não há coleta automática de vagas ou moderação pública da comunidade.</p></div></div>
    <div className="source-summary"><span><Layers3 size={18}/>{active.length} {active.length===1?'fonte ativa':'fontes ativas'} na sua busca</span><Link className="button button-primary" to="/vagas">Buscar oportunidades</Link></div>
    {importing&&<ImportSource onClose={()=>setImporting(false)}/>}
  </div>;
}
