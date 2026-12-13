import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type FlowerSpec = { x: number; y: number; z: number; color: string; size: number; delay: number; petals: number };

const flowers: FlowerSpec[] = [
  { x: -1.22, y: 1.05, z: 0.05, color: "#c8324d", size: 0.88, delay: 0.15, petals: 11 },
  { x: -0.72, y: 1.72, z: 0.18, color: "#ed7180", size: 0.78, delay: 0.38, petals: 10 },
  { x: 0.05, y: 2.02, z: 0.02, color: "#b51f3b", size: 0.96, delay: 0.62, petals: 12 },
  { x: 0.86, y: 1.68, z: 0.12, color: "#e7a0a5", size: 0.82, delay: 0.86, petals: 10 },
  { x: 1.28, y: 1.02, z: -0.08, color: "#c83d56", size: 0.76, delay: 1.1, petals: 11 },
  { x: -1.48, y: 0.42, z: -0.16, color: "#f4cbd0", size: 0.68, delay: 1.34, petals: 9 },
  { x: 0.48, y: 1.12, z: 0.38, color: "#fff0e8", size: 0.68, delay: 1.58, petals: 9 },
  { x: -0.35, y: 0.92, z: 0.48, color: "#e7a0a5", size: 0.68, delay: 1.82, petals: 10 },
  { x: 1.55, y: 0.38, z: -0.22, color: "#fff2e9", size: 0.6, delay: 2.06, petals: 9 },
];

