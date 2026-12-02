// Construit un aperçu statique autonome (dossier `preview/`), hébergeable dans
// n'importe quel sous-dossier : chemins relatifs + balise <base> calculée.
// Usage : node scripts/build-preview.mjs
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, statSync, rmSync, cpSync, renameSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "out");
const dest = join(root, "preview");

execSync("npx next build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_OUTPUT: "export", NEXT_PUBLIC_PREVIEW: "1" },
});

rmSync(dest, { recursive: true, force: true });
cpSync(out, dest, { recursive: true });
for (const skip of ["studio", "media/hero-logo.mp4", "media/hero-logo-mobile.mp4"]) rmSync(join(dest, skip), { recursive: true, force: true });
for (const f of readdirSync(join(dest, "shoot"))) if (f.endsWith(".jpg")) rmSync(join(dest, "shoot", f));

// Certains hébergeurs réservent les noms commençant par « _ » : _next → nx
renameSync(join(dest, "_next"), join(dest, "nx"));

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const file of walk(dest)) {
  const rel = relative(dest, file);
  if (file.endsWith(".html")) {
    const depth = rel.split(sep).length - 1;
    const up = "../".repeat(depth) || "./";
    let html = readFileSync(file, "utf8");
    html = html.replace(/(["'(])\/(_next|brand|shoot|media|renders)\//g, "$1$2/").replace(/(["'(])_next\//g, "$1nx/");
    html = html.replaceAll("/_next/", "nx/").replace(/(\\?["'(:])\/(brand|shoot|media|renders)\//g, "$1$2/");
    html = html.replace(/href="\/"/g, 'href="index.html"');
    html = html.replace(
      "<head>",
      `<head><script>document.write('<base href="'+new URL('${up}',location.href).href+'">')</script>`,
    );
    writeFileSync(file, html);
  } else if (file.endsWith(".js")) {
    const js = readFileSync(file, "utf8");
    // U+FFFD littéral → séquence d'échappement (certains hébergeurs le refusent)
    const next = js.replace(/"\/_next\/"/g, '"nx/"').replaceAll("/_next/", "nx/").replaceAll("\uFFFD", "\\uFFFD");
    if (next !== js) writeFileSync(file, next);
  } else if (file.endsWith(".css")) {
    writeFileSync(file, readFileSync(file, "utf8").replace(/\/_next\/static\/media\//g, "../media/"));
  }
}
console.log("Aperçu prêt :", dest);
