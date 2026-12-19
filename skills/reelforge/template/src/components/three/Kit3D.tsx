/**
 * Kit 3D do ReelForge (Remotion + @remotion/three + Three.js), feito só com primitivas:
 * nenhum modelo, textura ou HDR de terceiros. Tudo é determinístico por frame.
 *
 * - <Stage3D>: canvas 3D transparente (o fundo 2D aparece atrás), luzes, ambiente de reflexo
 *   gerado em código (RoomEnvironment), chão que recebe sombra e câmera animada por keyframes.
 * - Objetos: Coin, CoinRain, Card3D, Phone3D, Paper3D, LotteryGlobe, Gavel, Calendar3D,
 *   Billboard3D, Shield3D, Bank3D, CheckBadge, DocCard, Scales3D, Bubble3D.
 * - useTextTexture: textura desenhada num <canvas> 2D (texto nítido sobre objetos 3D).
 *
 * Unidades: com a câmera padrão (fov 40, z = 8) a tela vertical mostra ~3,3 × 5,8 unidades.
 */
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Key, springKeys, springKeysObj } from "../../animations/keyframes";
import { COLORS } from "../../config/brand";

export type Vec3 = [number, number, number];
export type CamKey = { x: number; y: number; z: number; tx: number; ty: number; tz: number };

const DISPLAY = "'Montserrat', 'Arial Black', 'Segoe UI', sans-serif";
const BODY = "'Manrope', 'Segoe UI', Arial, sans-serif";

/* ------------------------------------------------------------------ texturas de texto */
export const useTextTexture = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    draw(ctx, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
const fitText = (ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, weight = 900, family = DISPLAY) => {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    s -= 2;
  } while (ctx.measureText(text).width > maxW && s > 10);
};

/* ------------------------------------------------------------------ palco */
const Environment: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

const CameraRig: React.FC<{ keys: Key<CamKey>[]; shake?: Key<number>[] }> = ({ keys, shake = [{ at: 0, v: 0 }] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const v = springKeysObj(frame, fps, keys, { damping: 20, stiffness: 40, mass: 1.2 });
  const sh = springKeys(frame, fps, shake, { damping: 12, stiffness: 120, mass: 0.5 });
  const t = frame / fps;
  // câmera nunca parada: deriva lenta + tremor opcional
  const dx = Math.sin(t * 0.7) * 0.06 + (random(`sx${frame}`) - 0.5) * sh * 0.12;
  const dy = Math.cos(t * 0.53) * 0.04 + (random(`sy${frame}`) - 0.5) * sh * 0.12;
  useLayoutEffect(() => {
    camera.position.set(v.x + dx, v.y + dy, v.z);
    camera.lookAt(v.tx, v.ty, v.tz);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const Stage3D: React.FC<{
  cam: Key<CamKey>[];
  shake?: Key<number>[];
  accent?: string;
  /** luz de alerta (0–1): avermelha a luz de recorte */
  alarm?: number;
  floor?: boolean;
  children: React.ReactNode;
}> = ({ cam, shake, accent = COLORS.gold, alarm = 0, floor = true, children }) => {
  const { width, height } = useVideoConfig();
  const rim = new THREE.Color(accent).lerp(new THREE.Color(COLORS.red), alarm);
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }} camera={{ fov: 40, near: 0.1, far: 100, position: [0, 0.5, 8] }} style={{ position: "absolute", inset: 0 }}>
      <Environment />
      <CameraRig keys={cam} shake={shake} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 5]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[-3.5, 1.5, 2.5]} intensity={40} distance={18} color={rim} />
      <pointLight position={[3.5, -0.5, 3]} intensity={18} distance={14} color={"#7FA6FF"} />
      {floor ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]} receiveShadow>
          <circleGeometry args={[7, 64]} />
          <shadowMaterial opacity={0.45} />
        </mesh>
      ) : null}
      {children}
    </ThreeCanvas>
  );
};

