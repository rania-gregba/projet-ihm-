import {create} from 'zustand';import {loadScenarios} from '../data/dataLoader';import {DEFAULT_CONFIG,evaluate} from '../engine/engine';
import type {Config,Ctx,Evt,Result} from '../types';import {LABEL} from '../utils/format';
interface S{status:'loading'|'ready'|'error';error:string;scenarios:Ctx[];index:number;result:Result|null;playing:boolean;speed:number;history:Evt[];config:Config;
 load:()=>Promise<void>;goTo:(i:number)=>void;next:()=>void;prev:()=>void;reset:()=>void;play:()=>void;pause:()=>void;setSpeed:(n:number)=>void}
let n=0;const KEYS=['durationMin','sinceBreakMin','posture','activity','brightness'] as const;
export const useSim=create<S>((set,get)=>({status:'loading',error:'',scenarios:[],index:0,result:null,playing:false,speed:1,history:[],config:DEFAULT_CONFIG,
 load:async()=>{set({status:'loading'});try{const sc=await loadScenarios();set({scenarios:sc,index:0,history:[],status:'ready',result:evaluate(sc[0],get().config)})}catch(e){set({status:'error',error:(e as Error).message})}},
 // One scenario change = full pipeline: context -> rules -> score -> adaptation -> history.
 goTo:i=>{const {scenarios,index,config,history,result:old}=get();const j=Math.max(0,Math.min(scenarios.length-1,i));if(j===index)return;
  const a=scenarios[index],b=scenarios[j],res=evaluate(b,config);
  const ev:Evt[]=KEYS.filter(k=>a[k]!==b[k]).map(k=>({id:++n,ts:b.timestamp,scenario:b.id,variable:LABEL.var[k],prev:LABEL.val(k,a[k]),next:LABEL.val(k,b[k]),
   rules:res.fired.map(f=>f.id).join(', ')||'none',adaptation:old&&old.level!==res.level?`${old.adaptation.label} → ${res.adaptation.label}`:`${res.adaptation.label} (recommendations updated)`}));
  set({index:j,result:res,history:[...ev.reverse(),...history].slice(0,300)})},
 next:()=>get().goTo(get().index+1),prev:()=>get().goTo(get().index-1),
 reset:()=>{const {scenarios,config}=get();set({index:0,playing:false,history:[],result:evaluate(scenarios[0],config)})},
 play:()=>set({playing:true}),pause:()=>set({playing:false}),setSpeed:speed=>set({speed})}));
