// Abstract fantasy encounter clock. All state changes are validated server-side.
export const REALTIME_EPOCH=Date.UTC(2026,11,8,16);
export const PULSE_INTERVAL=3000,MAX_LAG=30000;
export const abilityDelay=Object.freeze({"combat-strike":850,"combat-power":1450,"combat-guard":650,"combat-recover":1250,"combat-magic":1000});
export function realtimeState(now){return now>=REALTIME_EPOCH?{mode:"realtime",nextPulse:now+PULSE_INTERVAL,guardUntil:0,pulses:0,combo:0,lastProgressAt:null,events:[]}:{};}
export function isRealtime(s){return s?.mode==="realtime";}
export function realtimeTiming(s,now){
 if(!isRealtime(s))return null;
 const pulse=Math.max(0,s.nextPulse-now),ready=Math.max(0,s.readyAt-now);
 return {pulse,ready,guard:Math.max(0,s.guardUntil-now),progress:Math.max(0,Math.min(1,1-pulse/PULSE_INTERVAL)),combo:s.combo||0};
}
export function appendCombatEvent(s,now,label,kind="info"){
 s.events=[...(s.events||[]),{time:now,label,kind}].slice(-6);
 s.last=label;
}
