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
import { Font, FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import droidBold from "three/examples/fonts/droid/droid_sans_bold.typeface.json";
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

const CameraRig: React.FC<{ keys: Key<CamKey>[]; shake?: Key<number>[]; orbit?: number }> = ({ keys, shake = [{ at: 0, v: 0 }], orbit = 0.08 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const v = springKeysObj(frame, fps, keys, { damping: 20, stiffness: 40, mass: 1.2 });
  const sh = springKeys(frame, fps, shake, { damping: 12, stiffness: 120, mass: 0.5 });
  const t = frame / fps;
  // câmera nunca parada: órbita lenta em volta do alvo + deriva + tremor opcional
  const ang = Math.sin(t * 0.45) * orbit;
  const ox = v.x - v.tx;
  const oz = v.z - v.tz;
  const px = v.tx + ox * Math.cos(ang) + oz * Math.sin(ang);
  const pz = v.tz - ox * Math.sin(ang) + oz * Math.cos(ang);
  const dx = Math.sin(t * 0.7) * 0.05 + (random(`sx${frame}`) - 0.5) * sh * 0.14;
  const dy = Math.cos(t * 0.53) * 0.04 + (random(`sy${frame}`) - 0.5) * sh * 0.14;
  useLayoutEffect(() => {
    camera.position.set(px + dx, v.y + dy, pz);
    camera.lookAt(v.tx, v.ty, v.tz);
    camera.updateProjectionMatrix();
  });
  return null;
};

/* ------------------------------------------------------------------ mundo 3D (chão espelhado, névoa, fundo, poeira) */
const World: React.FC<{ bg: string; accent: string; floorY: number }> = ({ bg, accent, floorY }) => {
  const frame = useCurrentFrame();
  const { size } = useThree();
  const mirror = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: Math.round(size.width / 2), textureHeight: Math.round(size.height / 2), color: new THREE.Color("#7a879e") });
    r.rotation.x = -Math.PI / 2;
    r.position.y = floorY - 0.002;
    return r;
  }, [size.width, size.height, floorY]);
  const t = frame / 30;
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 9, 30]} />
      <primitive object={mirror} />
      {/* verniz escuro sobre o espelho: reflexo suave, recebe sombra */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={"#03060d"} transparent opacity={0.86} roughness={0.55} metalness={0.5} />
      </mesh>
      <gridHelper args={[60, 60, accent, accent]} position={[0, floorY + 0.003, 0]}>
        <meshBasicMaterial attach="material" color={accent} transparent opacity={0.08} />
      </gridHelper>
      {/* barras de luz no fundo (profundidade e bokeh) */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = (i - 6.5) * 2.2 + (random(`bx${i}`) - 0.5);
        const h = 4 + random(`bh${i}`) * 6;
        const z = -10 - random(`bz${i}`) * 8;
        const pulse = 0.5 + 0.5 * Math.sin(t * (0.6 + random(`bp${i}`)) + i);
        return (
          <mesh key={i} position={[x, floorY + h / 2, z]}>
            <boxGeometry args={[0.08 + random(`bw${i}`) * 0.12, h, 0.08]} />
            <meshBasicMaterial color={i % 3 === 0 ? accent : "#3D5A99"} transparent opacity={0.25 + pulse * 0.45} toneMapped={false} fog />
          </mesh>
        );
      })}
      {/* poeira em suspensão */}
      {Array.from({ length: 90 }).map((_, i) => {
        const x = (random(`dx${i}`) - 0.5) * 14;
        const z = (random(`dz${i}`) - 0.5) * 14 - 2;
        const y = floorY + ((random(`dy${i}`) * 7 + t * (0.05 + random(`ds${i}`) * 0.12)) % 7);
        return (
          <mesh key={i} position={[x + Math.sin(t * 0.5 + i) * 0.1, y, z]}>
            <sphereGeometry args={[0.012 + random(`dr${i}`) * 0.02, 6, 4]} />
            <meshBasicMaterial color={accent} transparent opacity={0.55} toneMapped={false} />
          </mesh>
        );
      })}
      {/* feixe de luz de cima */}
      <mesh position={[0, floorY + 4.5, -1]}>
        <coneGeometry args={[3.2, 9, 48, 1, true]} />
        <meshBasicMaterial color={accent} transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
};

