import React,{lazy,Suspense,useEffect} from 'react';
import {useApp,Link} from './context';
import Shell from './components/Shell';
import {Brand,Toast,EmptyState} from './components/ui';
import Landing from './pages/Landing';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import Vacancies from './pages/Vacancies';
import Sources from './pages/Sources';
import JobForm from './pages/JobForm';
import JobDetail from './pages/JobDetail';
import Agenda from './pages/Agenda';
import Profile from './pages/Profile';
import About from './pages/About';
const Evolution = lazy(() => import('./pages/Evolution'));

const titles={'/evolucao':'Evolução do protótipo','/':'seu próximo passo começa aqui','/painel':'Visão geral','/vagas':'Buscar vagas','/fontes':'Fontes de vagas','/candidaturas':'Minhas candidaturas','/candidaturas/nova':'Nova candidatura','/agenda':'Minha agenda','/historico':'Meu histórico','/perfil':'Meu perfil','/sobre':'A pesquisa e o protótipo','/entrar':'Entre no seu espaço','/cadastro':'Crie seu espaço','/recuperar-senha':'Recuperar senha','/primeiros-passos':'Primeiros passos'};
export default function App(){
  const {path,session,navigate}=useApp();
  const requestedRoute=path.split('?')[0].replace(/\/$/,'')||'/';
  const signedOut=session==='signed-out';
  const needsLogin=signedOut && !['/','/entrar','/cadastro','/recuperar-senha','/sobre','/evolucao'].includes(requestedRoute);
  const route=needsLogin?'/entrar':requestedRoute;
  useEffect(()=>{if(needsLogin) navigate('/entrar',{replace:true});},[needsLogin,navigate]);
  useEffect(()=>{document.title=`sigo — ${titles[route]||'Sua candidatura'}`;},[route]);
  let page;let publicPage=false;
  if(route==='/'){page=<Landing/>;publicPage=true;}
  else if(route==='/evolucao'){page=<Suspense fallback={<main className="app-content" role="status">Carregando a apresentação…</main>}><Evolution/></Suspense>;publicPage=true;}
  else if(['/entrar','/cadastro','/recuperar-senha','/primeiros-passos'].includes(route)){page=<Account mode={{'/entrar':'login','/cadastro':'register','/recuperar-senha':'forgot','/primeiros-passos':'onboarding'}[route]} key={route}/>;publicPage=true;}
  else if(route==='/painel')page=<Dashboard/>;
  else if(route==='/vagas')page=<Vacancies/>;
  else if(route==='/fontes')page=<Sources/>;
  else if(route==='/candidaturas')page=<Candidates key={path}/>;
  else if(route==='/candidaturas/nova')page=<JobForm/>;
  else if(/^\/candidaturas\/[^/]+\/editar$/.test(route))page=<JobForm id={route.split('/')[2]} key={route}/>;
  else if(/^\/candidaturas\/[^/]+$/.test(route))page=<JobDetail id={route.split('/')[2]} key={route}/>;
  else if(route==='/agenda')page=<Agenda/>;
  else if(route==='/historico')page=<Candidates archived key="archive"/>;
  else if(route==='/perfil')page=<Profile/>;
  else if(route==='/sobre' && signedOut){
    publicPage=true;
    page=<><header className="public-about-header"><Brand/><Link className="button button-primary" to="/entrar">Entrar</Link></header><main className="app-content"><About/></main></>;
  }
  else if(route==='/sobre')page=<About/>;
  else page=<EmptyState title="Esse caminho ainda não existe." description="Mas tem muita coisa para explorar no seu espaço." action={<Link className="button button-primary" to="/painel">Voltar ao painel</Link>}/>;
  return <>{publicPage?page:<Shell>{page}</Shell>}<Toast/></>;
}
