import { build } from "esbuild";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  existsSync,
  readdirSync,
} from "node:fs";
import { dirname, join } from "node:path";
const dir = "portable";
mkdirSync(dir, { recursive: true });
const read = (p) => readFileSync(p, "utf8");
const write = (p, value) => writeFileSync(join(dir, p), value);
const server = await build({
  entryPoints: ["scripts/serve.ts"],
  platform: "node",
  target: "node24",
  bundle: true,
  outfile: dir + "/start.cjs",
  metafile: true,
  define: { esbuildDetection: "1" },
  keepNames: true,
});
const client = await build({
  stdin: {
    contents:
      'import {createRoot} from "react-dom/client"; import Home from "./app/page"; createRoot(document.querySelector("#root")).render(<Home/>);',
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  minify: true,
  metafile: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = client.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
write(
  "index.html",
  `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UtaNumber</title><style>${read("app/style.css")}</style><body><section id="root" style="display:contents"></section><script>${js}</script></body></html>`,
);
copyFileSync("public/nanoha-MIT.txt", dir + "/nanoha-MIT.txt");
const packages = new Set();
for (const file of Object.keys({
  ...server.metafile.inputs,
  ...client.metafile.inputs,
})) {
  if (!file.startsWith("node_modules/")) continue;
  let folder = dirname(file);
  while (folder.includes("node_modules")) {
    if (existsSync(join(folder, "package.json"))) packages.add(folder);
    folder = dirname(folder);
  }
}
let notices =
  read("lexicon/README.md") + read("lexicon/IPADIC-NOTICE.md") + "\n";
for (const folder of packages) {
  for (const f of readdirSync(folder).filter((f) =>
    /^(license|licence|notice|copying)(\.|$)/i.test(f),
  ))
    notices += folder + "\n" + read(join(folder, f)) + "\n";
}
write("THIRD-PARTY.txt", notices);
write("Start.cmd", '@echo off\r\ncd /d "%~dp0"\r\nnode start.cjs\r\npause\r\n');
write("README.txt", read("PERSONAL.md"));
