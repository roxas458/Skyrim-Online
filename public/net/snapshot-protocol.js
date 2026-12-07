// Versioned, connection-local transport. HTTP snapshots and legacy sockets remain unchanged.
export const SNAPSHOT_PROTOCOL="delta1";
export const KEYFRAME_INTERVAL=12;
const fields=Object.freeze(["hero","heroRevision","visitors","chat","coop","civilWar","roadEncounters","enemyPopulation","now","wildlife","calendar","climate","market"]);
const allowed=new Set(fields);
export function validSnapshot(s){return !!s&&typeof s==="object"&&!Array.isArray(s)&&Number.isFinite(s.now)&&Array.isArray(s.visitors)&&Array.isArray(s.chat);}
function complete(s){return validSnapshot(s)&&fields.every(k=>Object.hasOwn(s,k))&&Object.keys(s).every(k=>allowed.has(k));}
export function createSnapshotEncoder(){
 let seq=0,previous=null,identity=null,sinceFull=0;
 return {
  reset(){previous=null;identity=null;sinceFull=0;},
  encode(snapshot){
   if(!complete(snapshot))throw Error("Incomplete world snapshot");
   const nextSeq=seq+1,signature=JSON.stringify([snapshot.hero?.name??null,snapshot.coop?.me??null]);
   const serialized=Object.fromEntries(fields.map(k=>[k,JSON.stringify(snapshot[k])]));
   const full=JSON.stringify({protocol:SNAPSHOT_PROTOCOL,kind:"full",seq:nextSeq,snapshot});
   let wire=full,kind="full";
   if(previous&&identity===signature&&sinceFull<KEYFRAME_INTERVAL-1){
    const patch=Object.fromEntries(fields.filter(k=>previous[k]!==serialized[k]).map(k=>[k,snapshot[k]]));
    const delta=JSON.stringify({protocol:SNAPSHOT_PROTOCOL,kind:"delta",seq:nextSeq,base:seq,patch});
    if(delta.length<full.length){wire=delta;kind="delta";}
   }
   previous=serialized;identity=signature;seq=nextSeq;sinceFull=kind==="full"?0:sinceFull+1;
   return wire;
  }
 };
}
export function createSnapshotDecoder(){
 let seq=0,baseline=null;
 return {
  reset(){seq=0;baseline=null;},
  decode(packet){
   if(!packet?.protocol){if(!validSnapshot(packet))throw Error("Invalid legacy snapshot");return packet;}
   if(packet.protocol!==SNAPSHOT_PROTOCOL||!Number.isSafeInteger(packet.seq)||packet.seq<=seq)throw Error("Invalid snapshot sequence");
   let next;
   if(packet.kind==="full")next=packet.snapshot;
   else if(packet.kind==="delta"){
    if(!baseline||packet.base!==seq||packet.seq!==seq+1||!packet.patch||typeof packet.patch!=="object"||Array.isArray(packet.patch)||Object.keys(packet.patch).some(k=>!allowed.has(k)))throw Error("Snapshot baseline mismatch");
    next={...baseline,...packet.patch};
   }else throw Error("Unknown snapshot kind");
   if(!complete(next))throw Error("Incomplete snapshot");
   // The game UI receives its own object; local UI mutations cannot contaminate the baseline.
   baseline=structuredClone(next);seq=packet.seq;return next;
  }
 };
}
