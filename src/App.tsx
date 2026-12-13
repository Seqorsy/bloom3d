import { useState } from "react";

const blooms = [
  { x: 150, y: 150, color: "#c93452", inner: "#f7b6bd", size: 1, delay: "0.15s", petals: 11 },
  { x: 235, y: 95, color: "#ed8794", inner: "#ffe0df", size: 0.88, delay: "0.4s", petals: 10 },
  { x: 330, y: 78, color: "#b91f40", inner: "#f6a2ad", size: 1.05, delay: "0.65s", petals: 12 },
  { x: 425, y: 112, color: "#e8a0a5", inner: "#fff0e9", size: 0.9, delay: "0.9s", petals: 10 },
  { x: 505, y: 172, color: "#c93654", inner: "#f8b7bd", size: 0.95, delay: "1.15s", petals: 11 },
  { x: 90, y: 255, color: "#f0c4c8", inner: "#fff0e8", size: 0.78, delay: "1.4s", petals: 9 },
  { x: 205, y: 245, color: "#d95d73", inner: "#ffe0df", size: 0.82, delay: "1.65s", petals: 10 },
  { x: 390, y: 240, color: "#fff0e8", inner: "#e7b65c", size: 0.78, delay: "1.9s", petals: 9 },
  { x: 555, y: 265, color: "#f2d4d2", inner: "#fff6ef", size: 0.72, delay: "2.15s", petals: 9 },
];

function Flower({ flower, index }: { flower: typeof blooms[number]; index: number }) {
  return (
    <g transform={`translate(${flower.x} ${flower.y}) scale(${flower.size})`}>
      <g className="flower-head" style={{ animationDelay: flower.delay }}>
        {Array.from({ length: flower.petals }, (_, i) => (
          <ellipse key={i} cx="0" cy="-27" rx={index % 3 === 2 ? 12 : 14} ry={index % 3 === 2 ? 29 : 32}
            fill={flower.color} stroke="rgba(133,45,63,.12)" strokeWidth="1"
            transform={`rotate(${(360 / flower.petals) * i})`} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={`inner-${i}`} cx="0" cy="-12" rx="10" ry="19" fill={flower.inner} opacity=".94"
            transform={`rotate(${i * 60 + 18})`} />
        ))}
        <circle r="11" fill={index % 3 === 2 ? "#d9a64e" : "#f4c3a8"} />
        <circle r="4" fill="#fff0d7" opacity=".8" />
      </g>
    </g>
  );
}

function BouquetArt({ replay }: { replay: number }) {
  return (
    <svg key={replay} className="bouquet-art" viewBox="0 0 650 650" role="img" aria-label="Pembe ve kırmızı çiçeklerden oluşan açan bir buket">
      <defs>
        <linearGradient id="paper" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffaf5" /><stop offset="1" stopColor="#e9c9c9" />
        </linearGradient>
        <linearGradient id="ribbon" x1="0" x2="1">
          <stop offset="0" stopColor="#9f2442" /><stop offset=".5" stopColor="#d34b66" /><stop offset="1" stopColor="#a92c4a" />
        </linearGradient>
      </defs>
      <ellipse cx="325" cy="584" rx="175" ry="17" fill="#c99da5" opacity=".17" />
      <g className="stems">
        {blooms.map((f, i) => {
          const controlX = 315 + (f.x - 325) * .28;
          const endY = f.y + 19;
          const leafY = 365 + i * 9;
          return <g key={i}>
            <path d={`M325 480 Q${controlX} 350 ${f.x} ${endY}`} fill="none" stroke="#527d5d" strokeWidth="7" strokeLinecap="round" />
            <path d={`M${controlX + (f.x - controlX) * .42} ${leafY} q-43 -35 -55 -4 q27 30 55 4`} fill="#608766" />
            <path d={`M${controlX + (f.x - controlX) * .58} ${leafY - 32} q42 -34 55 -4 q-25 30 -55 4`} fill="#477453" />
          </g>;
        })}
      </g>
      <g className="wrapper">
        <path d="M174 330 Q325 390 476 330 L414 580 Q325 610 236 580 Z" fill="url(#paper)" stroke="#dfbfc2" strokeWidth="2" />
        <path d="M174 330 Q325 405 476 330 L456 392 Q325 444 194 392 Z" fill="#fff8f3" opacity=".8" />
        <path d="M174 330 Q325 390 476 330" fill="none" stroke="#e7c9c9" strokeWidth="2" />
        <path d="M242 446 Q325 472 408 446" fill="none" stroke="#d8b4b8" strokeWidth="2" opacity=".6" />
        <path d="M325 454 C290 423 257 451 274 480 C290 501 315 480 325 468 C335 480 360 501 376 480 C393 451 360 423 325 454Z" fill="url(#ribbon)" />
        <path d="M303 475 Q278 522 286 557 Q313 546 326 476Z" fill="#b72e4d" />
        <path d="M347 475 Q372 522 364 557 Q337 546 324 476Z" fill="#a92543" />
        <circle cx="325" cy="462" r="13" fill="#e36b7e" />
      </g>
      {blooms.map((flower, i) => <Flower key={i} flower={flower} index={i} />)}
      <g className="sparkles" fill="#d99a9f">
        <path d="M70 130 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5Z" />
        <path d="M570 90 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" />
        <circle cx="555" cy="365" r="4" /><circle cx="100" cy="365" r="3" />
      </g>
    </svg>
  );
}

export default function App() {
  const [replay, setReplay] = useState(0);
  return (
    <main className="page-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span /> KÜÇÜK BİR SÜRPRİZ</span>
          <h1>İyi ki<br /><em>hayatımdasın.</em></h1>
          <p>Sana kocaman bir buket gönderemedim belki ama bu çiçeklerin her birini gülümse diye açtırdım. ♡</p>
          <button className="bloom-button" onClick={() => setReplay(v => v + 1)}>
            <span className="button-sparkle">✿</span> Çiçekleri tekrar aç <span className="button-arrow">↗</span>
          </button>
          <div className="tiny-note"><span>♡</span> Bu buketin her çiçeği sana…</div>
        </div>
        <div className="bouquet-stage">
          <div className="stage-glow" />
          <div className="stage-label"><span className="stage-line" /> SENİN İÇİN <span className="stage-line" /></div>
          <BouquetArt replay={replay} />
          <div className="stage-caption">Bir buket dolusu sevgi. ♡</div>
        </div>
      </section>
      <footer className="footer"><span>SEVGİYLE HAZIRLANDI</span><span className="footer-heart">♡</span><span>SADECE SANA</span></footer>
    </main>
  );
}
