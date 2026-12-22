import { build } from "vite";
import sharp from "sharp";
import { Script } from "node:vm";
import { readFile, copyFile, mkdir, readdir, writeFile } from "node:fs/promises";

// A classic script also works on file://, where browsers block module imports.
const outDir = "review-output/Lanterns of Briar Crown";
await build({
  base: "./", publicDir: false, logLevel: "warn",
  build: {
    outDir, emptyOutDir: true, modulePreload: false, cssCodeSplit: false,
    rolldownOptions: {
      input: "src/main.tsx",
      output: { format: "es", codeSplitting: false, entryFileNames: "assets/adventure.js" },
    },
  },
});
// Capture the bundle location once. Some artwork is resolved after startup.
const bundle = outDir + "/assets/adventure.js";
const source = (await readFile(bundle, "utf8")).replaceAll("import.meta", "adventureModule");
const standalone = "(function(adventureModule){'use strict';\n" + source + "\n})({url:document.currentScript.src});";
new Script(standalone);
await writeFile(bundle, standalone);
const styles = (await readdir(outDir + "/assets")).filter(f => f.endsWith(".css"));
if (styles.length !== 1) throw Error("Expected one bundled stylesheet.");
await mkdir(outDir + "/music", { recursive: true });
for (const track of await readdir("public/music")) {
  if (track.endsWith(".mp3")) await copyFile("public/music/" + track, outDir + "/music/" + track);
}
// Embed the icon so file:// launches don't rely on a separate favicon request.
const icon = await sharp("assets/icons/ui/lantern-v01.png")
  .resize(64,64,{fit:"contain",background:"#00000000"}).png().toBuffer();
await writeFile(outDir + "/Play.html", `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lanterns of Briar Crown</title>
<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,${icon.toString("base64")}">
<link rel="stylesheet" href="./assets/${styles[0]}">
</head><body>
<div id="root">Opening Lanterns of Briar Crown… If the adventure doesn't open, extract the entire ZIP and open Play.html in Edge or Chrome.</div>
<script src="./assets/adventure.js"></script>
</body></html>`);
console.log("Open " + outDir + "/Play.html");