/* ------------------------------------------------------------------ materiais */
export const GoldMat: React.FC<{ emissive?: number }> = ({ emissive = 0.08 }) => (
  <meshStandardMaterial color={"#E2B65A"} metalness={1} roughness={0.28} emissive={"#5A3B05"} emissiveIntensity={emissive} />
);

/* ------------------------------------------------------------------ moedas */
export const Coin: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number }> = ({ position = [0, 0, 0], rotation = [Math.PI / 2, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.3, 0.3, 0.06, 48]} />
      <GoldMat />
    </mesh>
    <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.24, 0.018, 12, 48]} />
      <GoldMat emissive={0.15} />
    </mesh>
  </group>
);

/** Chuva de moedas a partir de `at` (frames relativos). */
export const CoinRain: React.FC<{ at: number; count?: number; seed?: string; spread?: number; y0?: number }> = ({ at, count = 26, seed = "rain", spread = 1.7, y0 = 3.6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const d = random(`${seed}d${i}`) * 40;
        const t = Math.max(0, (frame - at - d) / fps);
        if (frame - at < d) return null;
        const x = (random(`${seed}x${i}`) - 0.5) * 2 * spread;
        const z = (random(`${seed}z${i}`) - 0.5) * 2 - 0.6;
        const y = y0 - 4.2 * t * t;
        if (y < -4) return null;
        const r = random(`${seed}r${i}`) * 6;
        return <Coin key={i} position={[x, y, z]} rotation={[Math.PI / 2 + t * (3 + r), t * (2 + r), t * r]} scale={0.6 + random(`${seed}s${i}`) * 0.4} />;
      })}
    </>
  );
};

/* ------------------------------------------------------------------ carta de crédito (frente dourada / verso GOLPE) */
export const Card3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; front?: { title: string; value: string; tag: string } }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  front = { title: "CARTA DE CRÉDITO", value: "R$ 80.000", tag: "GARANTIDA ✓" },
}) => {
  const fr = useTextTexture(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#F6DD9C");
    g.addColorStop(0.5, "#D9A945");
    g.addColorStop(1, "#9C7124");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.2, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2B1D05";
    fitText(ctx, front.title, w - 140, 64);
    ctx.fillText(front.title, 70, 120);
    fitText(ctx, front.value, w - 140, 150);
    ctx.fillText(front.value, 70, 330);
    ctx.fillStyle = "#0E6B3A";
    roundRect(ctx, 70, 430, 460, 110, 26);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fitText(ctx, front.tag, 420, 60);
    ctx.fillText(front.tag, 95, 505);
    ctx.fillStyle = "#4A3510";
    ctx.fillRect(w - 250, 430, 170, 120);
  }, [front.title, front.value, front.tag]);
  const bk = useTextTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = "#B71C1C";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,0,0,.25)";
    ctx.lineWidth = 40;
    for (let i = -h; i < w; i += 110) {
      ctx.beginPath();
      ctx.moveTo(i, h);
      ctx.lineTo(i + h, 0);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    fitText(ctx, "GOLPE", w - 160, 250);
    const tw = ctx.measureText("GOLPE").width;
    ctx.fillText("GOLPE", (w - tw) / 2, h / 2 + 85);
  }, []);
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: "#8C6A24", metalness: 0.9, roughness: 0.3 });
    return [side, side, side, side, new THREE.MeshStandardMaterial({ map: fr, metalness: 0.35, roughness: 0.35 }), new THREE.MeshStandardMaterial({ map: bk, metalness: 0.1, roughness: 0.5 })];
  }, [fr, bk]);
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow material={mats}>
      <boxGeometry args={[2.4, 1.5, 0.05]} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ celular com mensagem */
