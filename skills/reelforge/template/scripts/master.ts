/**
 * Masterização final: loudnorm em duas passagens (EBU R128) para
 * -14 LUFS integrados e true peak ≤ -1 dBTP, AAC 48 kHz. O vídeo é copiado sem
 * recodificar.
 *   uso: tsx scripts/master.ts <entrada.mp4> <saida.mp4>
 */
import { ffmpeg, ffmpegStderr } from "./lib";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("uso: tsx scripts/master.ts <entrada.mp4> <saida.mp4>");
  process.exit(1);
}
const TARGET = { I: -14, TP: -1.5, LRA: 11 }; // TP -1.5 dá margem para o encoder AAC ficar abaixo de -1 dBTP

const measure = (file: string) => {
  const err = ffmpegStderr(["-i", file, "-af", `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`, "-vn", "-c:a", "pcm_s16le", "-f", "null", "-"]);
  const json = err.slice(err.lastIndexOf("{"), err.lastIndexOf("}") + 1);
  return JSON.parse(json) as Record<string, string>;
};

const m = measure(input);
console.log(`Medição antes: ${m.input_i} LUFS · TP ${m.input_tp} dBTP · LRA ${m.input_lra}`);
ffmpeg([
  "-i", input,
  "-c:v", "copy",
  "-af",
  `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`,
  "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
  "-movflags", "+faststart",
  output,
]);
const after = measure(output);
console.log(`Medição depois: ${after.input_i} LUFS · TP ${after.input_tp} dBTP`);
