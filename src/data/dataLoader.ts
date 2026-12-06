import {z} from 'zod';import type {Ctx} from '../types';
// Validation of the existing JSON dataset: invalid records are rejected with a readable error.
const rec=z.object({id:z.number(),timestamp:z.string().refine(s=>!isNaN(Date.parse(s)),'invalid timestamp'),durationMin:z.number().min(0),posture:z.enum(['good','bad']),activity:z.enum(['reading','programming','typing','video']),brightness:z.enum(['low','normal','high']),sinceBreakMin:z.number().min(0)});
const file=z.object({scenarios:z.array(rec).min(1)});
export async function loadScenarios():Promise<Ctx[]>{
  const r=await fetch(`${import.meta.env.BASE_URL}data/simulation.json`);
  if(!r.ok)throw new Error(`Cannot read data/simulation.json (HTTP ${r.status})`);
  const p=file.safeParse(await r.json());
  if(!p.success)throw new Error('Invalid dataset: '+p.error.issues.map(i=>i.path.join('.')+' '+i.message).join('; '));
  return p.data.scenarios;
}
