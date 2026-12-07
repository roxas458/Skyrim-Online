import {SNAPSHOT_PROTOCOL,createSnapshotDecoder,validSnapshot} from "./snapshot-protocol.js";
export async function request(path, data) {
  let res;
  const signal=AbortSignal.timeout(data?45000:65000);
  try{res=await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),signal,
        }
      : { cache: "no-store",signal },
  );}catch(e){throw Error(signal.aborted?(data?"Сервер не ответил вовремя. Проверь результат действия перед повтором.":"Сервер не ответил вовремя."):"Нет связи с сервером. Проверь подключение.");}
  let body;try{body=await res.json();}catch{const e=Error("Сервер вернул некорректный ответ.");e.status=res.status;throw e;}
  if (!res.ok) {const e=Error(body?.error || "Ошибка сервера.");e.status=res.status;throw e;}
  if(!body||typeof body!=="object"||Array.isArray(body)){const e=Error("Сервер вернул некорректный ответ.");e.status=res.status;throw e;}
  return body;
}

// Discard older packets and responses belonging to a previous login session.
function encounterRevisions(packet){
 const p=packet.enemyPopulation,revisions=new Map();
 for(const g of [...(p?.nearby||[]),...(p?.room?[p.room]:[])])for(const m of g.members||[])revisions.set(m.id,Number.isInteger(m.shared?.revision)?m.shared.revision:0);
 if(p?.active&&Number.isInteger(p.active.revision))revisions.set(p.active.id,p.active.revision);
 return revisions;
}
export function createSnapshotGate(){
  let epoch=0,last=null;
  return {
    token:()=>epoch,
    reset:()=>{epoch++;last=null;},
    accept(next,token=epoch){
      if(token!==epoch||!next||!Number.isFinite(next.now)||!Array.isArray(next.visitors)||!Array.isArray(next.chat))return false;
      const revisions=encounterRevisions(next),worldEpoch=next.enemyPopulation?.epoch;
      if(last){
        if(worldEpoch===last.worldEpoch)for(const [id,revision] of revisions)if(revision<(last.encounters.get(id)||0))return false;
        if(next.now<last.now)return false;
        if(next.hero?.name&&next.hero.name===last.hero?.name&&Number.isInteger(next.heroRevision)&&Number.isInteger(last.heroRevision)&&next.heroRevision<last.heroRevision)return false;
        if(next.coop?.me===last.coop?.me&&Number.isInteger(next.coop?.revision)&&Number.isInteger(last.coop?.revision)&&next.coop.revision<last.coop.revision)return false;
        if(next.market?.place&&next.market.place===last.market?.place&&Number.isInteger(next.market.revision)&&Number.isInteger(last.market.revision)&&next.market.revision<last.market.revision)return false;
      }
      const encounters=worldEpoch===last?.worldEpoch?new Map(last?.encounters):new Map();
      for(const [id,revision] of revisions)encounters.set(id,revision);
      last={worldEpoch,encounters,now:next.now,hero:next.hero?{name:next.hero.name}:null,heroRevision:next.heroRevision,coop:next.coop?{me:next.coop.me,revision:next.coop.revision}:null,market:next.market?{place:next.market.place,revision:next.market.revision}:null};
      return true;
    }
  };
}

export function createConnection({apply,refresh,onOffline}){
 let socket,retry=null,refreshing=false,lastPacket=0,failures=0;
function connect() {
  clearTimeout(retry);retry=null;
  if (socket) {
    socket.onclose = null;
    socket.onmessage = null;
    socket.close();
  }
  const decoder=createSnapshotDecoder();
  const ws = new WebSocket(
    (window.location.protocol === "https:" ? "wss:" : "ws:") +
      "//" +
      window.location.host +
      "/api/live?snapshot="+SNAPSHOT_PROTOCOL,
  );
  socket = ws;lastPacket=Date.now();
  ws.onmessage = (e) => {
    if (socket === ws) {
      try {
        const next=decoder.decode(JSON.parse(e.data));if(!validSnapshot(next))throw Error("Invalid world snapshot");
        apply(next);lastPacket=Date.now();failures=0;
      } catch(e) {console.warn("World snapshot could not be applied",e.message);ws.close();}
    }
  };
  ws.onclose = () => {
    if(socket!==ws)return;
    onOffline();
    failures++;const delay=Math.min(30000,1000*2**Math.min(5,failures));retry=setTimeout(()=>{if(socket===ws)connect();},Math.round(delay*(.8+Math.random()*.2)));
  };
}
setInterval(() => {
  if(socket?.readyState===WebSocket.CONNECTING&&Date.now()-lastPacket>20000)socket.close();
  else if (socket?.readyState === WebSocket.OPEN){const age=Date.now()-lastPacket;if(age>20000)socket.close();else if(age>8000)socket.send("sync");}
}, 12000);
setInterval(() => {
  if ((!socket || socket.readyState !== WebSocket.OPEN)&&!refreshing){
    refreshing=true;
    refresh().catch(()=>{if(!socket||socket.readyState!==WebSocket.OPEN)onOffline();}).finally(()=>{refreshing=false;});
  }
}, 5000);

 function resume(){if(socket?.readyState===WebSocket.OPEN){socket.send("sync");}else if(socket?.readyState!==WebSocket.CONNECTING)connect();}
 window.addEventListener("online",resume);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume();});
 return {connect};
}
