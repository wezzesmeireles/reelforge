import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import "dotenv/config";

export const ROOT = path.resolve(__dirname, "..");
export const CACHE = path.join(ROOT, "cache");
export const PUBLIC = path.join(ROOT, "public");
export const OUTPUT = path.join(ROOT, "output");

const compositorDir = fs
  .readdirSync(path.join(ROOT, "node_modules", "@remotion"))
  .find((d) => d.startsWith("compositor-"));
if (!compositorDir) throw new Error("Remotion compositor (ffmpeg) não encontrado. Rode npm install.");
export const FFMPEG = path.join(ROOT, "node_modules", "@remotion", compositorDir, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
export const FFPROBE = path.join(ROOT, "node_modules", "@remotion", compositorDir, process.platform === "win32" ? "ffprobe.exe" : "ffprobe");

export const ffmpeg = (args: string[]) =>
  execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });

export const ffmpegStderr = (args: string[]) => {
  const { spawnSync } = require("node:child_process") as typeof import("node:child_process");
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stderr;
};

export const probeDuration = (file: string) =>
  Number(
    execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], {
      encoding: "utf8",
    }).trim(),
  );

export const sha = (v: unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 16);

export const ensureDir = (d: string) => fs.mkdirSync(d, { recursive: true });

export const readJson = <T>(p: string): T => JSON.parse(fs.readFileSync(p, "utf8")) as T;
export const writeJson = (p: string, v: unknown) => {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, JSON.stringify(v, null, 2));
};

export const requireEnv = (name: string) => {
  const v = process.env[name]?.trim();
  if (!v) {
    console.error(`\n✖ Variável ${name} ausente. Preencha no arquivo .env (veja .env.example).\n`);
    process.exit(1);
  }
  return v;
};

/** Lê WAV PCM 16-bit mono → Int16Array */
export const readWavMono16 = (file: string) => {
  const buf = fs.readFileSync(file);
  let off = 12;
  let sampleRate = 0;
  let data: Buffer | null = null;
  while (off < buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") sampleRate = buf.readUInt32LE(off + 12);
    if (id === "data") data = buf.subarray(off + 8, off + 8 + size);
    off += 8 + size + (size % 2);
  }
  if (!data) throw new Error(`WAV inválido: ${file}`);
  return { sampleRate, samples: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length)) };
};

export const writeWavMono16 = (file: string, samples: Int16Array, sampleRate: number) => {
  const header = Buffer.alloc(44);
  const dataLen = samples.length * 2;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataLen, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataLen, 40);
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, Buffer.concat([header, Buffer.from(samples.buffer, samples.byteOffset, dataLen)]));
};

/** Slug do vídeo: primeiro argumento posicional (ex.: `tsx scripts/x.ts auxilio-doenca`). */
export const getSlug = () => {
  const slug = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const videos = fs.readdirSync(path.join(ROOT, "src/videos"));
  if (!slug || !videos.includes(slug)) {
    console.error(`\n✖ Informe o vídeo: ${videos.join(" | ")}\n   ex.: npm run render -- ${videos[0]}\n`);
    process.exit(1);
  }
  return slug;
};

export const flag = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");

/** Caminhos de um vídeo. */
export const videoPaths = (slug: string) => {
  const dir = path.join(ROOT, "src/videos", slug);
  const assets = path.join(PUBLIC, "assets", slug);
  return {
    dir,
    script: path.join(dir, "script.json"),
    timeline: path.join(dir, "timeline.json"),
    assets,
    voiceOriginal: path.join(assets, "narracao-original.mp3"),
    voiceWav: path.join(assets, "narracao.wav"),
    music: path.join(assets, "trilha.wav"),
    outVideo: path.join(OUTPUT, `${slug}.mp4`),
    outSrt: path.join(OUTPUT, `${slug}.srt`),
    outWav: path.join(OUTPUT, `${slug}-narracao.wav`),
    outThumb: path.join(OUTPUT, `${slug}-thumbnail.png`),
  };
};