export const Phone3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; message: string; from?: string; show?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, message, from = "Vendedor", show = 1 }) => {
  const scr = useTextTexture(540, 1080, (ctx, w, h) => {
    ctx.fillStyle = "#0B141A";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1F2C34";
    ctx.fillRect(0, 0, w, 150);
    ctx.fillStyle = "#cfd8dc";
    ctx.beginPath();
    ctx.arc(70, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `800 40px ${BODY}`;
    ctx.fillText(from, 125, 104);
    // balão
    ctx.fillStyle = "#1F2C34";
    roundRect(ctx, 30, 300, w - 80, 330, 30);
    ctx.fill();
    ctx.fillStyle = "#E9EDEF";
    ctx.font = `700 44px ${BODY}`;
    const words = message.split(" ");
    let line = "";
    let y = 380;
    for (const wd of words) {
      if (ctx.measureText(line + wd).width > w - 150) {
        ctx.fillText(line, 60, y);
        line = "";
        y += 58;
      }
      line += wd + " ";
    }
    ctx.fillText(line, 60, y);
    ctx.fillStyle = "#8696A0";
    ctx.font = `600 28px ${BODY}`;
    ctx.fillText("10:42 ✓✓", w - 210, 600);
  }, [message, from]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[1.25, 2.5, 0.12]} />
        <meshStandardMaterial color={"#111"} metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.062]}>
        <planeGeometry args={[1.12, 2.3]} />
        <meshBasicMaterial map={scr} toneMapped={false} transparent opacity={show} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ contrato */
export const Paper3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; title?: string; sign?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, title = "CONTRATO", sign = 0 }) => {
  const steps = Math.round(sign * 10);
  const tex = useTextTexture(768, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#FBF8F1";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1A1A1A";
    fitText(ctx, title, w - 120, 64);
    ctx.fillText(title, 60, 120);
    ctx.fillStyle = "#CFC6B4";
    for (let i = 0; i < 11; i++) ctx.fillRect(60, 190 + i * 52, (w - 120) * (0.6 + ((i * 37) % 40) / 100), 16);
    ctx.fillStyle = "#333";
    ctx.fillRect(60, h - 150, 300, 4);
    ctx.font = `600 24px ${BODY}`;
    ctx.fillText("Assinatura", 60, h - 110);
    if (steps > 0) {
      ctx.strokeStyle = "#1E3A8A";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= steps * 6; i++) {
        const x = 70 + i * 4.5;
        const y = h - 175 + Math.sin(i * 0.55) * 22 - Math.cos(i * 0.21) * 10;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, [title, steps]);
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <boxGeometry args={[1.5, 2, 0.02]} />
      <meshStandardMaterial attach="material-0" color="#e8e2d4" />
      <meshStandardMaterial attach="material-1" color="#e8e2d4" />
      <meshStandardMaterial attach="material-2" color="#e8e2d4" />
      <meshStandardMaterial attach="material-3" color="#e8e2d4" />
      <meshStandardMaterial attach="material-4" map={tex} roughness={0.9} />
      <meshStandardMaterial attach="material-5" color="#e8e2d4" />
    </mesh>
  );
};

