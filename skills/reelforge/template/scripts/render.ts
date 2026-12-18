/**
 * Render final de um vídeo + masterização + thumbnail.
 *   uso: tsx scripts/render.ts <slug> [--preview]
 *   --preview → 540×960, rápido, sem masterização (output/<slug>-preview.mp4)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { getSlug, OUTPUT, ROOT, videoPaths } from "./lib";

const slug = getSlug();
const P = videoPaths(slug);
const preview = process.argv.includes("--preview");
const remotion = (args: string[]) =>
  execFileSync(process.execPath, [path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js"), ...args], { stdio: "inherit", cwd: ROOT });

if (preview) {
  remotion(["render", slug, path.join(OUTPUT, `${slug}-preview.mp4`), "--scale=0.5", "--crf=24"]);
} else {
  const raw = path.join(OUTPUT, `_raw-${slug}.mp4`);
  remotion(["render", slug, raw, "--crf=16", "--audio-bitrate=320k"]);
  execFileSync(process.execPath, [path.join(ROOT, "node_modules/tsx/dist/cli.mjs"), path.join(ROOT, "scripts/master.ts"), raw, P.outVideo], { stdio: "inherit", cwd: ROOT });
  fs.rmSync(raw, { force: true });
  remotion(["still", `${slug}-thumb`, P.outThumb]);
  console.log(`\n✔ ${path.relative(ROOT, P.outVideo)} · ${path.relative(ROOT, P.outThumb)}`);
}
