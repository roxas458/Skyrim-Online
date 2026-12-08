import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { join, resolve, extname, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";
import {SNAPSHOT_PROTOCOL,createSnapshotEncoder} from "../public/net/snapshot-protocol.js";
const root = fileURLToPath(new URL("../", import.meta.url));
const dbFile = process.env.GAME_DB || join(root, "data", "world.sqlite");
let db,api,snapshot,advanceWorld,initialization;
function initialize(){
 return initialization??=(async()=>{
  console.log("Initializing Skyrim world");
  const [storage,application,simulation]=await Promise.all([import("./sqlite.js"),import("./api.js"),import("./game/world-simulation.js")]);
  mkdirSync(dirname(dbFile),{recursive:true});db=storage.openDB(dbFile);
  ({api,snapshot}=application);({advanceWorld}=simulation);
  const worldTick=()=>advanceWorld(db,Date.now()).catch(e=>console.error("World simulation:",e.message));
  setInterval(worldTick,15000).unref();setImmediate(worldTick);
  console.log("Skyrim world initialized");
 })();
}
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const socketServer = new WebSocketServer({ noServer: true, maxPayload: 512 });
function makeURL(r) {
  const u = new URL(process.env.GAME_ORIGIN || process.env.RENDER_EXTERNAL_URL || "http://" + r.headers.host);
  const input = new URL(r.url, u);
  if (input.origin !== u.origin) throw Error("Invalid origin");
  return input;
}
function asRequest(r) {
  return new Request(makeURL(r), { headers: r.headers });
}
async function notify(socket) {
  if (socket.readyState !== WebSocket.OPEN || socket.busy || socket.bufferedAmount>262144) return;
  socket.busy = true;
  try {
    await initialize();
    const world=await snapshot(socket.request, db);
    if(socket.readyState!==WebSocket.OPEN||socket.bufferedAmount>262144)return;
    socket.lastSnapshot=Date.now();
    const combat=world.hero?.combat;
    socket.combatPulse=combat?.mode==="realtime"&&combat.status==="active"&&!world.enemyPopulation?.active?.complete?combat.nextPulse:null;
    socket.send(socket.encoder?socket.encoder.encode(world):JSON.stringify(world),error=>{if(error&&socket.readyState===WebSocket.OPEN)socket.close(1011);});
  } catch (e) {
    if(e.status!==409){console.error("World snapshot:",e.message);if(socket.readyState===WebSocket.OPEN)socket.close(1011);}
  } finally {
    socket.busy = false;
  }
}
let broadcastTimer=null;
function broadcastSoon(){if(broadcastTimer)return;broadcastTimer=setTimeout(()=>{broadcastTimer=null;for(const peer of socketServer.clients)notify(peer);},120);broadcastTimer.unref();}
const server = createServer(async (r, res) => {
  try {
    const u = makeURL(r);
    let reply;
    if(u.pathname==="/health"){reply=new Response(db?"ready":"initializing",{status:db?200:503});}
    else if (u.pathname.startsWith("/api/")) {
      await initialize();
      const chunks = [];
      let size = 0;
      for await (const chunk of r) {
        size += chunk.length;
        if (size > 8192) {
          res.writeHead(413);
          res.end();
          return;
        }
        chunks.push(chunk);
      }
      const request = new Request(u, {
        method: r.method,
        headers: r.headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      reply = await api(request, db);
      if (r.method === "POST" && reply.ok)broadcastSoon();
    } else {
      const dir = join(root, "public");
      const file = resolve(
        dir,
        "." +
          (u.pathname === "/" ? "/index.html" : decodeURIComponent(u.pathname)),
      );
      if (
        !file.startsWith(dir + sep) ||
        !(await stat(file).catch(() => null))?.isFile()
      ) {
        reply = new Response("Not found", { status: 404 });
      } else {
        reply = new Response(await readFile(file), {
          headers: {
            "Content-Type": types[extname(file)] || "application/octet-stream",
          },
        });
      }
    }
    res.writeHead(reply.status, Object.fromEntries(reply.headers));
    res.end(Buffer.from(await reply.arrayBuffer()));
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});
server.on("upgrade", (r, s, head) => {
  let u;
  try{u=makeURL(r);}catch{s.destroy();return;}
  if (
    u.pathname !== "/api/live" ||
    (r.headers.origin && r.headers.origin !== u.origin)
  ) {
    s.destroy();
    return;
  }
  socketServer.handleUpgrade(r, s, head, (ws) => {
    ws.request = asRequest(r);
    ws.encoder=u.searchParams.get("snapshot")===SNAPSHOT_PROTOCOL?createSnapshotEncoder():null;
    ws.lastSync=0;
    ws.alive=true;
    ws.on("pong",()=>{ws.alive=true;});
    ws.on("error", () => {});
    ws.on("message", (message) => {
      if (message.toString() !== "sync"){ws.close(1008);return;}
      // Coalesce explicit refreshes; periodic updates and action broadcasts remain authoritative.
      const now=Date.now();if(now-ws.lastSync>=1000){ws.lastSync=now;notify(ws);}
    });
    notify(ws);
  });
});
setInterval(() => {
  const now=Date.now();
  for(const socket of socketServer.clients)if(now-(socket.lastSnapshot||0)>=2500||(socket.combatPulse&&now>=socket.combatPulse&&now-(socket.lastSnapshot||0)>=500))notify(socket);
}, 250).unref();
setInterval(()=>{
  for(const socket of socketServer.clients){
    if(socket.readyState!==WebSocket.OPEN)continue;
    if(!socket.alive){socket.terminate();continue;}
    socket.alive=false;socket.ping();
  }
},30000).unref();
const args = process.argv.slice(2);
const option = (flag, fallback) =>
  args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback;
const port = Number(option("--port", process.env.PORT || 3000)),
  host = option("--host", process.env.HOST || "127.0.0.1");
server.listen(port, host, () => {
  console.log("HTTP listener bound: "+host+":"+server.address().port);
  initialize().then(()=>console.log("Skyrim Online · http://" + host + ":" + server.address().port)).catch(e=>{console.error("World initialization failed:",e);process.exit(1);});
});
