import {useMemo} from 'react';
import {motion} from 'framer-motion';
import {Coffee,PersonStanding,Wind} from 'lucide-react';
import {useSim} from '../store/simulationStore';
import {breakInfo,exercisesFor} from '../utils/breaks';

export default function BreakPanel(){
  const sc=useSim(s=>s.scenarios),idx=useSim(s=>s.index);
  const b=useMemo(()=>breakInfo(sc,idx),[sc,idx]);
  const ex=b.onBreak&&b.current?exercisesFor(b.current.n):[];
  return <section className={`rounded-xl border p-5 transition-colors duration-500 ${b.onBreak?'border-teal/60 bg-teal/10':'border-line bg-panel'}`}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Coffee size={20} className={b.onBreak?'text-teal':'text-mut'}/>
        <div>
          <div className="font-medium">{b.onBreak&&b.current?`Break #${b.current.n} in progress`:'Working'}</div>
          <div className="text-sm text-mut">{b.onBreak?'The user is resting away from the screen (simulated).':'No break right now. Keep going or advance the simulation.'}</div>
        </div>
      </div>
      <div className="text-sm text-mut">Breaks taken: <b className="text-slate-200">{b.taken.length}</b> / {b.all.length}</div>
    </div>
    <ul className="mt-4 flex flex-wrap gap-2">
      {b.all.map(x=><li key={x.n} className={`rounded-full border px-3 py-1 text-xs ${x.index<=idx?'border-teal/50 text-teal':'border-line text-mut'}`}>Break {x.n} · {x.time}</li>)}
    </ul>
    {ex.length>0&&<motion.div key={b.current!.n} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="mt-4 grid gap-3 md:grid-cols-2">
      {ex.map(e=><div key={e.title} className="rounded-lg border border-line bg-ink/40 p-4">
        <div className="flex items-center gap-2 text-xs text-mut">{e.kind==='posture'?<PersonStanding size={14}/>:<Wind size={14}/>}{e.kind==='posture'?'Posture exercise':'Relaxation'} · {e.seconds} s</div>
        <div className="mt-1 font-medium">{e.title}</div><p className="mt-1 text-sm text-mut">{e.steps}</p>
      </div>)}
    </motion.div>}
  </section>;
}