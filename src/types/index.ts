export type Posture='good'|'bad';export type Activity='reading'|'programming'|'typing'|'video';export type Brightness='low'|'normal'|'high';export type Level=0|1|2;
export interface Ctx{id:number;timestamp:string;durationMin:number;posture:Posture;activity:Activity;brightness:Brightness;sinceBreakMin:number}
export interface Reco{key:string;title:string;explanation:string;reason:string;priority:1|2|3;vars:string[]}
export interface Fired{id:string;label:string;points:number}
export interface Adaptation{level:Level;label:string;layout:'full'|'focused'|'minimal';showSecondary:boolean;showCharts:boolean;banner:string|null;breakMinutes:number}
export interface Result{score:number;level:Level;fired:Fired[];recos:Reco[];adaptation:Adaptation}
export interface Config{enabled:Record<string,boolean>;weights:Record<string,number>;thresholds:[number,number]}
export interface Evt{id:number;ts:string;scenario:number;variable:string;prev:string;next:string;rules:string;adaptation:string}
