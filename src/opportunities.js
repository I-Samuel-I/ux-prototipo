// Curated links for the academic prototype, not a live feed from these platforms.
// Each summary is a short paraphrase; the original listing is always linked.
export const CATALOG_UPDATED_AT = '2026-11-30';
export const DEFAULT_DISCOVERY = {communityEnabled:false,disabledSourceIds:[]};

export const JOB_SOURCES = [
  {id:'linkedin',name:'LinkedIn',kind:'elo',url:'https://www.linkedin.com/jobs/',description:'Vagas de empresas e recrutadores, reunidas na seleção do sigo.',initials:'in'},
  {id:'infojobs',name:'InfoJobs',kind:'elo',url:'https://www.infojobs.com.br/',description:'Oportunidades do InfoJobs e páginas de candidatura do Pandapé.',initials:'ij'},
  {id:'gupy',name:'Gupy',kind:'elo',url:'https://portal.gupy.io/',description:'Vagas publicadas nas páginas de carreira das empresas.',initials:'g'},
  {id:'programathor',name:'ProgramaThor',kind:'community',url:'https://programathor.com.br/jobs',description:'Uma fonte adicional para quem busca oportunidades em desenvolvimento.',initials:'pt'},
  {id:'backend-br',name:'GitHub · Backend BR',kind:'community',url:'https://github.com/backend-br/vagas/issues',description:'Vagas compartilhadas no repositório aberto da comunidade Backend BR.',initials:'br'},
];

export const OPPORTUNITIES = [
  {id:'linkedin-4494400772',sourceId:'linkedin',company:'Innvo Labs',role:'Desenvolvedor Java Júnior',location:'São Paulo, SP',mode:'Não informado',level:'Júnior',contract:'Tempo integral',salary:'Não informada',tags:['Java','Spring Boot','SQL','Git'],description:'Desenvolvimento e evolução de aplicações Java, com apoio do time na implementação de funcionalidades e correção de problemas.',requirements:['Fundamentos de Java e orientação a objetos.','Noções de Spring Boot, APIs REST e bancos relacionais.','Familiaridade com Git e lógica de programação.'],url:'https://br.linkedin.com/jobs/view/desenvolvedor-java-j%C3%BAnior-at-innvo-labs-4494400772'},
  {id:'linkedin-4476457340',sourceId:'linkedin',company:'FullStack Brasil',role:'Desenvolvedor(a) de Software Júnior',location:'Brasil',mode:'Remoto',level:'Júnior',contract:'Tempo integral',salary:'Não informada',tags:['Angular','TypeScript','Node.js','SQL Server'],description:'Atuação em aplicações web, revisões de código e entregas em produção, com acompanhamento de profissionais mais experientes.',requirements:['Interesse em desenvolvimento de aplicações web.','Tecnologias do time: Angular, TypeScript, Node.js, SQL Server e Git.','Consulte no anúncio original as orientações de envio do currículo.'],url:'https://br.linkedin.com/jobs/view/desenvolvedor-a-de-software-junior-at-fullstack-brasil-4476457340'},
  {id:'infojobs-3920462',sourceId:'infojobs',company:'Coop Cooperativa de Consumo',role:'Desenvolvedor(a) de Software Júnior',location:'Santo André, SP',mode:'Presencial',level:'Júnior',contract:'CLT',salary:'Não informada',tags:['SQL','APIs REST','Git'],description:'Participação no desenvolvimento de aplicações e integrações que apoiam as operações da cooperativa, em equipe com desenvolvimento e qualidade.',requirements:['Conhecimentos de SQL e bancos de dados.','Noções de APIs REST e versionamento com Git.','Inglês básico para leitura técnica.'],url:'https://cooperativadeconsumo.pandape.infojobs.com.br/Detail/3920462'},
  {id:'infojobs-3683559',sourceId:'infojobs',company:'SCS Saneamento',role:'Desenvolvedor Full Stack Júnior',location:'São Paulo, SP',mode:'Presencial',level:'Júnior',contract:'PJ',salary:'R$ 6.000 – R$ 6.500',tags:['React','Kotlin','Node.js','PostgreSQL'],description:'Desenvolvimento de aplicações web e serviços, com integração de dados, manutenção de funcionalidades e participação nas entregas do time.',requirements:['Desenvolvimento com React, Kotlin e Node.js.','Uso de APIs REST, MySQL ou PostgreSQL e Git.','Disponibilidade para atuação presencial na região da Berrini.'],url:'https://scs-saneamento.pandape.infojobs.com.br/Detail/3683559'},
  {id:'gupy-12844780',sourceId:'gupy',company:'BIP Brasil',role:'Pessoa Desenvolvedora de IA/RPA Júnior',location:'Brasil',mode:'Remoto',level:'Júnior',contract:'Efetivo',salary:'Não informada',tags:['Python','RPA','APIs','Inteligência artificial'],description:'Apoio à criação, aos testes e à manutenção de automações que combinam RPA e inteligência artificial.',requirements:['Conhecimentos iniciais em automação e ferramentas de RPA.','Lógica de programação, Python, C# ou VB.NET.','Noções de APIs, integração de sistemas e bancos de dados.'],url:'https://vemprabip.gupy.io/jobs/12844780'},
  {id:'programathor-17752',sourceId:'programathor',company:'Metadados Assessorias e Sistemas',role:'Desenvolvedor(a) Full Stack Júnior',location:'Brasil',mode:'Remoto',level:'Júnior',contract:'CLT',salary:'Até R$ 5.000',tags:['Ruby','React','JavaScript','PostgreSQL'],description:'Desenvolvimento de soluções para o segmento de recursos humanos, com Ruby, React e banco de dados relacional.',requirements:['Ensino superior em andamento na área de tecnologia.','Conhecimentos de Ruby, JavaScript com React e PostgreSQL.'],url:'https://programathor.com.br/jobs/17752-desenvolvedor-a-full-stack-jr'},
  {id:'backend-br-12493',sourceId:'backend-br',company:'MKdigital',role:'Desenvolvedor(a) Back-end Júnior',location:'Brasil',mode:'Remoto',level:'Júnior',contract:'Consultar anúncio',salary:'Não informada',tags:['Python','Back-end','Inteligência artificial'],description:'Oportunidade de desenvolvimento back-end com Python e ferramentas de inteligência artificial, compartilhada na comunidade Backend BR.',requirements:['Consulte os requisitos, condições e instruções de candidatura no anúncio da comunidade.'],url:'https://github.com/backend-br/vagas/issues/12493'},
].map(opportunity=>({...opportunity,area:'Tecnologia'}));

