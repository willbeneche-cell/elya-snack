"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PerformanceMonitor, useGLTF, useTexture } from "@react-three/drei";
import type { ProductSlug } from "@/content/products";

/**
 * Home hero: the eight ELYA pouches on a turning ring.
 * Geometry comes from Blender (Draco-compressed GLB, one mesh shared by all
 * pouches); the artwork is the same WebP faces the 2D site already uses.
 */

const DRACO = "/draco/";
const MODEL = { full: "/models/elya-pouch.glb", lite: "/models/elya-pouch-lite.glb" };
const STEP = (Math.PI * 2) / 8;
const tmp = new THREE.Vector3();
const INTRO_SECONDS = 1.25;
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Real candies modelled in Blender (Draco, 8 to 23 KB each), loaded after the pouches. */
const CANDY_MODELS = ["bear", "ring", "gumdrop", "choco-ball", "strip", "extreme-gum"] as const;
type CandyName = (typeof CANDY_MODELS)[number];
const candyUrl = (name: CandyName) => `/models/candies/${name}.glb`;
/** Placed around the ring, never in front of the pouch facing the camera. */
const CANDIES: { model: CandyName; pos: [number, number, number]; scale: number; spin: [number, number, number] }[] = [
  { model: "bear", pos: [-0.25, 0.17, 0.16], scale: 3.2, spin: [0.3, 0.7, 0.2] },
  { model: "ring", pos: [0.25, 0.19, 0.12], scale: 2.8, spin: [0.6, 0.2, 0.4] },
  { model: "gumdrop", pos: [-0.24, -0.13, 0.18], scale: 3, spin: [0.2, 0.5, 0.3] },
  { model: "choco-ball", pos: [0.24, -0.11, 0.2], scale: 3.2, spin: [0.5, 0.4, 0.1] },
  { model: "strip", pos: [0.12, 0.25, -0.12], scale: 1.9, spin: [0.2, 0.3, 0.6] },
  { model: "extreme-gum", pos: [-0.11, 0.26, -0.08], scale: 2.7, spin: [0.4, 0.6, 0.2] },
  { model: "bear", pos: [0.19, -0.23, 0.04], scale: 2.7, spin: [0.5, 0.3, 0.3] },
];

export type CarouselProps = {
  slugs: ProductSlug[];
  /** Per-product scale: 150 g Extreme is a bit bigger. */
  scales: Partial<Record<ProductSlug, number>>;
  index: number;
  lite: boolean;
  paused: boolean;
  onSelect: (i: number) => void;
  onOpen: (slug: ProductSlug) => void;
  onReady: () => void;
};

function usePouchGeometry(lite: boolean) {
  const gltf = useGLTF(lite ? MODEL.lite : MODEL.full, DRACO);
  return useMemo(() => {
    let front: THREE.BufferGeometry | null = null;
    let back: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.computeBoundingBox();
      // The front sheet bulges toward +Z, the back sheet toward -Z.
      if ((mesh.geometry.boundingBox?.max.z ?? 0) > 0.01) front = mesh.geometry;
      else back = mesh.geometry;
    });
    if (!front || !back) throw new Error("ELYA pouch model: front/back sheets not found");
    return { front: front as THREE.BufferGeometry, back: back as THREE.BufferGeometry };
  }, [gltf]);
}

function Pouch({ slug, geometry, lite }: { slug: ProductSlug; geometry: { front: THREE.BufferGeometry; back: THREE.BufferGeometry }; lite: boolean }) {
  const size = lite ? 512 : 768;
  const [front, back] = useTexture([`/products/${slug}/front-${size}.webp`, `/products/${slug}/back-${size}.webp`]);
  useMemo(() => {
    for (const t of [front, back]) {
      if (!t) continue;
      t.flipY = false; // glTF UV convention
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = lite ? 2 : 8;
      t.needsUpdate = true;
    }
  }, [front, back, lite]);
  const film = { alphaTest: 0.5, roughness: 0.36, metalness: 0, clearcoat: lite ? 0 : 0.7, clearcoatRoughness: 0.08 };
  return (
    <group>
      <mesh geometry={geometry.front} castShadow>
        <meshPhysicalMaterial map={front} {...film} />
      </mesh>
      <mesh geometry={geometry.back}>
        <meshPhysicalMaterial map={back} {...film} />
      </mesh>
    </group>
  );
}

