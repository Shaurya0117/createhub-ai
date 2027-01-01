"use client";

import { ArrowRight, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import {
  NIGHTMAST_ASSETS,
  TOWER_STATIONS,
  type TowerStationId,
  type TowerStationSpec,
} from "@/lib/studio/towerData";
import {
  createBrandBandTexture,
  createContactRingTexture,
  createCurvedRoundedPanelGeometry,
  createPanelTexture,
  createRibbedTextures,
  type StudioFontSet,
  updatePanelTexture,
} from "@/lib/studio/towerTextures";

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function shortestAngleTarget(current: number, desired: number): number {
  const twoPi = Math.PI * 2;
  let diff = ((desired - current) % twoPi + twoPi) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  return current + diff;
}

function readLoadedFonts(): StudioFontSet {
  const styles = getComputedStyle(document.documentElement);
  const firstFamily = (val: string, fallback: string) => {
    const primary = val
      .split(",")[0]
      ?.replace(/['"]/g, "")
      .trim();
    return primary || fallback;
  };
  return {
    anton: firstFamily(styles.getPropertyValue("--font-anton"), "Anton"),
    oswald: firstFamily(styles.getPropertyValue("--font-oswald"), "Oswald"),
    kaushan: firstFamily(
      styles.getPropertyValue("--font-kaushan"),
      "Kaushan Script"
    ),
    spaceMono: firstFamily(
      styles.getPropertyValue("--font-space-mono"),
      "Space Mono"
    ),
  };
}

function createRadialGlowTexture(
  innerHex: string,
  outerHex: string
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.35, outerHex);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrossSparkleTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const mid = size / 2;
  const grad = ctx.createRadialGradient(mid, mid, 1, mid, mid, mid * 0.45);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(233,230,255,0.45)");
  grad.addColorStop(1, "rgba(233,230,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(mid, 14);
  ctx.lineTo(mid, size - 14);
  ctx.moveTo(14, mid);
  ctx.lineTo(size - 14, mid);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface AmbientAudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  osc: OscillatorNode;
  noiseSrc: AudioBufferSourceNode;
}

export function StudioTowerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [sparkleOn, setSparkleOn] = useState(false);
  const [hintsHidden, setHintsHidden] = useState(false);
  const [hoveredStation, setHoveredStation] = useState<TowerStationId | null>(
    null
  );
  const [activeStation, setActiveStation] = useState<TowerStationId | null>(
    null
  );
  const [cardVisible, setCardVisible] = useState(false);
  const [localTimeText, setLocalTimeText] = useState("6:34 PM");
  const [clockIso, setClockIso] = useState("18:34");
  const [mediaNotice, setMediaNotice] = useState(false);
  const [failedAssets, setFailedAssets] = useState<{
    moon?: boolean;
    pixelMoon?: boolean;
  }>({});

  const sparkleRef = useRef(false);
  const activeStationRef = useRef<TowerStationId | null>(null);
  const kbHoverRef = useRef<TowerStationId | null>(null);

  useEffect(() => {
    sparkleRef.current = sparkleOn;
  }, [sparkleOn]);

  useEffect(() => {
    activeStationRef.current = activeStation;
  }, [activeStation]);

  const snapControllerRef = useRef<{
    spinToStation: (id: TowerStationId, openModal: boolean) => void;
    closeModalView: () => void;
    nudgeSpin: (rad: number) => void;
  } | null>(null);

  const audioRef = useRef<AmbientAudioNodes | null>(null);

  // Live clock updated every minute inside <time>
  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setLocalTimeText(
        now.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      );
      setClockIso(now.toTimeString().slice(0, 5));
    };
    syncClock();
    const timer = window.setInterval(syncClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Interaction hint auto-hide (600ms transition) + 6s idle reveal
  const idleTimerRef = useRef<number | null>(null);
  const registerInteraction = useCallback(() => {
    setHintsHidden(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      if (!activeStationRef.current) {
        setHintsHidden(false);
      }
    }, 6000);
  }, []);

  // WebAudio gentle night studio ambient hum (55Hz + filtered warm noise)
  const toggleSound = useCallback(() => {
    if (!soundOn) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!audioRef.current) {
          const ctx = new AudioCtx();
          const masterGain = ctx.createGain();
          masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
          masterGain.connect(ctx.destination);

          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = 55;
          const oscGain = ctx.createGain();
          oscGain.gain.value = 0.65;
          osc.connect(oscGain).connect(masterGain);
          osc.start();

          const bufferSize = ctx.sampleRate * 2;
          const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = noiseBuf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            data[i] = (last + 0.04 * white) / 1.04;
            last = data[i];
          }
          const noiseSrc = ctx.createBufferSource();
          noiseSrc.buffer = noiseBuf;
          noiseSrc.loop = true;

          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 260;

          const noiseGain = ctx.createGain();
          noiseGain.gain.value = 0.45;
          noiseSrc.connect(filter).connect(noiseGain).connect(masterGain);
          noiseSrc.start();

          audioRef.current = { ctx, masterGain, osc, noiseSrc };
        }
        const nodes = audioRef.current;
        if (nodes.ctx.state === "suspended") {
          void nodes.ctx.resume();
        }
        nodes.masterGain.gain.cancelScheduledValues(nodes.ctx.currentTime);
        nodes.masterGain.gain.linearRampToValueAtTime(
          0.04,
          nodes.ctx.currentTime + 0.35
        );
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else if (audioRef.current) {
      const nodes = audioRef.current;
      nodes.masterGain.gain.cancelScheduledValues(nodes.ctx.currentTime);
      nodes.masterGain.gain.linearRampToValueAtTime(
        0.0001,
        nodes.ctx.currentTime + 0.25
      );
      setSoundOn(false);
    }
  }, [soundOn]);

  // Escape closes detail card or menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeStationRef.current) {
          snapControllerRef.current?.closeModalView();
        } else {
          setMenuOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Main Three.js scene lifecycle
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const hostEl = canvasHostRef.current;
    if (!sectionEl || !hostEl) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isNarrowViewport = () => window.innerWidth < 640;

    let width = hostEl.clientWidth || window.innerWidth;
    let height = hostEl.clientHeight || window.innerHeight;
    let disposed = false;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      width / height < 1 ? 34 : 32,
      width / height,
      0.5,
      160
    );
    const introStartPos = new THREE.Vector3(0, 2.0, 38);
    const getRestZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      return aspect < 1 ? Math.max(32, 26 / Math.max(aspect, 0.35)) : 31.8;
    };
    let restCamZ = getRestZ(width, height);
    if (reducedMotion) {
      camera.position.set(0, 4.3, restCamZ);
    } else {
      camera.position.copy(introStartPos);
    }
    const camTarget = new THREE.Vector3(0, 4.15, 0);
    camera.lookAt(camTarget);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    hostEl.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.55,
      0.6,
      0.82
    );
    bloomPass.enabled = !(isNarrowViewport() && window.devicePixelRatio > 2);
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    // ---------------------------------------------------------
    // 1. SKY BACKDROP SHADER (matches exact palette behind bloom)
    // ---------------------------------------------------------
    const skyBackdropGeo = new THREE.PlaneGeometry(2, 2);
    const skyBackdropMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec2 uPointer;

        vec3 toLinear(vec3 c) {
          return pow(c, vec3(2.2));
        }

        void main() {
          float yTop = 1.0 - vUv.y;
          vec3 topC = toLinear(vec3(0.110, 0.122, 0.271));    // #1C1F45
          vec3 midC = toLinear(vec3(0.173, 0.165, 0.369));    // #2C2A5E
          vec3 lowC = toLinear(vec3(0.353, 0.184, 0.471));    // #5A2F78
          vec3 botC = toLinear(vec3(0.541, 0.204, 0.471));    // #8A3478

          vec3 col = mix(topC, midC, smoothstep(0.0, 0.45, yTop));
          col = mix(col, lowC, smoothstep(0.45, 0.75, yTop));
          col = mix(col, botC, smoothstep(0.75, 1.0, yTop));

          // Moon radial haze at ~9% 20% + top-right violet wash
          vec2 moonCenter = vec2(0.09 - uPointer.x * 0.015, 0.80 - uPointer.y * 0.01);
          float dMoon = distance(vUv * vec2(1.35, 1.0), moonCenter * vec2(1.35, 1.0));
          col += toLinear(vec3(0.549, 0.561, 0.816)) * 0.26 * exp(-dMoon * dMoon * 9.0);

          float dRight = distance(vUv, vec2(0.92, 0.90));
          col += toLinear(vec3(0.47, 0.43, 0.78)) * 0.13 * exp(-dRight * dRight * 5.0);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyQuad = new THREE.Mesh(skyBackdropGeo, skyBackdropMat);
    skyQuad.frustumCulled = false;
    skyQuad.renderOrder = -200;
    scene.add(skyQuad);

    // ---------------------------------------------------------
    // 2. LIGHTS
    // ---------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0x7a7cff, 0xff4fa8, 0.95);
    scene.add(hemiLight);

    const keyDirLight = new THREE.DirectionalLight(0xdcd6ff, 1.45);
    keyDirLight.position.set(-6, 10, 8);
    scene.add(keyDirLight);

    const rimPointLight = new THREE.PointLight(0xff5ac8, 45, 36, 1.5);
    rimPointLight.position.set(7, 3, -7);
    scene.add(rimPointLight);

    const ambientLight = new THREE.AmbientLight(0x887ad8, 0.35);
    scene.add(ambientLight);

    // ---------------------------------------------------------
    // 3. STARS + CROSS SPARKLES + SHOOTING STARS + MOON + CLOUDS
    // ---------------------------------------------------------
    const starCount = isNarrowViewport() ? 250 : 450;
    const starPos = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starSpeeds = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      const theta = (Math.random() - 0.5) * Math.PI * 1.15;
      const r = 74 + Math.random() * 12;
      starPos[i * 3] = r * Math.cos(phi) * Math.sin(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) + 8;
      starPos[i * 3 + 2] = -r * Math.cos(phi) * Math.cos(theta);

      starSizes[i] = 1.1 + Math.random() * 2.1;
      starSpeeds[i] = 0.6 + Math.random() * 1.6;
      starPhases[i] = Math.random() * Math.PI * 2;

      const isLavender = Math.random() < 0.15;
      const c = new THREE.Color(isLavender ? 0xd2cbff : 0xffffff);
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute("aSpeed", new THREE.BufferAttribute(starSpeeds, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(starPhases, 1));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSparkleBoost: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aSpeed;
        attribute float aPhase;
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uSparkleBoost;
        varying float vAlpha;
        varying vec3 vColor;

        void main() {
          vColor = aColor;
          vAlpha = 0.55 + 0.45 * sin(uTime * aSpeed + aPhase);
          vAlpha = clamp(vAlpha + uSparkleBoost * 0.25, 0.2, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (1.0 + uSparkleBoost * 0.25);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.12, r);
          gl_FragColor = vec4(vColor, vAlpha * soft);
        }
      `,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // Bright right-sky 4-point sparkles matching ref.webp
    const crossSparkleTex = createCrossSparkleTexture();
    const sparkleDefs = [
      { x: 13.4, y: 8.6, z: -18, s: 0.78 },
      { x: 14.8, y: 7.0, z: -18, s: 0.6 },
      { x: -12.6, y: 10.6, z: -18, s: 0.54 },
    ];
    const sparkleSprites: THREE.Sprite[] = sparkleDefs.map((cfg) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: crossSparkleTex,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        })
      );
      sp.position.set(cfg.x, cfg.y, cfg.z);
      sp.scale.setScalar(cfg.s);
      scene.add(sp);
      return sp;
    });

    // Shooting star streaks for Wand "Sparkle mode"
    interface MeteorItem {
      line: THREE.Line;
      mat: THREE.LineBasicMaterial;
      vel: THREE.Vector3;
      life: number;
      maxLife: number;
    }
    const meteors: MeteorItem[] = [];
    let meteorSpawnAccum = 0;

    // Texture loader with CORS anonymous for uidiscovery assets
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");
    const loadedTextures: THREE.Texture[] = [];

    const markFailed = (key: "moon" | "pixelMoon") => {
      setMediaNotice(true);
      setFailedAssets((prev) => ({ ...prev, [key]: true }));
    };

    // Sky-stars overlay plane
    const skyStarsPlaneMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const skyStarsMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 120),
      skyStarsPlaneMat
    );
    skyStarsMesh.position.set(0, 4, -55);
    scene.add(skyStarsMesh);
    texLoader.load(
      NIGHTMAST_ASSETS.skyStars,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        skyStarsPlaneMat.map = tex;
        skyStarsPlaneMat.needsUpdate = true;
        loadedTextures.push(tex);
      },
      undefined,
      () => {
        skyStarsMesh.visible = false;
      }
    );

    // Moon disc + additive halo sprite at upper left
    const moonBasePos = new THREE.Vector3(-14.6, 12.9, -15);
    const moonHaloTex = createRadialGlowTexture(
      "rgba(230, 232, 255, 0.9)",
      "rgba(140, 143, 208, 0.22)"
    );
    const moonHaloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: moonHaloTex,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    moonHaloSprite.position.copy(moonBasePos);
    moonHaloSprite.scale.set(14.5, 14.5, 1);
    scene.add(moonHaloSprite);

    const moonMat = new THREE.SpriteMaterial({
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
    });
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.position.copy(moonBasePos);
    moonSprite.scale.set(2.45, 2.45, 1);
    scene.add(moonSprite);

    texLoader.load(
      NIGHTMAST_ASSETS.moon,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        moonMat.map = tex;
        moonMat.needsUpdate = true;
        loadedTextures.push(tex);
      },
      undefined,
      () => {
        markFailed("moon");
      }
    );

    // Cloud wisp sprites (drifting left -> right)
    interface CloudDef {
      baseX: number;
      baseY: number;
      z: number;
      w: number;
      h: number;
      opacity: number;
      speed: number;
    }
    const cloudConfigs: CloudDef[] = isNarrowViewport()
      ? [
          { baseX: -8.6, baseY: 4.1, z: -10, w: 14.5, h: 5.5, opacity: 0.5, speed: 0.14 },
          { baseX: 8.4, baseY: -1.6, z: -9.5, w: 11.2, h: 4.2, opacity: 0.45, speed: 0.18 },
        ]
      : [
          { baseX: -10.5, baseY: 4.2, z: -10, w: 16.5, h: 6.2, opacity: 0.5, speed: 0.14 },
          { baseX: 11.4, baseY: -1.6, z: -9.5, w: 11.8, h: 4.5, opacity: 0.45, speed: 0.19 },
          { baseX: 4.4, baseY: 7.4, z: -12, w: 12.5, h: 4.8, opacity: 0.18, speed: 0.1 },
          { baseX: -14.0, baseY: -2.2, z: -11, w: 10.6, h: 3.9, opacity: 0.2, speed: 0.12 },
        ];

    const cloudSprites = cloudConfigs.map((cfg) => {
      const mat = new THREE.SpriteMaterial({
        transparent: true,
        opacity: cfg.opacity,
        color: 0x8c8fd0,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(cfg.baseX, cfg.baseY, cfg.z);
      sp.scale.set(cfg.w, cfg.h, 1);
      scene.add(sp);
      return { sp, mat, cfg, currentX: cfg.baseX };
    });

    texLoader.load(
      NIGHTMAST_ASSETS.cloudWisp,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        cloudSprites.forEach((c) => {
          c.mat.map = tex;
          c.mat.needsUpdate = true;
        });
        loadedTextures.push(tex);
      },
      undefined,
      () => {
        setMediaNotice(true);
      }
    );

    // ---------------------------------------------------------
    // 4. RADIO TOWER CONSTRUCTION
    // ---------------------------------------------------------
    const towerRoot = new THREE.Group();
    scene.add(towerRoot);

    const fonts = readLoadedFonts();

    // Shaft (non-spinning base pedestal)
    const shaftTex = createRibbedTextures(48, 0, "#3A2E7A", "#241C52", true);
    const shaftMat = new THREE.MeshStandardMaterial({
      map: shaftTex.map,
      bumpMap: shaftTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.48,
      metalness: 0.25,
    });
    const shaftMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.12, 11.2, 48, 1),
      shaftMat
    );
    shaftMesh.position.set(0, -8.55, 0);
    towerRoot.add(shaftMesh);

    // Head group (spins on wheel/drag/click)
    const headGroup = new THREE.Group();
    headGroup.rotation.y = 0.46; // Asymmetric framing like ref.webp (About Us right-front, Services left-front)
    towerRoot.add(headGroup);

    // Solid enclosed underside flared cone & cornice deck inset INSIDE r=4.55 orange ring
    const underPts = [
      new THREE.Vector2(1.08, -3.05),
      new THREE.Vector2(1.42, -2.72),
      new THREE.Vector2(2.72, -2.18),
      new THREE.Vector2(4.46, -1.44),
      new THREE.Vector2(4.46, -0.68),
      new THREE.Vector2(3.78, -0.68),
    ];
    const undersideMat = new THREE.MeshStandardMaterial({
      color: 0x35256a,
      emissive: 0x2a1444,
      emissiveIntensity: 0.35,
      roughness: 0.44,
      metalness: 0.28,
    });
    const undersideMesh = new THREE.Mesh(
      new THREE.LatheGeometry(underPts, 72),
      undersideMat
    );
    headGroup.add(undersideMesh);

    // CONTACT US ring + upper/lower bevel lips proudly wrapping outside r=4.46 core
    const contactTex = createContactRingTexture(fonts, "CONTACT US");
    const contactRingMat = new THREE.MeshStandardMaterial({
      map: contactTex,
      emissiveMap: contactTex,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.08,
    });
    const contactRingMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(4.56, 4.56, 0.76, 96, 1, true),
      contactRingMat
    );
    contactRingMesh.position.y = -1.06;
    contactRingMesh.userData.stationId = "contact";
    headGroup.add(contactRingMesh);

    const lipMat = new THREE.MeshStandardMaterial({
      color: 0xd93e18,
      emissive: 0x521008,
      emissiveIntensity: 0.3,
      roughness: 0.35,
      metalness: 0.2,
    });
    const lipGeo = new THREE.TorusGeometry(4.56, 0.068, 12, 96);
    const contactTopLip = new THREE.Mesh(lipGeo, lipMat);
    contactTopLip.rotation.x = Math.PI / 2;
    contactTopLip.position.y = -0.68;
    headGroup.add(contactTopLip);

    const contactBotLip = new THREE.Mesh(lipGeo, lipMat);
    contactBotLip.rotation.x = Math.PI / 2;
    contactBotLip.position.y = -1.44;
    headGroup.add(contactBotLip);

    // Ribbed dark purple drum
    const drumTex = createRibbedTextures(64, 5, "#3A2E7A", "#21194B", false);
    const drumMat = new THREE.MeshStandardMaterial({
      map: drumTex.map,
      bumpMap: drumTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.52,
      metalness: 0.22,
    });
    const drumMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(3.82, 3.82, 3.32, 96, 1),
      drumMat
    );
    drumMesh.position.y = 0.94;
    headGroup.add(drumMesh);

    // 120 Scattered tiny lit windows on ribbed drum (flicker stochastically)
    interface WindowLightSlot {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      baseColor: number;
      nextFlipAt: number;
      lit: boolean;
    }
    const windowSlots: WindowLightSlot[] = [];
    const windowGeo = new THREE.PlaneGeometry(0.065, 0.19);
    const winPalette = [0x9fd8ff, 0xffd86a, 0xff8ec7];

    for (let i = 0; i < 120; i++) {
      const colIdx = Math.floor(Math.random() * 64);
      const angle = ((colIdx + 0.5) / 64) * Math.PI * 2;
      const y = -0.5 + Math.random() * 2.85;
      const colorHex = winPalette[i % winPalette.length];
      const lit = Math.random() < 0.35;

      const wMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: lit ? 1.55 : 0.05,
        roughness: 0.3,
      });
      const wMesh = new THREE.Mesh(windowGeo, wMat);
      wMesh.position.set(
        Math.sin(angle) * 3.838,
        y,
        Math.cos(angle) * 3.838
      );
      wMesh.rotation.y = angle;
      headGroup.add(wMesh);

      windowSlots.push({
        mesh: wMesh,
        mat: wMat,
        baseColor: colorHex,
        nextFlipAt: 1 + Math.random() * 4,
        lit,
      });
    }

    // Glossy dome shoulder ring above drum + top chrome lip
    const shoulderPts = [
      new THREE.Vector2(3.82, 2.58),
      new THREE.Vector2(4.24, 2.74),
      new THREE.Vector2(4.22, 2.86),
      new THREE.Vector2(4.11, 2.96),
    ];
    const shoulderMat = new THREE.MeshStandardMaterial({
      color: 0x5c4ba8,
      emissive: 0x201542,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.72,
    });
    const shoulderMesh = new THREE.Mesh(
      new THREE.LatheGeometry(shoulderPts, 96),
      shoulderMat
    );
    headGroup.add(shoulderMesh);

    // Pale pink repeating Brand Band
    const brandBandTex = createBrandBandTexture(fonts, "CREATEHUB STUDIO");
    const brandBandMat = new THREE.MeshStandardMaterial({
      map: brandBandTex,
      emissiveMap: brandBandTex,
      emissive: new THREE.Color("#FFFFFF"),
      emissiveIntensity: 0.3,
      roughness: 0.45,
      metalness: 0.05,
    });
    const brandBandMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(4.13, 4.13, 0.56, 96, 1, true),
      brandBandMat
    );
    brandBandMesh.position.y = 3.22;
    headGroup.add(brandBandMesh);

    // Lilac saucer roof & chrome rim
    const roofPts = [
      new THREE.Vector2(3.92, 3.44),
      new THREE.Vector2(4.78, 3.55),
      new THREE.Vector2(5.04, 3.63),
      new THREE.Vector2(4.92, 3.74),
      new THREE.Vector2(3.15, 3.92),
      new THREE.Vector2(0.85, 4.06),
      new THREE.Vector2(0.01, 4.08),
    ];
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0xc77be0,
      emissive: 0x54226b,
      emissiveIntensity: 0.22,
      roughness: 0.32,
      metalness: 0.38,
    });
    const roofMesh = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 96), roofMat);
    headGroup.add(roofMesh);

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xb9b4e8,
      emissive: 0x26204a,
      emissiveIntensity: 0.16,
      roughness: 0.2,
      metalness: 0.84,
    });
    const roofRimTorus = new THREE.Mesh(
      new THREE.TorusGeometry(5.02, 0.072, 14, 96),
      chromeMat
    );
    roofRimTorus.rotation.x = Math.PI / 2;
    roofRimTorus.position.y = 3.64;
    headGroup.add(roofRimTorus);

    // 36 Glowing warm cream bulbs tucked cleanly under saucer rim
    const bulbGeo = new THREE.SphereGeometry(0.062, 12, 12);
    const bulbs: { mat: THREE.MeshStandardMaterial; index: number }[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const bMat = new THREE.MeshStandardMaterial({
        color: 0xfff4d6,
        emissive: 0xfff4d6,
        emissiveIntensity: 2.1,
        roughness: 0.15,
      });
      const bMesh = new THREE.Mesh(bulbGeo, bMat);
      bMesh.position.set(Math.sin(a) * 4.92, 3.48, Math.cos(a) * 4.92);
      headGroup.add(bMesh);
      bulbs.push({ mat: bMat, index: i });
    }

    // 5 Curved Billboard Panels wrapped around drum
    const panelGeom = createCurvedRoundedPanelGeometry(3.4, 2.04, 0.16, 0.24, 4.1);
    let loadedTelescopeImg: HTMLImageElement | null = null;

    interface PanelRuntime {
      id: Exclude<TowerStationId, "contact">;
      angle: number;
      anchor: THREE.Group;
      motionGroup: THREE.Group;
      mesh: THREE.Mesh;
      frontMat: THREE.MeshStandardMaterial;
      tex: THREE.CanvasTexture;
      outOffset: number;
      rotYOffset: number;
      rotZOffset: number;
      scaleOffset: number;
    }

    const panelRuntimes: PanelRuntime[] = [];
    const panelStations = TOWER_STATIONS.filter(
      (s): s is TowerStationSpec & { id: Exclude<TowerStationId, "contact">; panelAngle: number } =>
        s.id !== "contact" && s.panelAngle !== null
    );

    const edgeColors: Record<Exclude<TowerStationId, "contact">, number> = {
      about: 0xd9f58f,
      services: 0xbaf0e9,
      work: 0xffe07a,
      journal: 0xdcd0ff,
      sayhi: 0xffb8e2,
    };

    for (const st of panelStations) {
      const anchor = new THREE.Group();
      anchor.rotation.y = st.panelAngle;
      headGroup.add(anchor);

      const motionGroup = new THREE.Group();
      motionGroup.position.set(0, 0.98, 4.1);
      anchor.add(motionGroup);

      const tex = createPanelTexture(st.id, fonts, loadedTelescopeImg);
      const edgeMat = new THREE.MeshStandardMaterial({
        color: edgeColors[st.id],
        roughness: 0.35,
        metalness: 0.12,
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color("#FFFFFF"),
        emissiveIntensity: 0.42,
        roughness: 0.4,
        metalness: 0.04,
      });

      const mesh = new THREE.Mesh(panelGeom, [edgeMat, frontMat]);
      mesh.userData.stationId = st.id;
      motionGroup.add(mesh);

      panelRuntimes.push({
        id: st.id,
        angle: st.panelAngle,
        anchor,
        motionGroup,
        mesh,
        frontMat,
        tex,
        outOffset: 0,
        rotYOffset: 0,
        rotZOffset: 0,
        scaleOffset: 1,
      });
    }

    // Load real telescope illustration for Services mint panel + refresh when ready
    const telescopeImgEl = new Image();
    telescopeImgEl.crossOrigin = "anonymous";
    telescopeImgEl.onload = () => {
      if (disposed) return;
      loadedTelescopeImg = telescopeImgEl;
      const servicesPanel = panelRuntimes.find((p) => p.id === "services");
      if (servicesPanel) {
        updatePanelTexture(servicesPanel.tex, "services", fonts, telescopeImgEl);
      }
    };
    telescopeImgEl.onerror = () => {
      setMediaNotice(true);
    };
    telescopeImgEl.src = NIGHTMAST_ASSETS.telescopeArt;

    // Force explicit webfont loading & redraw all CanvasTextures cleanly
    const refreshCanvasFonts = () => {
      if (disposed) return;
      const resolvedFonts = readLoadedFonts();
      const updatedBand = createBrandBandTexture(resolvedFonts, "CREATEHUB STUDIO");
      brandBandMat.map?.dispose();
      brandBandMat.map = updatedBand;
      brandBandMat.emissiveMap = updatedBand;
      brandBandMat.needsUpdate = true;

      const updatedContact = createContactRingTexture(resolvedFonts, "CONTACT US");
      contactRingMat.map?.dispose();
      contactRingMat.map = updatedContact;
      contactRingMat.emissiveMap = updatedContact;
      contactRingMat.needsUpdate = true;

      panelRuntimes.forEach((p) => {
        updatePanelTexture(p.tex, p.id, resolvedFonts, loadedTelescopeImg);
      });
    };

    const fontSpecs = [
      `600 120px "${fonts.oswald}"`,
      `400 160px "${fonts.anton}"`,
      `400 220px "${fonts.kaushan}"`,
      `400 20px "${fonts.spaceMono}"`,
    ];
    void Promise.all([
      document.fonts.ready,
      ...fontSpecs.map((spec) =>
        document.fonts.load(spec).catch(() => [])
      ),
    ]).then(() => {
      refreshCanvasFonts();
    });

    // Chrome mast, collars, cables, dish, orbiting halo, beacon, radio waves & pixel moon
    const collarBase1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.0, 0.24, 48),
      chromeMat
    );
    collarBase1.position.y = 4.14;
    headGroup.add(collarBase1);

    const collarBase2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.62, 0.34, 48),
      chromeMat
    );
    collarBase2.position.y = 4.42;
    headGroup.add(collarBase2);

    const mastMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.28, 6.9, 24),
      chromeMat
    );
    mastMesh.position.y = 7.5;
    headGroup.add(mastMesh);

    // 5 Flange collar rings evenly along mast
    [5.05, 6.05, 7.05, 8.15, 9.2].forEach((cy, idx) => {
      const ringR = 0.26 - idx * 0.032;
      const cRing = new THREE.Mesh(
        new THREE.TorusGeometry(ringR, 0.025, 10, 32),
        chromeMat
      );
      cRing.rotation.x = Math.PI / 2;
      cRing.position.y = cy;
      headGroup.add(cRing);
    });

    // 4 Guy cables from saucer roof to mid-mast
    const cableMat = new THREE.LineBasicMaterial({
      color: 0xcfc9f5,
      transparent: true,
      opacity: isNarrowViewport() ? 0.45 : 0.72,
    });
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pts = [
        new THREE.Vector3(Math.sin(angle) * 2.4, 3.88, Math.cos(angle) * 2.4),
        new THREE.Vector3(Math.sin(angle) * 0.14, 7.2, Math.cos(angle) * 0.14),
      ];
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        cableMat
      );
      headGroup.add(line);
    }

    // Small satellite dish & pod on right side of mast
    const dishMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.16, 24, 1, true),
      chromeMat
    );
    dishMesh.position.set(0.54, 4.78, 0.25);
    dishMesh.rotation.set(0.65, 0, -0.78);
    headGroup.add(dishMesh);

    const podMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      chromeMat
    );
    podMesh.position.set(0.34, 4.46, 0.16);
    headGroup.add(podMesh);

    // Tilted halo ring + 3 orbiting colored lights
    const haloPivot = new THREE.Group();
    haloPivot.position.set(0, 7.0, 0);
    haloPivot.rotation.set(0.14, 0, -0.14);
    headGroup.add(haloPivot);

    const haloTorus = new THREE.Mesh(
      new THREE.TorusGeometry(1.32, 0.018, 12, 72),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe6e0ff,
        emissiveIntensity: 2.2,
      })
    );
    haloTorus.rotation.x = Math.PI / 2;
    haloPivot.add(haloTorus);

    const orbitColors = [0xff7ae0, 0x7af0ff, 0xffe36a];
    const orbitOffsets = [0, 2.1, 4.2];
    const orbitRiders = orbitColors.map((hex, i) => {
      const oMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 16, 16),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 4.0,
        })
      );
      const oLight = new THREE.PointLight(hex, 2.8, 5.5, 2);
      oMesh.add(oLight);
      haloPivot.add(oMesh);
      return { mesh: oMesh, offset: orbitOffsets[i] };
    });

    // Red blinking beacon + additive sprite flare
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xff2a3a,
      emissive: 0xff2a3a,
      emissiveIntensity: 3.4,
      roughness: 0.2,
    });
    const beaconMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 18, 18),
      beaconMat
    );
    beaconMesh.position.set(0, 10.95, 0);
    headGroup.add(beaconMesh);

    const beaconGlowTex = createRadialGlowTexture(
      "rgba(255, 65, 85, 0.95)",
      "rgba(255, 42, 58, 0.28)"
    );
    const beaconGlowMat = new THREE.SpriteMaterial({
      map: beaconGlowTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beaconGlowSprite = new THREE.Sprite(beaconGlowMat);
    beaconGlowSprite.position.set(0, 10.95, 0);
    beaconGlowSprite.scale.setScalar(1.6);
    headGroup.add(beaconGlowSprite);

    // 3 Concentric radio wave rings expanding from beacon
    const radioRings = [0, 1, 2].map((idx) => {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.0, 64), rMat);
      rMesh.position.set(0, 10.95, 0);
      rMesh.rotation.x = -Math.PI / 2 + 0.18;
      headGroup.add(rMesh);
      return { mesh: rMesh, mat: rMat, phaseOffset: idx / 3 };
    });

    // Pixel crescent moon floating above beacon
    const pixelMoonMat = new THREE.SpriteMaterial({
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const pixelMoonSprite = new THREE.Sprite(pixelMoonMat);
    pixelMoonSprite.position.set(0, 12.18, 0);
    pixelMoonSprite.scale.set(0.96, 0.96, 1);
    headGroup.add(pixelMoonSprite);

    texLoader.load(
      NIGHTMAST_ASSETS.pixelMoon,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        pixelMoonMat.map = tex;
        pixelMoonMat.needsUpdate = true;
        loadedTextures.push(tex);
      },
      undefined,
      () => {
        markFailed("pixelMoon");
      }
    );

    // ---------------------------------------------------------
    // 5. INTERACTION STATE: SCROLL / DRAG / HOVER / CLICK
    // ---------------------------------------------------------
    const interactiveMeshes: THREE.Object3D[] = [
      ...panelRuntimes.map((p) => p.mesh),
      contactRingMesh,
    ];
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    let pointerNormX = 0;
    let pointerNormY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let currentHoverId: TowerStationId | null = null;
    let isPointerInside = false;
    let lastClientX = 0;
    let lastClientY = 0;

    let angularVelocity = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragLastX = 0;
    let totalDragMoved = 0;

    let snapActive = false;
    let snapElapsed = 0;
    let snapDuration = 0.9;
    let snapStartRot = 0;
    let snapEndRot = 0;

    let camDollyProgress = 0; // 0 = rest (0, 3.2, 22), 1 = focused (0, 1.2, 12.6)
    let targetCamDolly = 0;
    let idleSpeedFactor = 1;

    const triggerStationFocus = (id: TowerStationId, openModal: boolean) => {
      const spec = TOWER_STATIONS.find((s) => s.id === id);
      if (!spec) return;

      if (spec.panelAngle !== null) {
        snapStartRot = headGroup.rotation.y;
        snapEndRot = shortestAngleTarget(snapStartRot, -spec.panelAngle);
        snapDuration = reducedMotion ? 0.25 : 0.9;
        snapElapsed = 0;
        snapActive = true;
      }
      angularVelocity = 0;

      if (openModal) {
        setActiveStation(id);
        setMenuOpen(false);
        setHintsHidden(true);
        targetCamDolly = 1;
        window.setTimeout(() => {
          if (!disposed && activeStationRef.current === id) {
            setCardVisible(true);
          }
        }, reducedMotion ? 50 : 380);
      }
    };

    const closeModal = () => {
      setCardVisible(false);
      targetCamDolly = 0;
      window.setTimeout(() => {
        if (!disposed) {
          setActiveStation(null);
        }
      }, reducedMotion ? 40 : 280);
    };

    snapControllerRef.current = {
      spinToStation: (id, open) => triggerStationFocus(id, open),
      closeModalView: closeModal,
      nudgeSpin: (rad) => {
        snapActive = false;
        angularVelocity += rad;
        registerInteraction();
      },
    };

    // Scroll coupling with window scroll so landing page never traps vertical scrolling
    let lastScrollY = window.scrollY;
    const onWindowScroll = () => {
      const rect = sectionEl.getBoundingClientRect();
      const sy = window.scrollY;
      const dy = sy - lastScrollY;
      lastScrollY = sy;

      if (
        !reducedMotion &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        Math.abs(dy) > 0 &&
        !activeStationRef.current
      ) {
        snapActive = false;
        angularVelocity += clamp(dy, -80, 80) * 0.0011;
      }
    };
    window.addEventListener("scroll", onWindowScroll, { passive: true });

    // Horizontal wheel directly spins; vertical wheel adds gentle impulse without locking page scroll
    const onWheel = (e: WheelEvent) => {
      if (activeStationRef.current) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        snapActive = false;
        angularVelocity += e.deltaX * 0.0022;
        registerInteraction();
      } else if (Math.abs(e.deltaY) > 1) {
        snapActive = false;
        angularVelocity += clamp(e.deltaY, -120, 120) * 0.0009;
        registerInteraction();
      }
    };
    sectionEl.addEventListener("wheel", onWheel, { passive: false });

    const updateTooltipPosition = (
      clientX: number,
      clientY: number,
      id: TowerStationId | null
    ) => {
      const tipEl = tooltipRef.current;
      if (!tipEl) return;
      if (!id || activeStationRef.current) {
        tipEl.classList.remove("is-visible");
        return;
      }
      const st = TOWER_STATIONS.find((s) => s.id === id);
      if (!st) return;
      tipEl.textContent = `Explore ${st.name}`;
      const tx = clamp(clientX - 90, 12, window.innerWidth - 190);
      const ty = clamp(clientY - 78, 72, window.innerHeight - 54);
      tipEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      tipEl.classList.add("is-visible");
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        (e.target as HTMLElement)?.closest(
          "button, a, [data-tower-ui='true']"
        )
      ) {
        return;
      }
      isDragging = true;
      snapActive = false;
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      totalDragMoved = 0;
      hostEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      isPointerInside = inside;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerNdc.set(nx, ny);
        pointerNormX = clamp(nx, -1, 1);
        pointerNormY = clamp(ny, -1, 1);
      }

      if (isDragging) {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        totalDragMoved += Math.abs(e.clientX - dragStartX);
        dragStartX = e.clientX;
        const deltaAngle = dx * 0.0062;
        headGroup.rotation.y += deltaAngle;
        angularVelocity = deltaAngle * 42;
        if (totalDragMoved > 6) {
          registerInteraction();
        }
      }

      if (currentHoverId) {
        updateTooltipPosition(e.clientX, e.clientY, currentHoverId);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        hostEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }

      // Click / tap detection
      if (totalDragMoved < 8 && !activeStationRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.stationId as
            | TowerStationId
            | undefined;
          if (hitId) {
            // Touch first tap shows tooltip, second tap opens modal
            if (
              e.pointerType === "touch" &&
              currentHoverId !== hitId
            ) {
              currentHoverId = hitId;
              setHoveredStation(hitId);
              updateTooltipPosition(e.clientX, e.clientY, hitId);
              return;
            }
            registerInteraction();
            triggerStationFocus(hitId, true);
          }
        }
      }
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      pointerNdc.set(99, 99);
      currentHoverId = null;
      setHoveredStation(null);
      updateTooltipPosition(0, 0, null);
    };

    hostEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    hostEl.addEventListener("pointerleave", onPointerLeave);

    // ResizeObserver for crisp WebGL sizing
    const resizeObserver = new ResizeObserver(() => {
      if (!hostEl || disposed) return;
      width = hostEl.clientWidth || window.innerWidth;
      height = hostEl.clientHeight || window.innerHeight;
      const aspect = width / Math.max(height, 1);
      restCamZ = getRestZ(width, height);
      camera.fov = aspect < 1 ? 34 : 32;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      composer.setSize(width, height);
      bloomPass.resolution.set(width, height);
      bloomPass.enabled = !(isNarrowViewport() && window.devicePixelRatio > 2);
    });
    resizeObserver.observe(hostEl);

    // Pause animation loop when off-screen or document hidden
    let isInViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "220px 0px" }
    );
    io.observe(sectionEl);

    // ---------------------------------------------------------
    // 6. MAIN RENDER LOOP
    // ---------------------------------------------------------
    let rafId = 0;
    let totalElapsed = 0;
    let introElapsed = reducedMotion ? 3 : 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !isInViewport || disposed) {
        lastTs = now;
        return;
      }

      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      totalElapsed += dt;
      introElapsed += dt;

      // Intro dolly & initial tower spin (0-2400ms)
      let introT = 1;
      if (!reducedMotion && introElapsed < 2.4) {
        introT = easeOutQuart(clamp(introElapsed / 2.4, 0, 1));
      }

      // Raycast hover check
      let effectiveHover: TowerStationId | null = kbHoverRef.current;
      if (isPointerInside && !isDragging && !activeStationRef.current) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          effectiveHover =
            (hits[0].object.userData.stationId as TowerStationId) || null;
        }
      }
      if (effectiveHover !== currentHoverId) {
        currentHoverId = effectiveHover;
        setHoveredStation(effectiveHover);
        if (!effectiveHover) {
          updateTooltipPosition(0, 0, null);
        } else if (isPointerInside) {
          updateTooltipPosition(lastClientX, lastClientY, effectiveHover);
        }
      }
      hostEl.style.cursor = effectiveHover && !activeStationRef.current
        ? "pointer"
        : isDragging
          ? "grabbing"
          : "grab";

      // Tower spin integration
      const wantIdlePause =
        Boolean(effectiveHover) || Boolean(activeStationRef.current) || isDragging;
      const idleTarget = reducedMotion || wantIdlePause ? 0 : 1;
      idleSpeedFactor += (idleTarget - idleSpeedFactor) * Math.min(1, dt * 6.5);

      if (snapActive) {
        snapElapsed += dt;
        const p = clamp(snapElapsed / snapDuration, 0, 1);
        const eased = easeInOutCubic(p);
        headGroup.rotation.y =
          snapStartRot + (snapEndRot - snapStartRot) * eased;
        if (p >= 1) snapActive = false;
      } else if (!isDragging) {
        headGroup.rotation.y +=
          (0.06 * idleSpeedFactor + angularVelocity) * dt;
        angularVelocity *= Math.pow(0.92, dt * 60);
        if (Math.abs(angularVelocity) < 0.0005) angularVelocity = 0;
      }

      // Counter-drift CONTACT US ring marquee (-0.05 rad/s)
      if (!reducedMotion) {
        contactTex.offset.x = (contactTex.offset.x - dt * 0.012) % 1;
      }
      const wantContactEmissive =
        effectiveHover === "contact" || activeStationRef.current === "contact"
          ? 0.75
          : 0.42;
      contactRingMat.emissiveIntensity +=
        (wantContactEmissive - contactRingMat.emissiveIntensity) *
        Math.min(1, dt * 10);

      // Animate 5 curved panels hover & active pose
      for (const p of panelRuntimes) {
        const isActive = activeStationRef.current === p.id;
        const isHover = !isActive && effectiveHover === p.id;

        const targetOut = isActive ? 0.52 : isHover ? 0.35 : 0;
        const targetRotY = isActive ? 0 : isHover ? -0.16 : 0;
        const targetRotZ = isActive ? -0.05 : isHover ? -0.12 : 0;
        const targetScale = isActive ? 1.09 : isHover ? 1.06 : 1;

        const k = Math.min(1, dt * 10);
        p.outOffset += (targetOut - p.outOffset) * k;
        p.rotYOffset += (targetRotY - p.rotYOffset) * k;
        p.rotZOffset += (targetRotZ - p.rotZOffset) * k;
        p.scaleOffset += (targetScale - p.scaleOffset) * k;

        p.motionGroup.position.z = 4.1 + p.outOffset;
        p.motionGroup.rotation.y = p.rotYOffset;
        p.motionGroup.rotation.z = p.rotZOffset;
        p.motionGroup.scale.setScalar(p.scaleOffset);
        p.frontMat.emissiveIntensity = isActive || isHover ? 0.56 : 0.42;
      }

      // Pointer parallax + subtle 14s camera breathing + dolly zoom
      smoothPtrX += (pointerNormX - smoothPtrX) * 0.05;
      smoothPtrY += (pointerNormY - smoothPtrY) * 0.05;
      skyBackdropMat.uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

      camDollyProgress +=
        (targetCamDolly - camDollyProgress) * Math.min(1, dt * 5.2);
      const dollyEased = easeInOutCubic(camDollyProgress);

      const breathX = reducedMotion
        ? 0
        : Math.sin((totalElapsed * Math.PI * 2) / 14) * 0.25;
      const breathY = reducedMotion
        ? 0
        : Math.cos((totalElapsed * Math.PI * 2) / 14) * 0.15;

      const restX = (reducedMotion ? 0 : smoothPtrX * 1.2) + breathX;
      const restY = 4.3 + (reducedMotion ? 0 : smoothPtrY * 0.25) + breathY;
      const focusX = 0;
      const focusY = 2.2;
      const focusZ = 17.5;

      const targetCamX =
        introStartPos.x + (restX - introStartPos.x) * introT;
      const targetCamY =
        introStartPos.y + (restY - introStartPos.y) * introT;
      const targetCamZ =
        introStartPos.z + (restCamZ - introStartPos.z) * introT;

      camera.position.set(
        targetCamX + (focusX - targetCamX) * dollyEased,
        targetCamY + (focusY - targetCamY) * dollyEased,
        targetCamZ + (focusZ - targetCamZ) * dollyEased
      );

      const lookRestY = 4.15 + (reducedMotion ? 0 : smoothPtrY * 0.35);
      const lookRestX = reducedMotion ? 0 : smoothPtrX * 0.8;
      camTarget.set(
        lookRestX * (1 - dollyEased),
        lookRestY + (2.4 - lookRestY) * dollyEased,
        0
      );
      camera.lookAt(camTarget);

      // Moon & clouds parallax + cloud drift
      const moonShiftX = (reducedMotion ? 0 : smoothPtrX * 0.35) - dollyEased * 4.5;
      moonSprite.position.set(
        moonBasePos.x + moonShiftX,
        moonBasePos.y,
        moonBasePos.z
      );
      moonHaloSprite.position.copy(moonSprite.position);

      for (const c of cloudSprites) {
        if (!reducedMotion) {
          c.currentX += c.cfg.speed * dt;
          if (c.currentX > 18) c.currentX = -18;
        }
        c.sp.position.x =
          c.currentX + (reducedMotion ? 0 : smoothPtrX * 0.65);
      }

      // Stars shader + sparkle shooting stars
      starMat.uniforms.uTime.value = reducedMotion ? 0 : totalElapsed;
      starMat.uniforms.uSparkleBoost.value = sparkleRef.current ? 1 : 0;
      sparkleSprites.forEach((sp, idx) => {
        const pulse = reducedMotion
          ? 1
          : 0.78 + 0.32 * Math.sin(totalElapsed * 2.2 + idx * 1.9);
        sp.scale.setScalar(
          sparkleDefs[idx].s * pulse * (sparkleRef.current ? 1.38 : 1)
        );
      });

      if (sparkleRef.current && !reducedMotion) {
        meteorSpawnAccum += dt;
        if (meteorSpawnAccum > 0.65 && meteors.length < 5) {
          meteorSpawnAccum = 0;
          const start = new THREE.Vector3(
            (Math.random() - 0.3) * 18,
            7 + Math.random() * 5,
            -14
          );
          const mMat = new THREE.LineBasicMaterial({
            color: 0xffe36a,
            transparent: true,
            opacity: 0.95,
          });
          const mLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
              start,
              start.clone().add(new THREE.Vector3(-1.4, 0.55, 0)),
            ]),
            mMat
          );
          scene.add(mLine);
          meteors.push({
            line: mLine,
            mat: mMat,
            vel: new THREE.Vector3(16, -6.4, 0),
            life: 0,
            maxLife: 0.85,
          });
        }
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += dt;
        m.line.position.addScaledVector(m.vel, dt);
        m.mat.opacity = Math.max(0, 1 - m.life / m.maxLife);
        if (m.life >= m.maxLife) {
          scene.remove(m.line);
          m.line.geometry.dispose();
          m.mat.dispose();
          meteors.splice(i, 1);
        }
      }

      // Roof bulbs chase animation (starts after 1200ms)
      for (const b of bulbs) {
        if (reducedMotion || introElapsed < 1.2) {
          b.mat.emissiveIntensity = 2.6;
        } else {
          const phase = (b.index / bulbs.length) * Math.PI * 2;
          const wave = Math.sin(
            (totalElapsed * Math.PI * 2) / 3.2 - phase
          );
          b.mat.emissiveIntensity = 1.6 + Math.max(0, wave) * 2.5;
        }
      }

      // Drum windows stochastic flicker every 2-5s
      if (!reducedMotion) {
        for (const w of windowSlots) {
          if (totalElapsed >= w.nextFlipAt) {
            w.lit = Math.random() < 0.35;
            w.mat.emissiveIntensity = w.lit ? 2.1 : 0.05;
            w.nextFlipAt = totalElapsed + 2 + Math.random() * 3;
          }
        }
      }

      // Orbiting 3 colored halo spheres
      orbitRiders.forEach((o) => {
        const ang =
          o.offset + (reducedMotion ? 0.6 : totalElapsed * 0.6);
        o.mesh.position.set(Math.cos(ang) * 1.32, 0, Math.sin(ang) * 1.32);
      });

      // Red beacon pulse (1400ms cycle) + 3 expanding radio rings (3600ms cycle)
      const beaconWave = reducedMotion
        ? 0.55
        : (Math.sin((totalElapsed * Math.PI * 2) / 1.4) + 1) * 0.5;
      beaconMat.emissiveIntensity = 1.5 + beaconWave * 3.5;
      beaconGlowSprite.scale.setScalar(1.2 + beaconWave * 1.9);
      beaconGlowMat.opacity = 0.5 + beaconWave * 0.48;

      radioRings.forEach((r) => {
        const cyc = reducedMotion
          ? r.phaseOffset * 0.85 + 0.15
          : ((totalElapsed / 3.6 + r.phaseOffset) % 1);
        const eased = 1 - Math.pow(1 - cyc, 3);
        const rad = 0.4 + eased * 2.8;
        r.mesh.scale.set(rad, rad, 1);
        r.mat.opacity = 0.62 * (1 - eased);
      });

      // Floating pixel moon gentle bob (3000ms cycle)
      pixelMoonSprite.position.y = reducedMotion
        ? 12.18
        : 12.18 + Math.sin((totalElapsed * Math.PI * 2) / 3.0) * 0.08;

      composer.render();
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onWindowScroll);
      sectionEl.removeEventListener("wheel", onWheel);
      hostEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      hostEl.removeEventListener("pointerleave", onPointerLeave);

      loadedTextures.forEach((t) => t.dispose());
      panelGeom.dispose();
      shaftTex.map.dispose();
      shaftTex.bumpMap.dispose();
      drumTex.map.dispose();
      drumTex.bumpMap.dispose();
      contactTex.dispose();
      brandBandTex.dispose();
      moonHaloTex.dispose();
      beaconGlowTex.dispose();
      crossSparkleTex.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
      if (audioRef.current) {
        try {
          audioRef.current.osc.stop();
          audioRef.current.noiseSrc.stop();
          void audioRef.current.ctx.close();
        } catch {
          // Ignore cleanup errors
        }
        audioRef.current = null;
      }
    };
  }, [registerInteraction]);

  const activeSpec = activeStation
    ? TOWER_STATIONS.find((s) => s.id === activeStation) ?? null
    : null;

  return (
    <section
      id="studio-details"
      ref={sectionRef}
      aria-label="CreateHub AI 3D Details Tower"
      className="nm-section"
    >
      {/* Hidden Accessible Navigation Mirrors Tower Panels */}
      <nav aria-label="3D Studio Tower Details" className="sr-only">
        {TOWER_STATIONS.map((station) => (
          <button
            key={station.id}
            type="button"
            onFocus={() => {
              kbHoverRef.current = station.id;
              snapControllerRef.current?.spinToStation(station.id, false);
            }}
            onBlur={() => {
              kbHoverRef.current = null;
            }}
            onClick={() => {
              snapControllerRef.current?.spinToStation(station.id, true);
            }}
          >
            Explore {station.name} — {station.tagline}
          </button>
        ))}
      </nav>

      {/* Graceful Image Fallback Layer Only If Remote Image Fails */}
      {failedAssets.moon && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={NIGHTMAST_ASSETS.moon}
          alt=""
          className="pointer-events-none absolute top-[14%] left-[6%] z-1 h-16 w-16 opacity-80"
        />
      )}
      {failedAssets.pixelMoon && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={NIGHTMAST_ASSETS.pixelMoon}
          alt=""
          className="pointer-events-none absolute top-[6%] left-1/2 z-1 h-10 w-10 -translate-x-1/2"
        />
      )}

      {/* Three.js Canvas Mount */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="nm-canvas-host"
      />

      {/* Pointer Tooltip */}
      <div
        ref={tooltipRef}
        role="presentation"
        className="nm-tooltip"
      />

      {/* HUD Corners */}
      <div className="nm-hud">
        {/* Top-left Menu Button */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            registerInteraction();
          }}
          aria-expanded={menuOpen}
          aria-label="Open menu"
          className="nm-menu-btn"
        >
          <span className="nm-menu-line" />
          <span className="nm-menu-line" />
          <span className="nm-menu-line" />
        </button>

        {/* Menu Quick-Jump Popover */}
        {menuOpen && (
          <div
            data-tower-ui="true"
            className="pointer-events-auto absolute top-[88px] left-6 z-30 w-72 rounded-2xl border border-white/15 bg-[#1C1F45]/92 p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#E9E6FF]">
                STUDIO TRANSMISSIONS
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close studio navigation"
                className="rounded-lg p-1 text-[#A9A6D6] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2.5 flex flex-col gap-1">
              {TOWER_STATIONS.map((station) => (
                <button
                  key={station.id}
                  type="button"
                  onClick={() =>
                    snapControllerRef.current?.spinToStation(station.id, true)
                  }
                  className="nm-hud-focus flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-[#E9E6FF] transition-colors hover:bg-white/10"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: station.accentHex }}
                    />
                    {station.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#A9A6D6]">
                    TURN →
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <Link
                href="/about"
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#E9E6FF] hover:bg-white/15"
              >
                /about
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#E9E6FF] hover:bg-white/15"
              >
                /contact
              </Link>
              <Link
                href="/services"
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#E9E6FF] hover:bg-white/15"
              >
                /services
              </Link>
              <Link
                href="/tools"
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#E9E6FF] hover:bg-white/15"
              >
                /tools
              </Link>
            </div>
          </div>
        )}

        {/* Top-right Mute & Sparkle Controls */}
        <div className="nm-top-right">
          <button
            type="button"
            onClick={toggleSound}
            aria-label="Toggle sound"
            aria-pressed={soundOn}
            title={soundOn ? "Mute night studio audio" : "Enable subtle night hum"}
            className={`nm-icon-btn ${soundOn ? "is-active" : ""}`}
          >
            {soundOn ? (
              <Volume2 className="h-[22px] w-[22px]" strokeWidth={1.6} />
            ) : (
              <VolumeX className="h-[22px] w-[22px]" strokeWidth={1.6} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSparkleOn((prev) => !prev);
              registerInteraction();
            }}
            aria-label="Sparkle mode"
            aria-pressed={sparkleOn}
            title={sparkleOn ? "Disable shooting stars" : "Sparkle mode"}
            className={`nm-icon-btn ${sparkleOn ? "is-active" : ""}`}
          >
            <Sparkles className="h-[22px] w-[22px]" strokeWidth={1.6} />
          </button>
        </div>

        {/* Bottom-left Studio Name & Coordinates */}
        <div className="nm-corner-bl">
          <div className="nm-primary">CREATEHUB STUDIO</div>
          <div className="nm-dim nm-coords">27.72°N - 85.32°E</div>
        </div>

        {/* Bottom-right Live Clock & Status */}
        <div className="nm-corner-br">
          <div>
            <span className="nm-dim">KATHMANDU - </span>
            <time dateTime={clockIso} className="nm-primary">
              {localTimeText}
            </time>
          </div>
          <div className="nm-dim">OPEN AFTER DARK</div>
        </div>

        {/* Center Hint Pills */}
        <div
          className={`nm-hints ${hintsHidden || hoveredStation ? "is-hidden" : ""}`}
        >
          <button
            type="button"
            onClick={() => snapControllerRef.current?.nudgeSpin(-0.78)}
            className="nm-pill nm-hud-focus"
          >
            Scroll to spin
          </button>
          <button
            type="button"
            onClick={() =>
              snapControllerRef.current?.spinToStation("about", true)
            }
            className="nm-pill nm-hud-focus"
          >
            Click to explore
          </button>
        </div>
      </div>

      {/* Dismissible Remote Asset Warning (only if external media blocked) */}
      {mediaNotice && (
        <div
          role="status"
          data-tower-ui="true"
          className="absolute top-20 right-6 z-30 flex items-center gap-3 rounded-full border border-white/20 bg-[#1C1F45]/90 px-4 py-2 text-xs text-[#E9E6FF] shadow-lg backdrop-blur-md"
        >
          <span>
            This preview blocks some external textures. Procedural tower fallbacks active.
          </span>
          <button
            type="button"
            onClick={() => setMediaNotice(false)}
            aria-label="Dismiss preview notice"
            className="rounded-full p-1 hover:bg-white/15"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Selected Station Details Overlay Modal */}
      {activeSpec && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tower-detail-title"
          data-tower-ui="true"
          className={`absolute inset-0 z-20 flex items-end justify-center bg-[#14112B]/45 p-4 backdrop-blur-[3px] transition-opacity duration-300 sm:items-center sm:p-6 ${
            cardVisible ? "opacity-100" : "opacity-0"
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              snapControllerRef.current?.closeModalView();
            }
          }}
        >
          <div className="relative w-full max-w-xl rounded-3xl border border-white/20 bg-[#1E1A3C]/95 p-6 text-[#E9E6FF] shadow-2xl backdrop-blur-xl sm:p-8">
            <button
              type="button"
              onClick={() => snapControllerRef.current?.closeModalView()}
              aria-label="Close detail panel"
              className="nm-hud-focus absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#E9E6FF] transition-colors hover:bg-white/15"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.15em]"
              style={{
                backgroundColor: activeSpec.accentHex,
                color: activeSpec.inkHex,
              }}
            >
              {activeSpec.eyebrow}
            </span>

            <h3
              id="tower-detail-title"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white"
            >
              {activeSpec.name}
            </h3>

            <p className="mt-2 text-base font-medium text-[#D6D2FA]">
              {activeSpec.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A9A6D6]">
              {activeSpec.summary}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {activeSpec.highlights.map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-2xl border border-white/12 bg-white/5 p-3.5"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#A9A6D6]">
                    {item.label}
                  </div>
                  <div className="mt-1 break-all text-xs leading-snug font-semibold text-white sm:text-[13px]">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/12 pt-5">
              <Link
                href={activeSpec.primaryCta.href}
                className="nm-hud-focus inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: activeSpec.accentHex,
                  color: activeSpec.inkHex,
                }}
              >
                {activeSpec.primaryCta.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {activeSpec.secondaryCta && (
                <Link
                  href={activeSpec.secondaryCta.href}
                  className="nm-hud-focus inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#E9E6FF] transition-colors hover:bg-white/15"
                >
                  {activeSpec.secondaryCta.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