export const normalizeSearch = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
export function safeExternalURL(value) {
  try {const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;} catch {return null;}
}
export function linkHost(value) {try {return new URL(value).hostname.replace(/^www\./,'');} catch {return '';}}
export function canonicalJobURL(value) {
  const safe=safeExternalURL(value);if(!safe)return '';
  const url=new URL(safe);url.hash='';
  for(const key of [...url.searchParams.keys()])if(/^utm_/i.test(key)||['trk','trackingId','refId','jobBoardSource'].includes(key))url.searchParams.delete(key);
  url.searchParams.sort();return url.href.replace(/\/$/,'');
}
export function enabledSources(sources,preferences) {
  return sources.filter(source=>!(preferences.disabledSourceIds||[]).includes(source.id)&&(source.kind==='elo'||preferences.communityEnabled));
}
export function filterOpportunities(opportunities,sources,preferences,filters={},jobs=[]) {
  const allowed=new Map(enabledSources(sources,preferences).map(source=>[source.id,source]));
  const terms=normalizeSearch(filters.query).split(/\s+/).filter(Boolean);
  return opportunities.filter(vacancy=>{
    const source=allowed.get(vacancy.sourceId);if(!source)return false;
    const haystack=normalizeSearch([vacancy.role,vacancy.company,vacancy.description,vacancy.location,vacancy.level,vacancy.area,...vacancy.tags,source.name].join(' '));
    const applied=Boolean(findApplication(jobs,vacancy));
    return terms.every(term=>haystack.includes(term))&&(!filters.sourceId||vacancy.sourceId===filters.sourceId)&&(!filters.mode||vacancy.mode===filters.mode)&&(!filters.location||normalizeSearch(vacancy.location).includes(normalizeSearch(filters.location)))&&(!filters.applied||(filters.applied==='yes'?applied:!applied));
  });
}
export function findApplication(jobs,opportunity) {
  const url=canonicalJobURL(opportunity.url);
  return jobs.find(job=>job.opportunityId===opportunity.id||(url&&canonicalJobURL(job.url)===url));
}
export function registerOpportunity(jobs,opportunity,sourceName,date,id) {
  const existing=findApplication(jobs,opportunity);if(existing)return {jobs,job:existing,created:false};
  const job={id,opportunityId:opportunity.id,company:opportunity.company,role:opportunity.role,source:sourceName,stage:'Enviada',date,updatedAt:date,modality:[opportunity.mode,opportunity.location].filter(Boolean).join(' · '),salary:opportunity.salary,url:opportunity.url,contact:'',contactEmail:'',notes:opportunity.description,history:[{id:`${id}-registration`,date,title:'Candidatura registrada',body:`Inscrição confirmada por você · ${sourceName}`} ]};
  return {jobs:[job,...jobs],job,created:true};
}