export const Stage3D: React.FC<{
  cam: Key<CamKey>[];
  shake?: Key<number>[];
  accent?: string;
  /** luz de alerta (0–1): avermelha a luz de recorte e o mundo */
  alarm?: number;
  /** mundo 3D completo (chão espelhado, névoa, fundo); false = canvas transparente sobre um fundo 2D */
  world?: boolean;
  floorY?: number;
  orbit?: number;
  floor?: boolean;
  children: React.ReactNode;
}> = ({ cam, shake, accent = COLORS.gold, alarm = 0, world = true, floorY = -1.25, orbit = 0.08, floor = true, children }) => {
  const { width, height } = useVideoConfig();
  const rim = new THREE.Color(accent).lerp(new THREE.Color(COLORS.red), alarm);
  const bg = "#" + new THREE.Color("#070D1A").lerp(new THREE.Color("#1A0508"), alarm * 0.8).getHexString();
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ alpha: !world, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }} camera={{ fov: 40, near: 0.1, far: 100, position: [0, 0.5, 8] }} style={{ position: "absolute", inset: 0 }}>
      <Environment />
      <CameraRig keys={cam} shake={shake} orbit={orbit} />
      {world ? <World bg={bg} accent={"#" + rim.getHexString()} floorY={floorY} /> : null}
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 5]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[-3.5, 1.5, 2.5]} intensity={40} distance={18} color={rim} />
      <pointLight position={[3.5, -0.5, 3]} intensity={18} distance={14} color={"#7FA6FF"} />
      <spotLight position={[0, 6, 1]} angle={0.5} penumbra={0.8} intensity={60} distance={20} color={rim} />
      {!world && floor ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY, 0]} receiveShadow>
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

/* ================================================================== texto 3D, painéis e seta */

// Droid Sans Bold (Apache 2.0, vem com o Three.js) tem os acentos do português.
const FONT: Font = new FontLoader().parse(droidBold as unknown as ConstructorParameters<typeof Font>[0]);
export type Mat3D = "gold" | "white" | "red" | "green";
const useMat = (mat: Mat3D) =>
  useMemo(() => {
    if (mat === "gold") return new THREE.MeshStandardMaterial({ color: "#E2B65A", metalness: 1, roughness: 0.25, emissive: "#5A3B05", emissiveIntensity: 0.15 });
    if (mat === "red") return new THREE.MeshStandardMaterial({ color: "#E53935", metalness: 0.3, roughness: 0.3, emissive: "#7a0d0d", emissiveIntensity: 0.5 });
    if (mat === "green") return new THREE.MeshStandardMaterial({ color: "#2FBF71", metalness: 0.3, roughness: 0.3, emissive: "#0d5a30", emissiveIntensity: 0.45 });
    return new THREE.MeshStandardMaterial({ color: "#F4F6FB", metalness: 0.15, roughness: 0.3, emissive: "#3a4a6a", emissiveIntensity: 0.2 });
  }, [mat]);

/**
 * Texto 3D extrudado com bisel, letra por letra. `at`: entrada (frames da cena); `exitAt`: saída.
 * `maxWidth` encolhe o texto para caber (a tela mostra ~3,3 unidades de largura a z = 8).
 */