function Ring({ slugs, scales, index, lite, paused, onSelect, onOpen }: Omit<CarouselProps, "onReady">) {
  const geometry = usePouchGeometry(lite);
  const ring = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const angle = useRef(-index * STEP);
  const intro = useRef(paused ? 1 : 0);
  const radius = lite ? 0.34 : 0.42;

  useFrame((state, delta) => {
    const target = -index * STEP;
    let diff = target - angle.current;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // shortest way round
    angle.current += diff * Math.min(1, delta * 3.5);
    // Entrance: the ring rises, grows and spins into place once.
    intro.current = Math.min(1, intro.current + delta / INTRO_SECONDS);
    const grow = easeOutBack(intro.current);
    const settle = 1 - easeOutCubic(intro.current);
    if (ring.current) {
      const px = paused ? 0 : state.pointer.x;
      const py = paused ? 0 : state.pointer.y;
      ring.current.rotation.y = angle.current + px * 0.18 - settle * 2.2;
      ring.current.rotation.x = -py * 0.06;
      ring.current.position.y = -settle * 0.14;
      ring.current.scale.setScalar(0.55 + 0.45 * grow);
    }
    items.current.forEach((g, i) => {
      if (!g) return;
      const base = scales[slugs[i]!] ?? 1;
      const s = base * (i === index ? 1.22 : 0.92);
      g.scale.lerp(tmp.set(s, s, s), Math.min(1, delta * 5));
    });
  });

  return (
    <group ref={ring}>
      {slugs.map((slug, i) => {
        const a = i * STEP;
        return (
          <group key={slug} position={[Math.sin(a) * radius, 0, Math.cos(a) * radius]} rotation={[0, a, 0]}>
            <Float speed={paused ? 0 : 1.3} rotationIntensity={0.25} floatIntensity={0.5}>
              <group
                ref={(g) => {
                  items.current[i] = g;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (i === index) onOpen(slug);
                  else onSelect(i);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  document.body.style.cursor = "";
                }}
              >
                <Pouch slug={slug} geometry={geometry} lite={lite} />
              </group>
            </Float>
          </group>
        );
      })}
    </group>
  );
}

/** If a candy model fails, the pouches stay: candies are a bonus. */
class Optional extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Candy({ model, pos, scale, spin, index, order }: (typeof CANDIES)[number] & { index: number; order: number }) {
  const { scene } = useGLTF(candyUrl(model), DRACO);
  const object = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      // Transmission needs an extra render pass: keep the gloss, skip the glass.
      if ("transmission" in mat && mat.transmission > 0) {
        mat.transmission = 0;
        mat.transparent = false;
        mat.needsUpdate = true;
      }
    });
    return copy;
  }, [scene]);
  const group = useRef<THREE.Group>(null);
  const born = useRef(-order * 0.09);
  const kick = useRef(0);
  const lastIndex = useRef(index);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    if (lastIndex.current !== index) {
      lastIndex.current = index;
      kick.current = 1; // product changed: candies jump and spin faster
    }
    kick.current = Math.max(0, kick.current - delta * 1.6);
    born.current = Math.min(1, born.current + delta / 0.7);
    const b = Math.max(0, born.current);
    const t = state.clock.elapsedTime + order;
    const boost = 1 + kick.current * 5;
    g.rotation.x += delta * spin[0] * boost;
    g.rotation.y += delta * spin[1] * boost;
    g.rotation.z += delta * spin[2] * boost;
    // Candies closer to the camera drift more with the pointer: cheap depth.
    const drift = 0.02 + pos[2] * 0.08;
    g.position.set(
      pos[0] + state.pointer.x * drift,
      pos[1] + state.pointer.y * drift * 0.6 + Math.sin(t * 1.1) * 0.012 + kick.current * 0.04 * Math.sin(kick.current * Math.PI),
      pos[2],
    );
    g.scale.setScalar(scale * easeOutBack(b) * (1 + kick.current * 0.15));
  });

  return (
    <group ref={group} scale={0}>
      <primitive object={object} />
    </group>
  );
}

function Candies({ index }: { index: number }) {
  // Wait until the browser is idle so the pouches always come first.
  const [go, setGo] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setGo(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setGo(true), 600);
    return () => window.clearTimeout(id);
  }, []);
  if (!go) return null;
  return (
    <Optional>
      <Suspense fallback={null}>
        {CANDIES.map((c, i) => (
          <Candy key={i} {...c} index={index} order={i} />
        ))}
      </Suspense>
    </Optional>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

export default function PouchCarousel3D(props: CarouselProps) {
  const { lite, onReady } = props;
  const [dpr, setDpr] = useState<number>(lite ? 1.5 : 2);
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const handleReady = useMemo(
    () => () => {
      setReady(true);
      onReady();
    },
    [onReady],
  );

  // Stop rendering when the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, dpr]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.04, 1.28], fov: 30, near: 0.1, far: 10 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <ambientLight intensity={1.15} />
        <directionalLight position={[0.8, 1.6, 2]} intensity={1.1} />
        <Suspense fallback={null}>
          <Environment resolution={lite ? 64 : 256} frames={1}>
            <Lightformer form="rect" intensity={3} position={[0, 1.2, 2]} scale={[3, 1, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[-2, 0.3, 0.5]} rotation-y={Math.PI / 2} scale={[2, 1, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[2, 0.3, 0.5]} rotation-y={-Math.PI / 2} scale={[2, 1, 1]} />
          </Environment>
          <Ring {...props} />
          {!lite && <ContactShadows position={[0, -0.17, 0]} opacity={0.3} scale={1.6} blur={2.6} far={0.5} resolution={512} frames={1} />}
          <Ready onReady={handleReady} />
        </Suspense>
        {/* Desktop only: floating candies, loaded after the pouches are on screen. */}
        {!lite && !props.paused && ready && <Candies index={props.index} />}
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL.full, DRACO);