// Packages contain data only; importing a community source never runs its code.
export function parseSourcePackage(input,id) {
  const value=typeof input==='string'?JSON.parse(input):input;
  const text=(field,label,max=200)=>{if(typeof field!=='string'||!field.trim()||field.length>max)throw new Error(`${label}: informe um texto de até ${max} caracteres.`);return field.trim();};
  if(!value||value.version!==1)throw new Error('Este pacote precisa usar a versão 1 do formato sigo.');
  const name=text(value.name,'Nome da fonte',60),url=safeExternalURL(value.url);
  if(!url)throw new Error('O endereço da fonte precisa ser um link HTTPS válido.');
  if(!Array.isArray(value.jobs)||value.jobs.length<1||value.jobs.length>100)throw new Error('O pacote precisa conter entre 1 e 100 vagas.');
  const seen=new Set();
  const opportunities=value.jobs.map((entry,index)=>{
    if(!entry||typeof entry!=='object')throw new Error(`Vaga ${index+1}: informações inválidas.`);
    const jobURL=safeExternalURL(entry.url);if(!jobURL)throw new Error(`Vaga ${index+1}: o link precisa usar HTTPS.`);
    const key=canonicalJobURL(jobURL);if(seen.has(key))throw new Error('O pacote contém links de vagas repetidos.');seen.add(key);
    const optional=(field,fallback,max=200)=>field==null||field===''?fallback:text(field,`Vaga ${index+1}`,max);
    return {id:`${id}-${index}`,sourceId:id,role:text(entry.role,'Cargo',120),company:text(entry.company,'Empresa',100),url:jobURL,location:optional(entry.location,'Não informada'),mode:['Remoto','Híbrido','Presencial'].includes(entry.mode)?entry.mode:'Não informado',level:optional(entry.level,'Não informado'),area:optional(entry.area,''),contract:optional(entry.contract,'Consultar anúncio'),salary:optional(entry.salary,'Não informada'),description:text(entry.description,'Descrição',2000),tags:Array.isArray(entry.tags)?entry.tags.slice(0,8).map(tag=>text(tag,'Tecnologia ou área',40)):[],requirements:Array.isArray(entry.requirements)?entry.requirements.slice(0,10).map(item=>text(item,'Requisito',400)):[]};
  });
  return {id,name,url,kind:'community',custom:true,initials:name.slice(0,2).toLowerCase(),description:typeof value.description==='string'?value.description.slice(0,240):'Pacote de vagas adicionado por você.',opportunities};
}
export function isSourcePackage(value) {try {parseSourcePackage({version:1,...value,jobs:value?.opportunities},value?.id);return typeof value.id==='string'&&value.id.startsWith('community-')&&value.kind==='community'&&value.custom===true&&value.opportunities.every((item,index)=>item.id===`${value.id}-${index}`&&item.sourceId===value.id&&Array.isArray(item.tags)&&Array.isArray(item.requirements));} catch {return false;}}

export async function loadSourcePackage(value,id,fetcher=globalThis.fetch) {
  const url=safeExternalURL(value);if(!url)throw new Error('Informe um link HTTPS válido para o pacote de vagas.');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try {
    let response;
    try {response=await fetcher(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});}
    catch {throw new Error('Não foi possível acessar esse pacote. Confira o link ou baixe o arquivo e use a opção Arquivo.');}
    if(!response.ok)throw new Error('O pacote não está disponível nesse link. Confira o endereço ou importe o arquivo.');
    const max=200*1024;
    if(Number(response.headers.get('content-length'))>max)throw new Error('Escolha um pacote de até 200 KB.');
    if(!response.body)throw new Error('O pacote está vazio. Confira o link ou importe outro arquivo.');
    // Bound the download as well as the declared size; a server may omit that header.
    const reader=response.body.getReader(),chunks=[];let size=0;
    while(true){const {done,value:chunk}=await reader.read();if(done)break;size+=chunk.byteLength;if(size>max){await reader.cancel();throw new Error('Escolha um pacote de até 200 KB.');}chunks.push(chunk);}
    const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
    return parseSourcePackage(new TextDecoder().decode(bytes),id);
  } finally {clearTimeout(timeout);}
}
