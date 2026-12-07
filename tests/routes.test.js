import test,{after,before} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
import {DEFAULT_DISCOVERY,OPPORTUNITIES,registerOpportunity,parseSourcePackage} from '../src/opportunities.js';
import {readFile} from 'node:fs/promises';

let server,App,AppProvider;
const storage=new Map();
const originalWindow=globalThis.window,originalStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
before(async()=>{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}});
  server=await createServer({server:{middlewareMode:true},appType:'custom'});
  App=(await server.ssrLoadModule('/src/App.jsx')).default;
  AppProvider=(await server.ssrLoadModule('/src/context.jsx')).AppProvider;
});
after(async()=>{await server?.close();if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;if(originalStorage===undefined)delete globalThis.localStorage;else Object.defineProperty(globalThis,'localStorage',originalStorage);});
function render(path,values={}) {
  storage.clear();for(const [key,value] of Object.entries(values))storage.set(key,JSON.stringify(value));
  globalThis.window={location:{pathname:path,search:''}};
  return renderToStaticMarkup(React.createElement(AppProvider,null,React.createElement(App)));
}
test('telas de entrada e painel oferecem acesso à busca',()=>{
  assert.match(render('/'),/href="\/vagas"/);
  assert.match(render('/painel'),/Buscar vagas/);
});
test('o perfil apresenta o tema salvo e a ação de sair',()=>{
  for(const theme of ['light','dark']){
    const html=render('/perfil',{'sigo-theme-v1':theme});
    assert.match(html,/Tema da interface/);
    assert.match(html,new RegExp('checked="" value="'+theme+'"'));
    assert.match(html,/>Sair da conta<\/button>/);
  }
});
test('ao sair, rotas pessoais mostram a entrada e a pesquisa continua pública',()=>{
  const saved={'sigo-session-v1':'signed-out'};
  for(const route of ['/perfil','/painel','/agenda','/candidaturas/orbita','/primeiros-passos']){
    const html=render(route,saved);
    assert.match(html,/Entrar no sigo/);
    assert.doesNotMatch(html,/sidebar-user/);
  }
  assert.match(render('/sobre',saved),/Equipe Fluxo Noturno/);
  assert.doesNotMatch(render('/sobre',saved),/sidebar-user/);
});
test('a busca apresenta links externos, detalhes e inscrição sem expor fontes não aceitas',()=>{
  const html=render('/vagas');
  assert.match(html,/5 oportunidades encontradas/);
  assert.match(html,/Innvo Labs/);
  assert.match(html,/target="_blank" rel="noopener noreferrer"/);
  assert.match(html,/Já me inscrevi/);
  assert.doesNotMatch(html,/Metadados Assessorias e Sistemas/);
});
test('as escolhas persistidas de comunidade alteram o catálogo apresentado',()=>{
  const html=render('/vagas',{'elo-discovery-v1':{...DEFAULT_DISCOVERY,communityEnabled:true}});
  assert.match(html,/7 oportunidades encontradas/);
  assert.match(html,/Metadados Assessorias e Sistemas/);
  assert.match(render('/fontes'),/Comunidade desabilitada/);
});
test('uma inscrição persistida aparece na busca, na lista, nos detalhes e no formulário de edição',()=>{
  const vacancy=OPPORTUNITIES.find(item=>item.sourceId==='programathor');
  const job=registerOpportunity([],vacancy,'ProgramaThor','2026-11-30','registered').job;
  const values={'elo-discovery-v1':{...DEFAULT_DISCOVERY,communityEnabled:true},'elo-jobs-v1':[job]};
  assert.match(render('/vagas',values),/Inscrito · acompanhar/);
  assert.match(render('/candidaturas',values),/Metadados Assessorias e Sistemas/);
  assert.match(render('/candidaturas/registered',values),/Inscrição confirmada por você/);
  assert.match(render('/candidaturas/registered/editar',values),/<option selected="">ProgramaThor<\/option>/);
  const disabled={...values,'elo-discovery-v1':DEFAULT_DISCOVERY};
  assert.match(render('/candidaturas',disabled),/Metadados Assessorias e Sistemas/);
});
test('pacotes importados reaparecem após recarregar e a edição mantém sua origem',async()=>{
  const sample=JSON.parse(await readFile(new URL('../public/fontes-exemplo.json',import.meta.url),'utf8'));
  const source=parseSourcePackage(sample,'community-custom');
  const job=registerOpportunity([],source.opportunities[0],source.name,'2026-11-30','custom').job;
  const values={'elo-source-packages-v1':[source],'elo-discovery-v1':{...DEFAULT_DISCOVERY,communityEnabled:true},'elo-jobs-v1':[job]};
  assert.match(render('/fontes',values),/Seleção de desenvolvimento web/);
  assert.match(render('/vagas',values),/Seleção de desenvolvimento web/);
  assert.match(render('/candidaturas/custom/editar',values),/<option selected="">Seleção de desenvolvimento web<\/option>/);
});
