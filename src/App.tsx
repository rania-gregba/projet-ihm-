import {useEffect} from 'react';import {NavLink,Route,Routes} from 'react-router-dom';import {format} from 'date-fns';import {LayoutDashboard,Radio,Wand2,Play,LineChart as LC} from 'lucide-react';
import {useSim} from './store/simulationStore';import {useSimulation} from './hooks/useSimulation';import {LevelBadge} from './components/ui';
import Notifications from './components/Notifications';import {isDim} from './utils/format';
import Overview from './pages/Overview';import Monitoring from './pages/Monitoring';import AdaptiveInterface from './pages/AdaptiveInterface';import SimulationStudio from './pages/SimulationStudio';import Analytics from './pages/Analytics';
const NAV=[['/','Overview',LayoutDashboard],['/monitoring','Live context',Radio],['/adaptive','Adaptive interface',Wand2],['/studio','Simulation studio',Play],['/analytics','Analytics',LC]] as const;
export default function App(){
 const status=useSim(s=>s.status),error=useSim(s=>s.error),load=useSim(s=>s.load),ctx=useSim(s=>s.scenarios[s.index]),r=useSim(s=>s.result);
 useEffect(()=>{load()},[load]);useSimulation();
 // Thème de lumière selon l'activité (voir index.css)
 const activity=ctx?.activity;
 useEffect(()=>{if(activity)document.documentElement.dataset.theme=activity},[activity]);
 if(status==='loading')return <div className="grid h-screen place-items-center text-mut">Loading simulated context…</div>;
 if(status==='error'||!ctx||!r)return <div className="grid h-screen place-items-center"><div className="max-w-md rounded-xl border border-high/40 bg-high/10 p-6"><p className="font-medium text-high">Dataset could not be loaded</p><p className="mt-2 text-sm text-mut">{error}</p><button onClick={load} className="mt-4 rounded-lg bg-teal px-4 py-2 text-sm font-medium text-ink">Retry</button></div></div>;
 return <div className="flex min-h-screen">
  <div aria-hidden className="pointer-events-none fixed inset-0 z-40 bg-black transition-opacity duration-700" style={{opacity:isDim(ctx)?0.3:0}}/>
  <Notifications/>
  <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-panel p-4 md:flex">
   <div className="mb-8 px-2 text-lg font-semibold">Smart<span className="text-teal">Break</span></div>
   <nav className="space-y-1">{NAV.map(([to,label,Icon])=><NavLink key={to} to={to} end className={({isActive})=>`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive?'bg-teal/10 text-teal':'text-mut hover:bg-line/50'}`}><Icon size={16}/>{label}</NavLink>)}</nav>
   <p className="mt-auto px-2 text-xs text-mut">Simulated data only. No physical sensors.</p></aside>
  <div className="min-w-0 flex-1">
   <header className="flex items-center justify-between border-b border-line px-6 py-3"><div className="text-sm text-mut">Simulation time <span className="ml-1 text-slate-200">{format(new Date(ctx.timestamp),'EEE d MMM, HH:mm')}</span></div><LevelBadge level={r.level}/></header>
   <main className="mx-auto max-w-6xl p-6"><Routes><Route path="/" element={<Overview/>}/><Route path="/monitoring" element={<Monitoring/>}/><Route path="/adaptive" element={<AdaptiveInterface/>}/><Route path="/studio" element={<SimulationStudio/>}/><Route path="/analytics" element={<Analytics/>}/></Routes></main></div></div>}