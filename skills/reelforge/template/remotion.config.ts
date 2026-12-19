/**
 * Configuração do Remotion CLI (render/studio).
 * Todas as opções: https://remotion.dev/docs/config
 */
import { Config } from "@remotion/cli/config";
import "dotenv/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setAudioCodec("aac");
Config.setAudioBitrate("192k");
// WebGL para cenas 3D (@remotion/three). "angle" usa a GPU; troque por "swangle" (software) se a GPU falhar.
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as "angle" | "swangle") || "angle");

// Em Windows, caminhos de projeto muito longos impedem o Chrome de iniciar.
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