/* ------------------------------------------------------------------ globo do sorteio */
export const LotteryGlobe: React.FC<{ position?: Vec3; scale?: number; spin?: number; out?: number }> = ({ position = [0, 0, 0], scale = 1, spin = 1, out = 0 }) => {
  const frame = useCurrentFrame();
  const a = (frame / 30) * 2.2 * spin;
  return (
    <group position={position} scale={scale}>
      <group rotation={[0.3, a, 0.15]}>
        <mesh>
          <sphereGeometry args={[0.95, 20, 14]} />
          <meshStandardMaterial color={"#E2B65A"} metalness={1} roughness={0.3} wireframe />
        </mesh>
        {Array.from({ length: 14 }).map((_, i) => {
          const ph = a * (1.5 + random(`b${i}`)) + i;
          const r = 0.55 * random(`br${i}`) + 0.2;
          return (
            <mesh key={i} position={[Math.cos(ph) * r, Math.sin(ph * 1.3 + i) * 0.5 - 0.25, Math.sin(ph) * r]} castShadow>
              <sphereGeometry args={[0.12, 20, 14]} />
              <meshStandardMaterial color={["#E53935", "#FFFFFF", "#2F6FED", "#2FBF71"][i % 4]} roughness={0.25} metalness={0.1} />
            </mesh>
          );
        })}
      </group>
      {/* bola sorteada saindo */}
      {out > 0 ? (
        <mesh position={[1.25 * out, -0.85 + Math.sin(out * Math.PI) * 0.4, 0.3]} castShadow>
          <sphereGeometry args={[0.17, 24, 16]} />
          <meshStandardMaterial color={"#E2B65A"} metalness={1} roughness={0.2} emissive={"#6b4a10"} emissiveIntensity={0.4} />
        </mesh>
      ) : null}
      <mesh position={[0, -1.08, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.45, 0.3, 32]} />
        <meshStandardMaterial color={"#3A2A10"} metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ martelo do lance */
export const Gavel: React.FC<{ position?: Vec3; scale?: number; strikeAt: number }> = ({ position = [0, 0, 0], scale = 1, strikeAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lift = interpolate(frame, [strikeAt - 14, strikeAt - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hit = spring({ frame: frame - strikeAt + 3, fps, config: { damping: 9, stiffness: 320, mass: 0.6 } });
  const ang = frame < strikeAt - 3 ? 0.9 * lift : 0.9 * (1 - hit);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, -0.95, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.22, 40]} />
        <meshStandardMaterial color={"#5B3A1E"} roughness={0.5} metalness={0.15} />
      </mesh>
      <group position={[0.9, -0.5, 0]} rotation={[0, 0, ang]}>
        <mesh position={[-0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 1.3, 20]} />
          <meshStandardMaterial color={"#6B4423"} roughness={0.45} />
        </mesh>
        <mesh position={[-1.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.62, 32]} />
          <meshStandardMaterial color={"#6B4423"} roughness={0.4} />
        </mesh>
        {[-0.27, 0.27].map((y) => (
          <mesh key={y} position={[-1.2, y, 0]}>
            <cylinderGeometry args={[0.215, 0.215, 0.06, 32]} />
            <GoldMat />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ calendário com "?" */
export const Calendar3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; label?: string }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, label = "?" }) => {
  const tex = useTextTexture(768, 768, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#E53935";
    ctx.fillRect(0, 0, w, 190);
    ctx.fillStyle = "#fff";
    ctx.font = `900 96px ${DISPLAY}`;
    const m = "DATA";
    ctx.fillText(m, (w - ctx.measureText(m).width) / 2, 130);
    ctx.fillStyle = "#0B1426";
    ctx.font = `900 440px ${DISPLAY}`;
    ctx.fillText(label, (w - ctx.measureText(label).width) / 2, h - 130);
  }, [label]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 1.5, 0.12]} />
        <meshStandardMaterial attach="material-0" color="#ddd" />
        <meshStandardMaterial attach="material-1" color="#ddd" />
        <meshStandardMaterial attach="material-2" color="#ddd" />
        <meshStandardMaterial attach="material-3" color="#ddd" />
        <meshStandardMaterial attach="material-4" map={tex} roughness={0.7} />
        <meshStandardMaterial attach="material-5" color="#ddd" />
      </mesh>
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.09, 0.025, 10, 24]} />
          <GoldMat />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ outdoor de propaganda (com X vermelho) */
export const Billboard3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; text: string; sub?: string; cross?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, text, sub = "", cross = 0 }) => {
  const tex = useTextTexture(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#FFE066");
    g.addColorStop(1, "#FFB703");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1A1A1A";
    fitText(ctx, text, w - 120, 120);
    ctx.fillText(text, (w - ctx.measureText(text).width) / 2, h / 2 + 10);
    ctx.font = `700 54px ${BODY}`;
    ctx.fillText(sub, (w - ctx.measureText(sub).width) / 2, h / 2 + 110);
    ctx.fillStyle = "#E53935";
    ctx.beginPath();
    ctx.moveTo(w - 210, 40);
    ctx.lineTo(w - 40, 40);
    ctx.lineTo(w - 40, 150);
    ctx.closePath();
    ctx.fill();
  }, [text, sub]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[2.6, 1.6, 0.08]} />
        <meshStandardMaterial attach="material-0" color="#333" />
        <meshStandardMaterial attach="material-1" color="#333" />
        <meshStandardMaterial attach="material-2" color="#333" />
        <meshStandardMaterial attach="material-3" color="#333" />
        <meshStandardMaterial attach="material-4" map={tex} roughness={0.6} emissive={"#553300"} emissiveIntensity={0.15} />
        <meshStandardMaterial attach="material-5" color="#333" />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, -1.25, -0.05]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 12]} />
          <meshStandardMaterial color="#444" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {cross > 0
        ? [1, -1].map((s) => (
            <mesh key={s} position={[0, 0, 0.12]} rotation={[0, 0, s * 0.62]} scale={[cross, 1, 1]} castShadow>
              <boxGeometry args={[3, 0.22, 0.1]} />
              <meshStandardMaterial color="#E53935" emissive="#7a0d0d" emissiveIntensity={0.6} roughness={0.35} />
            </mesh>
          ))
        : null}
    </group>
  );
};

