import React from 'react';
import {Check,Layers3} from './icons';
import {useApp} from '../context';

export function SourceMark({source}) {
  return <span className={`vac-source-mark vac-source-${source.id}`} aria-hidden="true">{source.initials}</span>;
}

export function CommunityPreference({compact=false}) {
  const {discovery,setCommunityEnabled}=useApp();
  return <div className={`community-preference ${compact?'community-compact':''}`}>
    {!compact&&<span className="icon-badge"><Layers3 size={22}/></span>}
    <div><strong>Incluir fontes da comunidade</strong><p>{compact?'Amplie a busca com fontes adicionais.':'Aceite também os pacotes de links da comunidade. Você escolhe quais fontes usar e pode desativá-las a qualquer momento.'}</p></div>
    <button type="button" className={`community-switch ${discovery.communityEnabled?'is-on':''}`} role="switch" aria-checked={discovery.communityEnabled} aria-label="Incluir fontes da comunidade" onClick={()=>setCommunityEnabled(!discovery.communityEnabled)}><span>{discovery.communityEnabled&&<Check size={12}/>}</span></button>
  </div>;
}