function Flower({ spec, index, run }: { spec: FlowerSpec; index: number; run: number }) {
  const head = useRef<THREE.Group>(null);
  const petals = useRef<THREE.Group>(null);
  const startedAt = useRef(0);
  const previousRun = useRef(-1);

  useFrame(({ clock }) => {
    if (!head.current || !petals.current) return;
    if (previousRun.current !== run) {
      previousRun.current = run;
      startedAt.current = clock.elapsedTime;
      head.current.scale.setScalar(0.001);
    }
    const elapsed = clock.elapsedTime - startedAt.current - spec.delay;
    const progress = THREE.MathUtils.clamp(elapsed / 1.35, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    head.current.scale.setScalar(Math.max(0.001, eased) * spec.size);
    head.current.position.y = -0.72 * (1 - eased);
    petals.current.rotation.y = Math.sin(clock.elapsedTime * 0.35 + index) * 0.025;
  });

  return (
    <group position={[spec.x, spec.y, spec.z]}>
      <group ref={head} position={[0, -0.72, 0]} scale={0.001}>
        <group ref={petals}>
          {Array.from({ length: spec.petals }, (_, i) => {
            const angle = (i / spec.petals) * Math.PI * 2;
            const rose = index % 3 !== 2;
            return (
              <mesh key={i}
                position={[Math.cos(angle) * 0.16, 0.025, Math.sin(angle) * 0.16]}
                rotation={[0, -angle, rose ? -0.22 : -0.08]}
                scale={[rose ? 0.15 : 0.13, rose ? 0.23 : 0.25, 0.075]}>
                <sphereGeometry args={[1, 24, 18]} />
                <meshStandardMaterial color={spec.color} roughness={0.42} side={THREE.DoubleSide} />
              </mesh>
            );
          })}
          {index % 3 === 2 ? (
            <mesh position={[0, 0.075, 0]} scale={[0.105, 0.075, 0.105]}>
              <sphereGeometry args={[1, 24, 18]} />
              <meshStandardMaterial color="#d9a83f" roughness={0.7} />
            </mesh>
          ) : (
            <mesh position={[0, 0.08, 0]} scale={[0.105, 0.09, 0.105]}>
              <sphereGeometry args={[1, 24, 18]} />
              <meshStandardMaterial color={index % 2 ? "#f8e4d8" : "#eeb7bd"} roughness={0.48} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

function Stem({ x, y, z, index }: { x: number; y: number; z: number; index: number }) {
  const start = new THREE.Vector3(x * 0.2, -1.82, z);
  const end = new THREE.Vector3(x, y - 0.12, z);
  const direction = new THREE.Vector3().subVectors(end, start);
  const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  return (
    <group>
      <mesh position={midpoint.toArray()} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())}>
        <cylinderGeometry args={[0.018, 0.026, direction.length(), 10]} />
        <meshStandardMaterial color="#47765b" roughness={0.78} />
      </mesh>
      <mesh position={[x * 0.42 - 0.12, -0.9 + index * 0.025, z + 0.04]} rotation={[0.15, 0, -0.9]} scale={[0.12, 0.31, 0.04]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#47765b" roughness={0.72} />
      </mesh>
      <mesh position={[x * 0.55 + 0.12, -1.12 + index * 0.018, z + 0.05]} rotation={[0.1, 0, 0.95]} scale={[0.11, 0.27, 0.035]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#3f6d53" roughness={0.72} />
      </mesh>
    </group>
  );
}

function Bouquet({ run }: { run: number }) {
  return (
    <group>
      {flowers.map((flower, i) => <Stem key={i} x={flower.x} y={flower.y} z={flower.z} index={i} />)}
      {flowers.map((flower, i) => <Flower key={i} spec={flower} index={i} run={run} />)}

      <mesh position={[0, -1.22, -0.02]}>
        <cylinderGeometry args={[0.86, 0.22, 1.72, 48, 1, true]} />
        <meshStandardMaterial color="#f4d9d9" roughness={0.68} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -2.08, 0]}>
        <torusGeometry args={[0.22, 0.025, 12, 48]} />
        <meshStandardMaterial color="#e9c1c3" roughness={0.55} />
      </mesh>
      <mesh position={[0, -1.38, 0.76]} rotation={[0, 0, -0.12]} scale={[0.52, 0.15, 0.07]}>
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial color="#a92746" roughness={0.34} />
      </mesh>
      <mesh position={[0, -1.39, 0.84]} scale={[0.14, 0.14, 0.12]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color="#d74c64" roughness={0.34} />
      </mesh>
      <mesh position={[-0.27, -1.68, 0.75]} rotation={[0, 0, 0.36]} scale={[0.17, 0.4, 0.055]}>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial color="#b93250" roughness={0.36} />
      </mesh>
      <mesh position={[0.27, -1.68, 0.75]} rotation={[0, 0, -0.36]} scale={[0.17, 0.4, 0.055]}>
        <sphereGeometry args={[1, 22, 16]} />
        <meshStandardMaterial color="#b93250" roughness={0.36} />
      </mesh>
    </group>
  );
}

function Scene({ run }: { run: number }) {
  return (
    <>
      <ambientLight intensity={1.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#fff1e8" />
      <pointLight position={[-4, 1, 3]} intensity={1.0} color="#f4a9b7" />
      <Bouquet run={run} />
    </>
  );
}

export default function App() {
  const [run, setRun] = useState(1);
  const [showMessage, setShowMessage] = useState(false);

  const startBloom = () => {
    setShowMessage(false);
    setRun((value) => value + 1);
  };

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span /> SADECE SENİN İÇİN</span>
          <h1>Güzellikler<br /><em>hep çiçek açsın.</em></h1>
          <p>Bu küçük buket, yüzünde kocaman bir gülümseme olsun diye hazırlandı.</p>
          <button className="bloom-button" onClick={startBloom}>
            <span className="button-sparkle">✧</span> Buketi yeniden aç <span className="button-arrow">↗</span>
          </button>
          <div className="tiny-note"><span>✦</span> Bir an dur ve bu küçük sürprizin tadını çıkar.</div>
        </div>
        <div className="bouquet-stage">
          <div className="stage-glow" />
          <div className="stage-label"><span className="stage-line" /> SENİN BUKETİN <span className="stage-line" /></div>
          <Canvas camera={{ position: [0, 0.05, 8.4], fov: 34 }} dpr={[1, 1.8]} gl={{ alpha: true, antialias: true }}>
            <Scene run={run} />
          </Canvas>
          <div className="stage-caption">Dokuz çiçek, tek bir güzel hatıra.</div>
        </div>
      </section>
      <footer className="footer">
        <span>SEVGİYLE HAZIRLANDI</span>
        <span className="footer-heart">♡</span>
        <span>GÜLÜMSEMEN İÇİN</span>
      </footer>
      {showMessage && <div className="message-overlay" onClick={() => setShowMessage(false)}>
        <div className="message-card" onClick={(event) => event.stopPropagation()}>
          <span className="message-flower">✿</span>
          <span className="message-kicker">KÜÇÜK BİR NOT</span>
          <h2>İyi ki<br /><em>varsın.</em></h2>
          <p>Senin olduğun her yer biraz daha güzel, her gün biraz daha özel.</p>
          <span className="message-sign">Sevgiyle ♡</span>
          <button onClick={() => setShowMessage(false)} aria-label="Notu kapat">×</button>
        </div>
      </div>}
    </main>
  );
}