/* ------------------------------------------------------------------ escudo (lei / proteção) */
export const Shield3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; label?: string }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, label = "CDC" }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1);
    s.bezierCurveTo(0.35, 0.85, 0.7, 0.85, 0.85, 0.85);
    s.lineTo(0.85, 0.1);
    s.bezierCurveTo(0.85, -0.55, 0.35, -0.9, 0, -1.1);
    s.bezierCurveTo(-0.35, -0.9, -0.85, -0.55, -0.85, 0.1);
    s.lineTo(-0.85, 0.85);
    s.bezierCurveTo(-0.7, 0.85, -0.35, 0.85, 0, 1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 32 });
    g.center();
    return g;
  }, []);
  const tex = useTextTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0B1426";
    fitText(ctx, label, w - 80, 220);
    ctx.fillText(label, (w - ctx.measureText(label).width) / 2, h / 2 + 75);
  }, [label]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <GoldMat emissive={0.12} />
      </mesh>
      <mesh position={[0, 0.05, 0.16]}>
        <planeGeometry args={[1.2, 1.2]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ prédio (Banco Central) */
export const Bank3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; label?: string; rise?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, label = "BANCO CENTRAL", rise = 1 }) => {
  const tex = useTextTexture(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = "#E9E4D8";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#0B1426";
    fitText(ctx, label, w - 80, 96);
    ctx.fillText(label, (w - ctx.measureText(label).width) / 2, h / 2 + 34);
  }, [label]);
  const stone = <meshStandardMaterial color={"#E9E4D8"} roughness={0.55} metalness={0.05} />;
  const y0 = (1 - rise) * -3;
  return (
    <group position={[position[0], position[1] + y0, position[2]]} rotation={rotation} scale={scale}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, -1.1 + i * 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8 - i * 0.2, 0.1, 1.5 - i * 0.15]} />
          {stone}
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-1.05 + i * 0.42, -0.25, 0.25]} castShadow>
          <cylinderGeometry args={[0.1, 0.11, 1.45, 24]} />
          {stone}
        </mesh>
      ))}
      <mesh position={[0, -0.3, -0.2]} castShadow>
        <boxGeometry args={[2.3, 1.5, 0.6]} />
        <meshStandardMaterial color={"#CFC8B8"} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.6, 0.05]} castShadow>
        <boxGeometry args={[2.6, 0.32, 1.1]} />
        {stone}
      </mesh>
      <mesh position={[0, 0.6, 0.61]}>
        <planeGeometry args={[2.4, 0.3]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.98, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[1.45, 1, 0.42]} castShadow>
        <cylinderGeometry args={[1, 1, 1.05, 3, 1, false, Math.PI, Math.PI]} />
        {stone}
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ selo de "ok" */
export const CheckBadge: React.FC<{ position?: Vec3; scale?: number; color?: string }> = ({ position = [0, 0, 0], scale = 1, color = "#2FBF71" }) => (
  <group position={position} scale={scale}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.45, 0.45, 0.12, 48]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} emissive={color} emissiveIntensity={0.25} />
    </mesh>
    <mesh position={[-0.1, -0.05, 0.08]} rotation={[0, 0, -0.8]}>
      <boxGeometry args={[0.22, 0.07, 0.05]} />
      <meshStandardMaterial color="#fff" />
    </mesh>
    <mesh position={[0.08, 0.03, 0.08]} rotation={[0, 0, 0.9]}>
      <boxGeometry args={[0.42, 0.07, 0.05]} />
      <meshStandardMaterial color="#fff" />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------ cartão de documento (para "guarde tudo") */
