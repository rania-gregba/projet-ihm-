import type {ReactNode} from 'react';import {LV} from '../utils/format';import type {Level} from '../types';
export const Card=({title,children,className=''}:{title?:string;children:ReactNode;className?:string})=>
 <section className={`rounded-xl border border-line bg-panel p-5 ${className}`}>{title&&<h3 className="mb-3 text-sm font-medium text-mut">{title}</h3>}{children}</section>;
export const LevelBadge=({level}:{level:Level})=><span className={`rounded-full border px-3 py-1 text-xs font-medium ${LV[level].text} ${LV[level].bg} ${LV[level].bd}`}>{LV[level].name}</span>;
export const Metric=({label,value}:{label:string;value:string})=><div className="rounded-lg border border-line bg-ink/40 p-4"><div className="text-xs text-mut">{label}</div><div className="mt-1 text-xl font-semibold">{value}</div></div>;
