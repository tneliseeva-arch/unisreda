import { build } from "esbuild";
import { writeFile } from "node:fs/promises";
const result = await build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  write: false,
  outdir: "offline-build",
  define: { "process.env.NODE_ENV": '"production"' },
  charset: "utf8",
});
const script = result.outputFiles
  .find((f) => f.path.endsWith(".js"))
  .text.replace(/<\/script/gi, "<\\/script");
const css = result.outputFiles.find((f) => f.path.endsWith(".css")).text;
const html = `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#315cf5"><title>УниСреда — пространство обучения</title><style>${css}</style></head><body><div id="root"></div><script>${script}</script></body></html>`;
await writeFile("УниСреда_прототип.html", html);
console.log(
  `Offline prototype: ${Math.round(Buffer.byteLength(html) / 1024)} KB; no external dependencies.`,
);
