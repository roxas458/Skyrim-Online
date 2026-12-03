export async function request(path, data) {
  const res = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const body = await res.json();
  if (!res.ok) throw Error(body.error || "Ошибка сервера.");
  return body;
}

// Discard older packets and responses belonging to a previous login session.
export function createSnapshotGate(){
  let epoch=0,last=null;
  return {
    token:()=>epoch,
    reset:()=>{epoch++;last=null;},
    accept(next,token=epoch){
      if(token!==epoch||!next||!Number.isFinite(next.now)||!Array.isArray(next.visitors)||!Array.isArray(next.chat))return false;
      if(last){
        if(next.now<last.now)return false;
        if(next.hero?.name&&next.hero.name===last.hero?.name&&Number.isInteger(next.heroRevision)&&Number.isInteger(last.heroRevision)&&next.heroRevision<last.heroRevision)return false;
      }
      last={now:next.now,hero:next.hero?{name:next.hero.name}:null,heroRevision:next.heroRevision};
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
  const ws = new WebSocket(
    (window.location.protocol === "https:" ? "wss:" : "ws:") +
      "//" +
      window.location.host +
      "/api/live",
  );
  socket = ws;lastPacket=Date.now();
  ws.onmessage = (e) => {
    if (socket === ws) {
      try {
        const next=JSON.parse(e.data);if(!Number.isFinite(next?.now))return;
        lastPacket=Date.now();failures=0;apply(next);
      } catch {}
    }
  };
  ws.onclose = () => {
    if(socket!==ws)return;
    onOffline();
    failures++;retry=setTimeout(()=>{if(socket===ws)connect();},Math.min(30000,2000*2**Math.min(4,failures)));
  };
}
setInterval(() => {
  if (socket?.readyState === WebSocket.OPEN){if(Date.now()-lastPacket>20000)socket.close();else socket.send("sync");}
}, 12000);
setInterval(() => {
  if ((!socket || socket.readyState !== WebSocket.OPEN)&&!refreshing){
    refreshing=true;
    refresh().catch(()=>{if(!socket||socket.readyState!==WebSocket.OPEN)onOffline();}).finally(()=>{refreshing=false;});
  }
}, 5000);

 return {connect};
}