export const DocCard: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; label: string; color?: string }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, label, color = "#C5A572" }) => {
  const tex = useTextTexture(768, 384, (ctx, w, h) => {
    ctx.fillStyle = "#FBF8F1";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 26, h);
    ctx.fillStyle = "#0B1426";
    fitText(ctx, label, w - 120, 86);
    ctx.fillText(label, 70, h / 2 + 30);
    ctx.fillStyle = "#CFC6B4";
    ctx.fillRect(70, h / 2 + 70, w * 0.5, 14);
  }, [label, color]);
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <boxGeometry args={[2, 1, 0.03]} />
      <meshStandardMaterial attach="material-0" color="#ddd" />
      <meshStandardMaterial attach="material-1" color="#ddd" />
      <meshStandardMaterial attach="material-2" color="#ddd" />
      <meshStandardMaterial attach="material-3" color="#ddd" />
      <meshStandardMaterial attach="material-4" map={tex} roughness={0.8} />
      <meshStandardMaterial attach="material-5" color="#ddd" />
    </mesh>
  );
};

/* ------------------------------------------------------------------ balança */
export const Scales3D: React.FC<{ position?: Vec3; scale?: number; tilt?: number }> = ({ position = [0, 0, 0], scale = 1, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const a = tilt + Math.sin(frame / 22) * 0.06;
  const pan = (x: number) => (
    <group position={[x, -Math.sin(a) * x - 0.55, 0]}>
      {[-0.22, 0.22].map((dx) => (
        <mesh key={dx} position={[dx * 0.6, 0.28, 0]} rotation={[0, 0, dx > 0 ? 0.35 : -0.35]}>
          <cylinderGeometry args={[0.008, 0.008, 0.62, 6]} />
          <GoldMat />
        </mesh>
      ))}
      <mesh castShadow>
        <cylinderGeometry args={[0.36, 0.22, 0.08, 40]} />
        <GoldMat />
      </mesh>
    </group>
  );
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, -1.1, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.55, 0.14, 40]} />
        <GoldMat />
      </mesh>
      <mesh position={[0, -0.25, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 1.7, 20]} />
        <GoldMat />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <sphereGeometry args={[0.1, 24, 16]} />
        <GoldMat />
      </mesh>
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, -a]} castShadow>
        <boxGeometry args={[1.9, 0.05, 0.06]} />
        <GoldMat />
      </mesh>
      <group position={[0, 0.55, 0]}>
        {pan(-0.9)}
        {pan(0.9)}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ balão de comentário */
export const Bubble3D: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number; text?: string }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, text = "?" }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const w = 1.1, h = 0.75, r = 0.3;
    s.moveTo(-w + r, -h);
    s.lineTo(-0.2, -h);
    s.lineTo(-0.55, -h - 0.4);
    s.lineTo(-0.45, -h);
    s.lineTo(w - r, -h);
    s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r);
    s.lineTo(-w, -h + r);
    s.quadraticCurveTo(-w, -h, -w + r, -h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 24 });
    g.center();
    return g;
  }, []);
  const tex = useTextTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0B1426";
    fitText(ctx, text, w - 60, 300);
    ctx.fillText(text, (w - ctx.measureText(text).width) / 2, h / 2 + 105);
  }, [text]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <GoldMat emissive={0.12} />
      </mesh>
      <mesh position={[0, 0.12, 0.19]}>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Valor 0→1 com mola a partir de `at` (atalho para entradas 3D). */
export const useEnter = (at: number, cfg = { damping: 14, stiffness: 120, mass: 0.9 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: cfg });
};
