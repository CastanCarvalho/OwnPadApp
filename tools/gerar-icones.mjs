// Gera assets/icones.js só com os ícones que as páginas usam, tirados da biblioteca do app
// (OwnPad/desktop/app/web/src/lib/icones.json, gerada por OwnPad/design/icones/gerar.mjs).
// Uso (na pasta do site):  node tools/gerar-icones.mjs
//
// Nas páginas: <span class="ic" data-ic="discord"></span>. Ícone fora da biblioteca: "x:<nome do Tabler>"
// (contorno, lido de OwnPad/design/icones/node_modules/@tabler/icons, que precisa de npm install lá).
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(site, "..", "OwnPad");
const lib = JSON.parse(readFileSync(join(app, "desktop/app/web/src/lib/icones.json"), "utf8"));
const tabler = join(app, "design/icones/node_modules/@tabler/icons/icons/outline");

// Páginas
const pages = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    if (f.startsWith(".") || f === "tools" || f === "node_modules") continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html")) pages.push(p);
  }
};
walk(site);
const used = new Set();
for (const p of pages) for (const m of readFileSync(p, "utf8").matchAll(/data-ic="([^"]+)"/g)) used.add(m[1]);

const all = new Map(lib.grupos.flatMap((g) => g.icones.map((i) => [i.id, i])));
const icons = {};
const anims = new Set();
for (const id of [...used].sort()) {
  let ic;
  if (id.startsWith("x:")) {
    const svg = readFileSync(join(tabler, id.slice(2) + ".svg"), "utf8");
    const p = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => ({ d: m[1] }));
    if (!p.length) throw new Error(`${id}: sem <path>`);
    ic = { l: 1, cor: "", ms: 460, w: { a: "beat" }, p };
  } else {
    const i = all.get(id);
    if (!i) throw new Error(`Ícone "${id}" não existe na biblioteca do app`);
    ic = { l: i.l, cor: i.cor, ms: i.ms, w: i.w, p: i.p };
  }
  if (ic.w?.a) anims.add(ic.w.a);
  ic.p.forEach((p) => p.a && anims.add(p.a));
  icons[id] = ic;
}
const out = {
  icons,
  anims: Object.fromEntries([...anims].sort().map((a) => [a, lib.anims[a]])),
};
const header = `/* GERADO por tools/gerar-icones.mjs a partir da biblioteca de ícones do OwnPad. Não edite à mão.
 * ${lib.licenca.replace(/\*\//g, "* /")}
 */
`;
writeFileSync(join(site, "assets/icones.js"), header + "window.OWNPAD_ICONES = " + JSON.stringify(out) + ";\n");
console.log(`${Object.keys(icons).length} ícones, ${anims.size} movimentos → assets/icones.js (${pages.length} páginas)`);
