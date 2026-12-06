import {useEffect} from 'react';import {useSim} from '../store/simulationStore';
export function useSimulation(){const playing=useSim(s=>s.playing),speed=useSim(s=>s.speed);
 useEffect(()=>{if(!playing)return;const t=setInterval(()=>{const s=useSim.getState();s.index>=s.scenarios.length-1?s.pause():s.next()},2600/speed);return()=>clearInterval(t)},[playing,speed])}
