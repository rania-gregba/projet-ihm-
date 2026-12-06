import type {Config,Ctx,Level,Reco,Result,Adaptation} from '../types';
export const DEFAULT_CONFIG:Config={enabled:{},thresholds:[35,65],
  weights:{duration:30,sinceBreak:30,posture:15,activity:10,brightness:8,durPosture:8,readBreak:7}};
type RecoDef=Omit<Reco,'priority'>;
interface Rule{id:string;label:string;vars:string[];on:(c:Ctx)=>boolean;pts:(c:Ctx,w:Config['weights'])=>number;reco:(c:Ctx)=>RecoDef}
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
// Weighted, deterministic rules. Interaction rules (R6, R7) add points when several factors co-occur.
export const RULES:Rule[]=[
 {id:'R1',label:'High screen time',vars:['durationMin'],on:c=>c.durationMin>=60,pts:(c,w)=>clamp01(c.durationMin/240)*w.duration,
  reco:c=>({key:'break',title:'Take a short break',explanation:'Stand up and rest away from the screen.',reason:`${c.durationMin} min of screen use`,vars:['durationMin']})},
 {id:'R2',label:'Long time without a break',vars:['sinceBreakMin'],on:c=>c.sinceBreakMin>=45,pts:(c,w)=>clamp01(c.sinceBreakMin/120)*w.sinceBreak,
  reco:c=>({key:'break',title:'Take a short break',explanation:'Stand up and rest away from the screen.',reason:`No break for ${c.sinceBreakMin} min`,vars:['sinceBreakMin']})},
 {id:'R3',label:'Poor posture',vars:['posture'],on:c=>c.posture==='bad',pts:(_,w)=>w.posture,
  reco:()=>({key:'posture',title:'Correct your sitting posture',explanation:'Back supported, shoulders relaxed, screen at eye level.',reason:'Poor posture detected',vars:['posture']})},
 {id:'R4',label:'Sustained visual load',vars:['activity','durationMin'],on:c=>(c.activity==='reading'||c.activity==='video')&&c.durationMin>=60,pts:(c,w)=>c.activity==='reading'?w.activity:w.activity*.8,
  reco:c=>({key:'eyes',title:'Rest your eyes',explanation:'Look 20 s at something 6 m away (20-20-20 rule).',reason:`Prolonged ${c.activity==='reading'?'reading':'video watching'}`,vars:['activity','durationMin']})},
 {id:'R5',label:'Uncomfortable brightness',vars:['brightness'],on:c=>c.brightness!=='normal',pts:(_,w)=>w.brightness,
  reco:c=>({key:'light',title:'Adjust screen brightness',explanation:c.brightness==='low'?'Add ambient light or raise brightness.':'Lower brightness or reduce glare.',reason:`Brightness is ${c.brightness}`,vars:['brightness']})},
 {id:'R6',label:'Long use combined with poor posture',vars:['durationMin','posture'],on:c=>c.durationMin>=120&&c.posture==='bad',pts:(_,w)=>w.durPosture,
  reco:()=>({key:'ergo',title:'Reset your workstation ergonomics',explanation:'Adjust chair height and screen distance before resuming.',reason:'Long use with poor posture',vars:['durationMin','posture']})},
 {id:'R7',label:'Reading without a break',vars:['activity','sinceBreakMin'],on:c=>c.activity==='reading'&&c.sinceBreakMin>=45,pts:(_,w)=>w.readBreak,
  reco:()=>({key:'load',title:'Reduce visual workload',explanation:'Enlarge text, switch to a less demanding task.',reason:'Reading for a long time without a break',vars:['activity','sinceBreakMin']})},
];
export const VAR_RULES:Record<string,string[]>={};
RULES.forEach(r=>r.vars.forEach(v=>(VAR_RULES[v]??=[]).push(r.id)));
const ADAPT:Omit<Adaptation,'breakMinutes'>[]=[
 {level:0,label:'Normal',layout:'full',showSecondary:true,showCharts:true,banner:null},
 {level:1,label:'Moderate fatigue',layout:'focused',showSecondary:false,showCharts:false,banner:'Break reminder: plan a short pause soon.'},
 {level:2,label:'High fatigue',layout:'minimal',showSecondary:false,showCharts:false,banner:'High fatigue risk: take a break now.'}];
export function evaluate(c:Ctx,cfg:Config=DEFAULT_CONFIG):Result{
  const fired=RULES.filter(r=>cfg.enabled[r.id]!==false&&r.on(c)).map(r=>({rule:r,points:Math.round(r.pts(c,cfg.weights))}));
  const score=Math.min(100,fired.reduce((s,f)=>s+f.points,0));
  const level:Level=score>=cfg.thresholds[1]?2:score>=cfg.thresholds[0]?1:0;
  const map=new Map<string,Reco>();
  fired.forEach(f=>{const d=f.rule.reco(c);const priority=(f.points>=20?3:f.points>=10?2:1) as 1|2|3;const p=map.get(d.key);if(!p||priority>p.priority)map.set(d.key,{...d,priority})});
  if(level===2&&!map.has('break'))map.set('break',{key:'break',title:'Take a short break',explanation:'Stand up and rest away from the screen.',reason:'High combined fatigue score',vars:[],priority:3});
  const breakMinutes=level===2?(c.sinceBreakMin>=90?15:10):level===1?5:0;
  return{score,level,fired:fired.map(f=>({id:f.rule.id,label:f.rule.label,points:f.points})),recos:[...map.values()].sort((a,b)=>b.priority-a.priority),adaptation:{...ADAPT[level],breakMinutes}};
}
