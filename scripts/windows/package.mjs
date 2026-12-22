import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const title = "Lanterns of Briar Crown";
const out = "review-output";
const dir = join(out, title);
const archive = join(out, title + " - Chapters 1-5.zip");
// A new path also avoids reusing the v1 crown from the Windows icon cache.
const icon = join(dir, "Lantern.ico");
const pngs = await Promise.all([16,20,24,32,40,48,64,96,128,256].map(size =>
  sharp("assets/icons/ui/lantern-v01.png")
    .resize(size,size,{fit:"contain",background:"#00000000"}).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(1,2);
header.writeUInt16LE(pngs.length,4);
let offset = header.length;
pngs.forEach((png,i)=>{
  const entry = 6 + 16*i;
  header[entry] = header[entry+1] = png.readUInt32BE(16) % 256;
  header.writeUInt16LE(1,entry+4);
  header.writeUInt16LE(32,entry+6);
  header.writeUInt32LE(png.length,entry+8);
  header.writeUInt32LE(offset,entry+12);
  offset += png.length;
});
await writeFile(icon, Buffer.concat([header,...pngs]));
await copyFile("scripts/windows/Read Me.txt",join(dir,"Read Me.txt"));
execFileSync("tar.exe",["-a","-cf",archive,"-C",out,title]);
const compiler = join(process.env.SystemRoot,"Microsoft.NET","Framework","v4.0.30319","csc.exe");
execFileSync(compiler,["/nologo","/target:winexe","/platform:anycpu","/optimize+",
  "/reference:System.IO.Compression.dll","/reference:System.IO.Compression.FileSystem.dll",
  "/win32icon:"+icon,"/resource:"+archive+",Game.zip",
  "/out:"+join(out,title+" Setup.exe"),join("scripts","windows","Setup.cs")],{stdio:"inherit"});
