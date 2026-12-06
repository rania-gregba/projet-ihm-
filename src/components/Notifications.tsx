import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import {Bell,Coffee,Moon,PersonStanding,Wind,X} from 'lucide-react';
import {useSim} from '../store/simulationStore';
import {isDim} from '../utils/format';
import {breakInfo,exercisesFor} from '../utils/breaks';

type Kind='bell'|'moon'|'pause'|'posture'|'relax';
// ms = durée d'affichage en millisecondes (0 = reste jusqu'à ce que l'utilisateur ferme)
interface Toast{id:number;title:string;text:string;level:'info'|'warn'|'alert';icon:Kind;ms:number}
const BORDER={info:'border-teal/40',warn:'border-mod/50',alert:'border-high/50'};
const STICKY:Kind[]=['pause','posture','relax']; // notifications de pause : restent affichées
const MAX_TOASTS=6;
const DEFAULT_MS=12000;
const ICON:Record<Kind,JSX.Element>={
  bell:<Bell size={18} className="mt-0.5 shrink-0 text-teal"/>,
  moon:<Moon size={18} className="mt-0.5 shrink-0 text-mod"/>,
  pause:<Coffee size={18} className="mt-0.5 shrink-0 text-teal"/>,
  posture:<PersonStanding size={18} className="mt-0.5 shrink-0 text-teal"/>,
  relax:<Wind size={18} className="mt-0.5 shrink-0 text-teal"/>};
let uid=0;

function ToastItem({t,onClose}:{t:Toast;onClose:()=>void}){
  const [hover,setHover]=useState(false);
  // Le timer se met en pause quand la souris est sur la notification
  useEffect(()=>{
    if(!t.ms||hover)return;
    const timer=setTimeout(onClose,t.ms);
    return()=>clearTimeout(timer);
  },[hover,t.ms]);
  return <motion.div layout initial={{opacity:0,x:60}} animate={{opacity:1,x:0}} exit={{opacity:0,x:60}} role="status"
    onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
    className={`flex gap-3 rounded-xl border bg-panel p-4 shadow-xl ${BORDER[t.level]}`}>
    {ICON[t.icon]}
    <div className="min-w-0 flex-1"><div className="text-sm font-medium">{t.title}</div><p className="mt-1 text-sm text-mut">{t.text}</p></div>
    <button onClick={onClose} aria-label="Close" className="text-mut hover:text-slate-200"><X size={14}/></button>
  </motion.div>;
}

export default function Notifications(){
  const result=useSim(s=>s.result),ctx=useSim(s=>s.scenarios[s.index]),sc=useSim(s=>s.scenarios),idx=useSim(s=>s.index);
  const [toasts,setToasts]=useState<Toast[]>([]);
  const prevKeys=useRef<Set<string>|null>(null);
  const prevDim=useRef(false);
  const prevBreak=useRef(0);

  const close=(id:number)=>setToasts(l=>l.filter(x=>x.id!==id));
  const push=(t:Omit<Toast,'id'|'ms'>,ms=DEFAULT_MS)=>
    setToasts(l=>[...l.slice(-(MAX_TOASTS-1)),{...t,id:++uid,ms}]);

  useEffect(()=>{
    if(!result||!ctx)return;
    const keys=new Set(result.recos.map(r=>r.key));
    const dim=isDim(ctx);
    const b=breakInfo(sc,idx);
    const breakN=b.onBreak&&b.current?b.current.n:0;
    if(prevKeys.current){ // pas de notification au premier chargement
      result.recos.filter(r=>!prevKeys.current!.has(r.key)).forEach(r=>
        push({title:r.title,text:`${r.explanation} (${r.reason})`,level:r.priority===3?'alert':r.priority===2?'warn':'info',icon:'bell'}));
      if(dim&&!prevDim.current)
        push({title:'Brightness lowered',text:`You have used the screen for ${ctx.sinceBreakMin} min without a break, so we are lowering the light to protect your eyes.`,level:'warn',icon:'moon'},15000);
      if(!dim&&prevDim.current)
        push({title:'Brightness restored',text:'Break detected: the light is back to normal.',level:'info',icon:'moon'});
      // Nouvelle pause : on remplace les anciennes notifications de pause, puis on envoie les nouvelles (sans timer)
      if(breakN>0&&breakN!==prevBreak.current){
        setToasts(l=>l.filter(x=>!STICKY.includes(x.icon)));
        push({title:`Break #${breakN} started`,text:'Step away from the screen. Here are two quick exercises.',level:'info',icon:'pause'},0);
        const [p,r]=exercisesFor(breakN);
        push({title:`Posture: ${p.title}`,text:`${p.steps} (${p.seconds} s)`,level:'info',icon:'posture'},0);
        push({title:`Relax: ${r.title}`,text:`${r.steps} (${r.seconds} s)`,level:'info',icon:'relax'},0);
      }
    }
    prevKeys.current=keys;prevDim.current=dim;prevBreak.current=breakN;
  },[result,ctx,sc,idx]);

  return <div className="fixed right-4 top-16 z-50 flex w-80 flex-col gap-3">
    <AnimatePresence>{toasts.map(t=><ToastItem key={t.id} t={t} onClose={()=>close(t.id)}/>)}</AnimatePresence>
  </div>;
}