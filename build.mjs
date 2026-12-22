import { build } from "esbuild";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "safari15",
  legalComments: "eof",
  outfile: "docs/app.js",
});

await copyFile("src/style.css", "docs/style.css");
await mkdir("docs/fonts", { recursive: true });
for (const font of ["gabarito-latin-wght-normal.woff2", "gabarito-latin-ext-wght-normal.woff2"])
  await copyFile(`node_modules/@fontsource-variable/gabarito/files/${font}`, `docs/fonts/${font}`);

// A tartalomból képzett verzió miatt a telefon frissítés után nem a régi kódot tölti be.
const hash = createHash("sha256")
  .update(await readFile("docs/app.js"))
  .update(await readFile("docs/style.css"))
  .digest("hex")
  .slice(0, 10);
const html = await readFile("src/index.html", "utf8");
await writeFile("docs/index.html", html.replaceAll("{{hash}}", hash));
