import { api, snapshot } from "./api.js";
import {advanceWorld} from "./game/world-simulation.js";
import { files } from "virtual:atlas-assets";
export default {
  async scheduled(_event,env,ctx){ctx.waitUntil(advanceWorld(env.DB,Date.now()));},
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (
      path === "/api/live" &&
      req.headers.get("Upgrade")?.toLowerCase() === "websocket"
    ) {
      const origin=req.headers.get("origin");
      if(origin&&origin!==new URL(req.url).origin)return new Response("Forbidden",{status:403});
      const [client, server] = Object.values(new WebSocketPair());
      server.accept();
      let busy = false,closed=false;
      const update = async () => {
        if (busy||closed) return;
        busy = true;
        try {
          const data=await snapshot(req,env.DB);if(!closed)server.send(JSON.stringify(data));
        } catch(e) {
          if(e.status===409)return;
          closed=true;clearInterval(timer);
          try{server.close(1011);}catch{}
        } finally {
          busy = false;
        }
      };
      const timer = setInterval(update, 3500);
      let lastSync = 0;
      server.addEventListener("message", (event) => {
        if (event.data !== "sync") {
          server.close(1008);
          return;
        }
        if (Date.now() - lastSync > 2000) {
          lastSync = Date.now();
          update();
        }
      });
      const stop=()=>{closed=true;clearInterval(timer);};
      server.addEventListener("close",stop);
      server.addEventListener("error",stop);
      update();
      return new Response(null, { status: 101, webSocket: client });
    }
    if (path.startsWith("/api/")) return api(req, env.DB);
    const asset = files[path === "/" ? "/index.html" : path];
    if (!Array.isArray(asset))
      return new Response("Not found", { status: 404 });
    const [mime, body, binary] = asset;
    return new Response(
      binary ? Uint8Array.from(atob(body), (c) => c.charCodeAt(0)) : body,
      {
        headers: { "content-type": mime, "x-content-type-options": "nosniff" },
      },
    );
  },
};
