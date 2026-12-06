import type {Ctx} from '../types';

// Une pause = le temps depuis la dernière pause repart à zéro dans les données simulées.
export interface BreakEvent{n:number;index:number;time:string}
export function breakInfo(sc:Ctx[],index:number){
  const all:BreakEvent[]=[];
  sc.forEach((c,i)=>{if(i>0&&c.sinceBreakMin<sc[i-1].sinceBreakMin)all.push({n:all.length+1,index:i,time:c.timestamp.slice(11,16)})});
  const taken=all.filter(b=>b.index<=index);
  const current=taken[taken.length-1]??null;
  return {all,taken,current,onBreak:current!==null&&current.index===index};
}

export interface Exercise{kind:'posture'|'relax';title:string;steps:string;seconds:number}
export const POSTURE:Exercise[]=[
 {kind:'posture',title:'Shoulder rolls',steps:'Roll both shoulders backward 10 times, slowly, neck relaxed.',seconds:30},
 {kind:'posture',title:'Neck stretch',steps:'Tilt your head to the right for 15 s, then to the left. Keep your shoulders down.',seconds:40},
 {kind:'posture',title:'Chest opener',steps:'Clasp your hands behind your back, lift gently and open your chest for 20 s.',seconds:30}];
export const RELAX:Exercise[]=[
 {kind:'relax',title:'20-20-20 eye rest',steps:'Look at something 6 m away for 20 s, blinking slowly.',seconds:20},
 {kind:'relax',title:'Box breathing',steps:'Inhale 4 s, hold 4 s, exhale 4 s, hold 4 s. Repeat 4 times.',seconds:60},
 {kind:'relax',title:'Palming',steps:'Warm your hands, cover your closed eyes for 30 s without pressing.',seconds:30}];
// Les exercices changent à chaque pause (pause n°1, n°2, ...)
export const exercisesFor=(n:number)=>[POSTURE[(n-1)%POSTURE.length],RELAX[(n-1)%RELAX.length]];