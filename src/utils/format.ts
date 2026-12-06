export const LABEL={var:{durationMin:'Screen time',sinceBreakMin:'Since last break',posture:'Posture',activity:'Activity',brightness:'Brightness'} as Record<string,string>,
 val:(k:string,v:string|number)=>k==='durationMin'||k==='sinceBreakMin'?`${v} min`:({good:'Good',bad:'Poor',reading:'Reading',programming:'Programming',typing:'Typing',video:'Watching video',low:'Low',normal:'Comfortable',high:'High'} as Record<string,string>)[String(v)]??String(v)};

export const LV=[{name:'Normal',text:'text-ok',bg:'bg-ok/10',bd:'border-ok/40',bar:'bg-ok'},{name:'Moderate',text:'text-mod',bg:'bg-mod/10',bd:'border-mod/40',bar:'bg-mod'},{name:'High',text:'text-high',bg:'bg-high/10',bd:'border-high/40',bar:'bg-high'}];

export const DIM_AFTER_MIN=50; // la lumière baisse après 50 min sans pause
export const isDim=(c:{sinceBreakMin:number})=>c.sinceBreakMin>=DIM_AFTER_MIN;