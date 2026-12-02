import { build } from "esbuild";
import { readdir, readFile, mkdir, cp } from "node:fs/promises";
import { join, extname } from "node:path";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
const files = {};
async function scan(dir = "") {
  for (const f of await readdir(join("public", dir), { withFileTypes: true })) {
    const name = join(dir, f.name);
    if (f.isDirectory()) {
      await scan(name);
      continue;
    }
    const binary = [".webp", ".woff2"].includes(extname(name)),
      data = await readFile(join("public", name));
    files["/" + name] = [
      mime[extname(name)],
      data.toString(binary ? "base64" : "utf8"),
      binary,
    ];
  }
}
await scan();
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await build({
  entryPoints: ["src/worker.js"],
  outfile: "dist/server/index.js",
  bundle: true,
  format: "esm",
  target: "es2022",
  plugins: [
    {
      name: "atlas-assets",
      setup(b) {
        b.onResolve({ filter: /^virtual:atlas-assets$/ }, () => ({
          path: "assets",
          namespace: "game",
        }));
        b.onLoad({ filter: /.*/, namespace: "game" }, () => ({
          contents: "export const files=" + JSON.stringify(files),
        }));
      },
    },
  ],
});
await cp(".openai/hosting.json", "dist/.openai/hosting.json");
await cp("drizzle", "dist/drizzle", { recursive: true });
console.log(
  "Built Worker and " + Object.keys(files).length + " client assets.",
);
