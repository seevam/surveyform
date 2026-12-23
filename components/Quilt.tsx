import type { ReactNode } from "react";

const INK = "#241b4b";
// Background and shape colours, paired so neighbouring tiles stay distinct
const PAIRS: [string, string][] = [
  ["#ffc53d", "#e5432f"],
  ["#1f7a6d", "#ffd9e6"],
  ["#3f55e0", "#ffc53d"],
  ["#ffa9c6", INK],
  ["#e5432f", "#fff3d1"],
  [INK, "#6fd3bf"],
  ["#bfe3ff", "#3f55e0"],
  ["#6fd3bf", "#1f7a6d"],
];

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHAPES: ((fg: string, bg: string) => ReactNode)[] = [
  (f) => <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={f} />,
  (f) => <circle cx="50" cy="50" r="36" fill={f} />,
  (f) => <path d="M0 0A50 50 0 0 0 100 0ZM0 50A50 50 0 0 0 100 50Z" fill={f} />,
  (f) => <path d="M0 0L100 100H0Z" fill={f} />,
  (f) => <path d="M0 0A100 100 0 0 1 100 100A100 100 0 0 1 0 0Z" fill={f} />,
  (f, b) => (
    <>
      <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={f} />
      <path d="M0 0H68A68 68 0 0 1 0 68Z" fill={b} />
      <path d="M0 0H36A36 36 0 0 1 0 36Z" fill={f} />
    </>
  ),
  (f) => (
    <>
      <circle cx="28" cy="28" r="16" fill={f} />
      <circle cx="72" cy="28" r="16" fill={f} />
      <circle cx="28" cy="72" r="16" fill={f} />
      <circle cx="72" cy="72" r="16" fill={f} />
    </>
  ),
  (f) => <path d="M50 0L100 50L50 100L0 50Z" fill={f} />,
  (f) => <path d="M0 10H100V26H0ZM0 42H100V58H0ZM0 74H100V90H0Z" fill={f} />,
];

type Tile = { shape: number; turn: number; bg: string; fg: string };

/** Tiles come only from the random seed, never from what someone answered. */
export function makeTiles(seed: number, count: number, cols: number): Tile[] {
  const r = random(seed);
  const tiles: Tile[] = [];
  for (let i = 0; i < count; i++) {
    const near = [tiles[i - 1], tiles[i - cols]].filter(Boolean);
    let pair = 0;
    let shape = 0;
    do pair = Math.floor(r() * PAIRS.length);
    while (near.some((n) => n.bg === PAIRS[pair][0]));
    do shape = Math.floor(r() * SHAPES.length);
    while (near.some((n) => n.shape === shape));
    tiles.push({ shape, turn: Math.floor(r() * 4) * 90, bg: PAIRS[pair][0], fg: PAIRS[pair][1] });
  }
  return tiles;
}

export const TILE_COUNT = 20;

export function Quilt({ seed, filled, cols, className }: { seed: number; filled: number; cols: number; className?: string }) {
  const rows = TILE_COUNT / cols;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${cols * 100} ${rows * 100}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {makeTiles(seed, TILE_COUNT, cols).map((t, i) => (
        <g key={i} transform={`translate(${(i % cols) * 100} ${Math.floor(i / cols) * 100})`}>
          <rect x="3" y="3" width="94" height="94" rx="6" fill={INK} opacity="0.08" />
          {i < filled && (
            <g className="tile">
              <rect width="100" height="100" fill={t.bg} />
              <g transform={`rotate(${t.turn} 50 50)`}>{SHAPES[t.shape](t.fg, t.bg)}</g>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

export async function savePattern(svg: SVGSVGElement) {
  const { width, height } = svg.viewBox.baseVal;
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  const img = new Image();
  img.width = width * 3;
  img.height = height * 3;
  await new Promise((ok, fail) => {
    img.onload = ok;
    img.onerror = fail;
    img.src = url;
  });
  const canvas = document.createElement("canvas");
  canvas.width = width * 3;
  canvas.height = height * 3;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "my-pattern.png";
  a.click();
}
