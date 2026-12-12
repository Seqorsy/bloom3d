import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

type FlowerSpec = { x: number; y: number; z: number; color: string; size: number; delay: number; petals: number };

const flowers: FlowerSpec[] = [
  { x: -1.18, y: 1.05, z: 0.12, color: "#c8324d", size: 0.94, delay: 0.1, petals: 10 },
  { x: -0.56, y: 1.72, z: 0.28, color: "#ed7180", size: 0.82, delay: 0.42, petals: 9 },
  { x: 0.24, y: 1.92, z: 0.05, color: "#b51f3b", size: 1.02, delay: 0.7, petals: 11 },
  { x: 0.98, y: 1.38, z: 0.2, color: "#e7a0a5", size: 0.86, delay: 0.95, petals: 9 },
  { x: 1.36, y: 0.82, z: -0.12, color: "#c83d56", size: 0.76, delay: 1.2, petals: 10 },
  { x: -1.55, y: 0.35, z: -0.28, color: "#f4cbd0", size: 0.7, delay: 1.45, petals: 8 },
  { x: 0.56, y: 0.92, z: 0.52, color: "#fff0e8", size: 0.68, delay: 1.7, petals: 8 },
  { x: -0.12, y: 0.72, z: 0.62, color: "#e7a0a5", size: 0.66, delay: 1.9, petals: 9 },
  { x: 1.68, y: 0.2, z: -0.35, color: "#fff2e9", size: 0.58, delay: 2.12, petals: 8 },
];

