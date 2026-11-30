import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DEFAULT_DISCOVERY,JOB_SOURCES,OPPORTUNITIES,enabledSources,filterOpportunities,findApplication,registerOpportunity,parseSourcePackage,isSourcePackage,safeExternalURL,canonicalJobURL,loadSourcePackage} from '../src/opportunities.js';

const community={...DEFAULT_DISCOVERY,communityEnabled:true};
const vacancy=OPPORTUNITIES.find(item=>item.sourceId==='programathor');
const sample=JSON.parse(await readFile(new URL('../public/fontes-exemplo.json',import.meta.url),'utf8'));

test('a busca inicial reúne vagas reais de todas as fontes do elo e exclui a comunidade',()=>{
  const results=filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY);
  assert.deepEqual([...new Set(results.map(item=>item.sourceId))].sort(),['gupy','infojobs','linkedin']);
  assert.ok(results.every(item=>safeExternalURL(item.url)));
  assert.equal(new Set(OPPORTUNITIES.map(item=>item.id)).size,OPPORTUNITIES.length);
});
test('a busca combina termos sem diferenciar acentos ou maiúsculas',()=>{
  const results=filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{query:'JUNIOR java innvo'});
  assert.deepEqual(results.map(item=>item.company),['Innvo Labs']);
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{query:'tecnologia'}).length,5);
});
test('origem, localização e modelo de trabalho são filtros cumulativos',()=>{
  const results=filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{sourceId:'infojobs',mode:'Presencial',location:'santo andre'});
  assert.deepEqual(results.map(item=>item.company),['Coop Cooperativa de Consumo']);
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{sourceId:'infojobs',mode:'Remoto'}).length,0);
});
test('fontes da comunidade só participam dos resultados após habilitação',()=>{
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{sourceId:vacancy.sourceId}).length,0);
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,community,{sourceId:vacancy.sourceId}).length,1);
  assert.equal(enabledSources(JOB_SOURCES,community).length,5);
});
test('é possível desativar todas as fontes e a escolha individual sobrevive ao bloqueio da comunidade',()=>{
  const preferences={communityEnabled:true,disabledSourceIds:JOB_SOURCES.map(item=>item.id)};
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,preferences).length,0);
  const disabled={...community,disabledSourceIds:['programathor']};
  assert.ok(!enabledSources(JOB_SOURCES,disabled).some(item=>item.id==='programathor'));
});
test('confirmar inscrição preenche a candidatura e preserva o link e a origem',()=>{
  const result=registerOpportunity([],vacancy,'ProgramaThor','2026-11-30','application-1');
  assert.equal(result.created,true);
  assert.equal(result.job.company,vacancy.company);
  assert.equal(result.job.role,vacancy.role);
  assert.equal(result.job.source,'ProgramaThor');
  assert.equal(result.job.url,vacancy.url);
  assert.equal(result.job.stage,'Enviada');
  assert.equal(result.job.date,'2026-11-30');
  assert.equal(result.job.history.length,1);
  assert.match(result.job.history[0].body,/confirmada por você/);
});
test('confirmar novamente mantém a mesma candidatura e a etapa que já foi atualizada',()=>{
  const first=registerOpportunity([],vacancy,'ProgramaThor','2026-11-30','application-1');
  const jobs=[{...first.job,stage:'Entrevista'}];
  const again=registerOpportunity(jobs,vacancy,'ProgramaThor','2026-12-01','application-2');
  assert.equal(again.created,false);
  assert.equal(again.jobs,jobs);
  assert.equal(again.job.id,'application-1');
  assert.equal(again.job.stage,'Entrevista');
});
test('um link já cadastrado manualmente ou em outro pacote não duplica a candidatura',()=>{
  const jobs=[{id:'manual',url:`${vacancy.url}?utm_source=newsletter#top`,stage:'Em análise'}];
  assert.equal(findApplication(jobs,{...vacancy,id:'other-package'}).id,'manual');
  assert.equal(registerOpportunity(jobs,vacancy,'ProgramaThor','2026-11-30','new').jobs.length,1);
  assert.notEqual(canonicalJobURL('https://example.org/job?id=1'),canonicalJobURL('https://example.org/job?id=2'));
});
test('filtrar inscrições usa os registros existentes sem alterá-los ao desativar uma fonte',()=>{
  const job=registerOpportunity([],vacancy,'ProgramaThor','2026-11-30','application-1').job;
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,community,{applied:'yes'},[job]).length,1);
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,community,{applied:'no'},[job]).length,OPPORTUNITIES.length-1);
  assert.equal(filterOpportunities(OPPORTUNITIES,JOB_SOURCES,DEFAULT_DISCOVERY,{applied:'yes'},[job]).length,0);
  assert.equal(job.stage,'Enviada');
});
test('o pacote de exemplo pode ser importado, persistido e encontrado apenas com a comunidade habilitada',()=>{
  const source=parseSourcePackage(sample,'community-example');
  const restored=JSON.parse(JSON.stringify(source));
  assert.equal(isSourcePackage(restored),true);
  const sources=[...JOB_SOURCES,restored],opportunities=[...OPPORTUNITIES,...restored.opportunities];
  assert.equal(filterOpportunities(opportuniti  es,sources,DEFAULT_DISCOVERY,{sourceId:source.id}).length,0);
  assert.equal(filterOpportunities(opportunities,sources,community,{sourceId:source.id}).length,1);
  assert.equal(restored.opportunities[0].sourceId,source.id);
});
test('pacotes não podem contornar a escolha de comunidade ao restaurar o armazenamento',()=>{
  const source=parseSourcePackage(sample,'community-example');
  assert.equal(isSourcePackage({...source,kind:'elo'}),false);
  assert.equal(isSourcePackage({...source,opportunities:[{...source.opportunities[0],tags:null}]}),false);
});
test('links inválidos e protocolos executáveis não são aceitos em fontes ou vagas',()=>{
  for(const url of ['javascript:alert(1)','data:text/html,test','http://example.org/jobs','/relative','https://user:password@example.org/jobs']){
    assert.equal(safeExternalURL(url),null);
    assert.throws(()=>parseSourcePackage({...sample,url},'community-invalid'));
    assert.throws(()=>parseSourcePackage({...sample,jobs:[{...sample.jobs[0],url}]},'community-invalid'));
  }
});
test('pacotes incompletos, versões incompatíveis e links repetidos apresentam erro',()=>{
  assert.throws(()=>parseSourcePackage('{broken','community-invalid'));
  assert.throws(()=>parseSourcePackage({...sample,version:2},'community-invalid'),/versão 1/);
  assert.throws(()=>parseSourcePackage({...sample,jobs:[]},'community-invalid'),/entre 1 e 100/);
  assert.throws(()=>parseSourcePackage({...sample,jobs:[{...sample.jobs[0],role:'   '}]},'community-invalid'),/Cargo/);
  assert.throws(()=>parseSourcePackage({...sample,jobs:[...sample.jobs,...sample.jobs]},'community-invalid'),/repetidos/);
});
test('importação por link valida o pacote e consulta a fonte sem enviar cookies',async()=>{
  let request;
  const source=await loadSourcePackage('https://example.org/vagas.json','community-remote',async(url,options)=>{request={url,options};return new Response(JSON.stringify(sample));});
  assert.equal(source.name,sample.name);
  assert.equal(isSourcePackage(source),true);
  assert.equal(request.options.credentials,'omit');
  assert.equal(request.options.referrerPolicy,'no-referrer');
  assert.equal(request.options.redirect,'error');
});
test('links de pacotes indisponíveis e respostas vazias retornam mensagens compreensíveis',async()=>{
  await assert.rejects(loadSourcePackage('javascript:alert(1)','community-remote',()=>assert.fail('Não deve fazer uma requisição')),/HTTPS válido/);
  await assert.rejects(loadSourcePackage('https://example.org/vagas.json','community-remote',async()=>new Response('',{status:404})),/não está disponível/);
  await assert.rejects(loadSourcePackage('https://example.org/vagas.json','community-remote',async()=>{throw new TypeError('Failed to fetch');}),/baixe o arquivo/);
  await assert.rejects(loadSourcePackage('https://example.org/vagas.json','community-remote',async()=>new Response(null,{status:204})),/vazio/);
});
test('downloads de pacotes respeitam o limite mesmo quando o servidor omite o tamanho',async()=>{
  await assert.rejects(loadSourcePackage('https://example.org/vagas.json','community-remote',async()=>new Response('{}',{headers:{'content-length':'300000'}})),/200 KB/);
  await assert.rejects(loadSourcePackage('https://example.org/vagas.json','community-remote',async()=>new Response('x'.repeat(210*1024))),/200 KB/);
});
