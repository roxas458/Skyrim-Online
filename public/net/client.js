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

export function createConnection({apply,refresh,onOffline}){
 let socket;
function connect() {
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
  socket = ws;
  ws.onmessage = (e) => {
    if (socket === ws) {
      try {
        apply(JSON.parse(e.data));
      } catch {}
    }
  };
  ws.onclose = () => {
    if (socket === ws)
      setTimeout(() => {
        if (socket === ws) connect();
      }, 6500);
  };
}
setInterval(() => {
  if (socket?.readyState === WebSocket.OPEN) socket.send("sync");
}, 12000);
setInterval(() => {
  if (!socket || socket.readyState !== WebSocket.OPEN)
    refresh().catch(() => {
      onOffline();
    });
}, 5000);

 return {connect};
}
