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
      let busy = false;
      const update = async () => {
        if (busy) return;
        busy = true;
        try {
          server.send(JSON.stringify(await snapshot(req, env.DB)));
        } catch(e) {
          if(e.status===409)return;
          clearInterval(timer);
          server.close(1011);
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
      server.addEventListener("close", () => clearInterval(timer));
      server.addEventListener("error", () => clearInterval(timer));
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