function Petal({ color, angle, scale, rose = false }: { color: string; angle: number; scale: number; rose?: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const tint = useMemo(() => new THREE.Color(color), [color]);
  return (
    <mesh ref={mesh} rotation={[rose ? -0.42 : -0.12, 0, angle]} position={[Math.cos(angle) * 0.16 * scale, rose ? 0.02 : 0.035, Math.sin(angle) * 0.16 * scale]} scale={[0.12 * scale, rose ? 0.22 * scale : 0.25 * scale, 0.075 * scale]}>
      <sphereGeometry args={[1, 18, 14]} />
      <meshStandardMaterial color={tint} roughness={0.43} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Flower({ spec, index, bloom }: { spec: FlowerSpec; index: number; bloom: boolean }) {
  const group = useRef<THREE.Group>(null);
  const petals = useRef<THREE.Group>(null);
  const started = useRef(false);
  useFrame((state) => {
    if (!group.current || !petals.current) return;
    const elapsed = state.clock.elapsedTime - spec.delay;
    const target = bloom ? THREE.MathUtils.clamp(elapsed / 1.25, 0, 1) : 0;
    const eased = 1 - Math.pow(1 - target, 3);
    group.current.scale.setScalar(Math.max(0.001, eased) * spec.size);
    petals.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.42 + index) * 0.035;
    if (!started.current && target > 0.98) started.current = true;
  });

  const petalColor = spec.color;
  return (
    <group ref={group} position={[spec.x, spec.y, spec.z]} scale={0.001}>
      <group ref={petals}>
        {Array.from({ length: spec.petals }, (_, i) => (
          <Petal key={i} color={petalColor} angle={(i / spec.petals) * Math.PI * 2} scale={1} rose={index % 3 !== 2} />
        ))}
        {index % 3 === 2 ? (
          <mesh position={[0, 0.08, 0]} scale={[0.13, 0.075, 0.13]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color="#d6a33b" roughness={0.7} />
          </mesh>
        ) : (
          <group>
            {Array.from({ length: 5 }, (_, i) => (
              <mesh key={i} position={[Math.cos(i * 1.256) * 0.075, 0.09 + (i % 2) * 0.025, Math.sin(i * 1.256) * 0.075]} scale={[0.095, 0.12, 0.065]} rotation={[0, i * 1.256, -0.25]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshStandardMaterial color={index % 2 ? "#f9e8d8" : "#f4c7ca"} roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}

function Leaf({ position, rotation, scale = 1 }: { position: [number, number, number]; rotation: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} rotation={rotation} scale={[0.13 * scale, 0.34 * scale, 0.045 * scale]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color="#47765b" roughness={0.7} />
    </mesh>
  );
}

function Bouquet({ bloom }: { bloom: boolean }) {
  return (
    <group position={[0, -0.22, 0]}>
      {flowers.map((flower, i) => (
        <group key={i}>
          <mesh position={[flower.x * 0.38, -0.45 + flower.y * 0.34, flower.z]} rotation={[0, 0, -flower.x * 0.13]}>
            <cylinderGeometry args={[0.018, 0.027, 2.0 + flower.y * 0.12, 8]} />
            <meshStandardMaterial color="#547d5e" roughness={0.8} />
          </mesh>
          <Leaf position={[flower.x * 0.33 - 0.2, -0.48 + flower.y * 0.23, flower.z + 0.02]} rotation={[0.15, 0, -0.9]} scale={0.9} />
          <Leaf position={[flower.x * 0.33 + 0.18, -0.72 + flower.y * 0.2, flower.z + 0.03]} rotation={[0.1, 0, 0.95]} scale={0.75} />
          <Flower spec={flower} index={i} bloom={bloom} />
        </group>
      ))}
      <mesh position={[0, -1.22, -0.02]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.83, 1.75, 48, 1, true]} />
        <meshStandardMaterial color="#f4d9d9" roughness={0.62} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -2.08, 0]}>
        <torusGeometry args={[0.79, 0.035, 12, 64]} />
        <meshStandardMaterial color="#e9c1c3" roughness={0.5} />
      </mesh>
      <mesh position={[0, -1.35, 0.73]} rotation={[0, 0, -0.16]} scale={[0.52, 0.16, 0.07]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#b62c49" roughness={0.32} metalness={0.04} />
      </mesh>
      <mesh position={[0, -1.37, 0.83]} scale={[0.16, 0.16, 0.12]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#d74c64" roughness={0.32} />
      </mesh>
      <mesh position={[-0.27, -1.65, 0.72]} rotation={[0, 0, 0.38]} scale={[0.19, 0.43, 0.055]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color="#c13a55" roughness={0.34} />
      </mesh>
      <mesh position={[0.27, -1.65, 0.72]} rotation={[0, 0, -0.38]} scale={[0.19, 0.43, 0.055]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color="#c13a55" roughness={0.34} />
      </mesh>
    </group>
  );
}

function Scene({ bloom }: { bloom: boolean }) {
  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#fff1e8" />
      <pointLight position={[-4, 1, 3]} intensity={1.2} color="#f4a9b7" />
      <Bouquet bloom={bloom} />
    </>
  );
}

export default function App() {
  const [bloom, setBloom] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (titleRef.current) gsap.fromTo(titleRef.current, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "power3.out", delay: 0.25 });
  }, []);

  const startBloom = () => {
    setBloom(false);
    setShowMessage(false);
    window.setTimeout(() => setBloom(true), 80);
    window.setTimeout(() => setShowMessage(true), 3600);
  };

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">✿</span> bloom<span className="brand-dot">.</span></a>
        <span className="top-note">A LITTLE GIFT, MADE WITH LOVE</span>
      </header>
      <section className="hero">
        <div className="hero-copy" ref={titleRef}>
          <span className="eyebrow"><span /> SOMETHING JUST FOR YOU</span>
          <h1>Some things are<br /><em>better in bloom.</em></h1>
          <p>A little bouquet, made of a thousand tiny details.<br className="desktop-break" /> Just for someone who makes the world softer.</p>
          <button className="bloom-button" onClick={startBloom}>
            <span className="button-sparkle">✧</span> {bloom ? "Let them bloom again" : "Open your flowers"} <span className="button-arrow">↗</span>
          </button>
          <div className="tiny-note"><span>✦</span> Turn your sound on and take a little moment.</div>
        </div>
        <div className="bouquet-stage">
          <div className="stage-glow" />
          <div className="stage-label"><span className="stage-line" /> YOUR BOUQUET <span className="stage-line" /></div>
          <Canvas camera={{ position: [0, 0.05, 8.4], fov: 34 }} dpr={[1, 1.8]} gl={{ alpha: true, antialias: true }}>
            <Suspense fallback={null}>
              <Scene bloom={bloom} />
            </Suspense>
          </Canvas>
          <div className="stage-caption">Nine flowers. One little reminder.</div>
        </div>
      </section>
      <footer className="footer">
        <span>GROWN WITH A LITTLE MAGIC</span>
        <span className="footer-heart">♡</span>
        <span>MADE TO MAKE YOU SMILE</span>
      </footer>
      {showMessage && <div className="message-overlay" onClick={() => setShowMessage(false)}>
        <div className="message-card">
          <span className="message-flower">✿</span>
          <span className="message-kicker">A LITTLE NOTE</span>
          <h2>For someone<br /><em>one of a kind.</em></h2>
          <p>Like flowers, the loveliest things make the world brighter just by being here.</p>
          <span className="message-sign">With love, always ♡</span>
          <button onClick={() => setShowMessage(false)} aria-label="Close message">×</button>
        </div>
      </div>}
    </main>
  );
}