export const Text3D: React.FC<{
  text: string;
  size?: number;
  depth?: number;
  position?: Vec3;
  rotation?: Vec3;
  mat?: Mat3D;
  at?: number;
  exitAt?: number;
  maxWidth?: number;
  stagger?: number;
}> = ({ text, size = 0.4, depth = 0.12, position = [0, 0, 0], rotation = [0, 0, 0], mat = "white", at = 0, exitAt, maxWidth = 2.6, stagger = 1.5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const material = useMat(mat);
  const layout = useMemo(() => {
    const sc = size / FONT.data.resolution;
    let x = 0;
    const items: { geo: THREE.ExtrudeGeometry; x: number }[] = [];
    for (const ch of text) {
      const g = (FONT.data.glyphs as Record<string, { ha: number }>)[ch] ?? (FONT.data.glyphs as Record<string, { ha: number }>)["?"];
      if (ch !== " ") {
        const geo = new THREE.ExtrudeGeometry(FONT.generateShapes(ch, size), { depth, bevelEnabled: true, bevelThickness: depth * 0.3, bevelSize: size * 0.025, bevelSegments: 3, curveSegments: 8 });
        items.push({ geo, x });
      }
      x += g.ha * sc;
    }
    return { items, total: x };
  }, [text, size, depth]);
  if (frame < at - 1) return null;
  const fit = Math.min(1, maxWidth / layout.total);
  const ex = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  if (ex >= 1) return null;
  return (
    <group position={[position[0], position[1] + ex * 1.2, position[2]]} rotation={rotation} scale={fit * (1 - ex * 0.6)}>
      <group position={[-layout.total / 2, -size * 0.36, -depth / 2]}>
        {layout.items.map((it, i) => {
          const p = spring({ frame: frame - at - i * stagger, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
          return (
            <mesh key={i} geometry={it.geo} material={material} position={[it.x, (1 - p) * -0.7, (1 - p) * 0.8]} rotation={[(1 - p) * -1.4, 0, 0]} scale={Math.max(0.001, p)} castShadow />
          );
        })}
      </group>
    </group>
  );
};

/** Painel 3D de vidro (cartão da lei, dica, pergunta), com espessura, borda luminosa e entrada girando. */
export const Panel3D: React.FC<{
  at: number;
  exitAt?: number;
  kicker: string;
  title: string;
  body?: string;
  source?: string;
  tone?: "gold" | "green" | "red";
  position?: Vec3;
  rotation?: Vec3;
  width?: number;
}> = ({ at, exitAt, kicker, title, body = "", source = "", tone = "gold", position = [0, 1.6, 0], rotation = [0, 0, 0], width = 2.8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = tone === "green" ? "#2FBF71" : tone === "red" ? "#E53935" : "#E2B65A";
  const H = body ? (source ? 1.25 : 1.05) : 0.7;
  const tex = useTextTexture(1200, Math.round((1200 * H) / width), (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(28,46,82,0.96)");
    g.addColorStop(1, "rgba(8,14,28,0.96)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = c;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = c;
    ctx.font = `800 40px ${BODY}`;
    ctx.fillText(kicker.toUpperCase(), 60, 86);
    ctx.fillStyle = "#fff";
    fitText(ctx, title, w - 120, 92);
    ctx.fillText(title, 60, 190);
    if (body) {
      ctx.fillStyle = "#DDE3EE";
      ctx.font = `700 50px ${BODY}`;
      let line = "";
      let y = 270;
      for (const wd of body.split(" ")) {
        if (ctx.measureText(line + wd).width > w - 120) {
          ctx.fillText(line, 60, y);
          line = "";
          y += 62;
        }
        line += wd + " ";
      }
      ctx.fillText(line, 60, y);
    }
    if (source) {
      ctx.fillStyle = c;
      ctx.font = `700 34px ${BODY}`;
      ctx.fillText(source, 60, h - 40);
    }
  }, [kicker, title, body, source, c, width, H]);
  const mats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 });
    return [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.1 }), edge];
  }, [tex, c]);
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 120, mass: 0.9 } });
  const ex = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  if (frame < at - 1 || ex >= 1) return null;
  const t = frame / fps;
  return (
    <mesh
      position={[position[0] + ex * 4, position[1] + Math.sin(t * 1.3) * 0.03, position[2]]}
      rotation={[rotation[0] + Math.sin(t * 0.9) * 0.03, rotation[1] + (1 - p) * -1.3 + ex * 0.8, rotation[2]]}
      scale={Math.max(0.001, p)}
      material={mats}
      castShadow
    >
      <boxGeometry args={[width, H, 0.07]} />
    </mesh>
  );
};

/** Seta 3D apontando para baixo (para "comenta aí"), quicando. */
export const Arrow3D: React.FC<{ position?: Vec3; scale?: number; mat?: Mat3D }> = ({ position = [0, 0, 0], scale = 1, mat = "gold" }) => {
  const frame = useCurrentFrame();
  const material = useMat(mat);
  const bob = Math.abs(Math.sin(frame / 7)) * 0.15;
  return (
    <group position={[position[0], position[1] - bob, position[2]]} scale={scale} rotation={[0, frame / 25, 0]}>
      <mesh material={material} position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.5, 24]} />
      </mesh>
      <mesh material={material} position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.24, 0.32, 32]} />
      </mesh>
    </group>
  );
};
