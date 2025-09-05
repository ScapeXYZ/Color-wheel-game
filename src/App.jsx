import { useState } from "react";

/* ===== Config ===== */
const COLORS = [
  { name: "Orange",      hex: "#ff7a00" },
  { name: "Yellow",      hex: "#ffd000" },
  { name: "Green",       hex: "#00c853" },
  { name: "White",        hex: "#ffffff" },
  { name: "Blue",        hex: "#2962ff" },
  { name: "Violet",      hex: "#7c4dff" },
  { name: "Pink",        hex: "#e91e63" },
  { name: "Grey",        hex: "#9e9e9e" },
  { name: "Black",       hex: "#000000" },
  { name: "Leaf",        hex: "#4caf50" },
];
const SLICE = 360 / COLORS.length;

/* ===== Helpers ===== */
const deg2rad = (d) => (d * Math.PI) / 180;
const polar = (cx, cy, r, aDeg) => {
  const a = deg2rad(aDeg - 90); // 0deg at top
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const arcPath = (cx, cy, r, a0, a1) => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
};

export default function App() {
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pick, setPick] = useState(COLORS[0].name);
  const [landed, setLanded] = useState(null);
  const [resultMsg, setResultMsg] = useState("");
  const [points, setPoints] = useState(0);

  async function spin() {
    if (spinning) return;
    setSpinning(true);
    setResultMsg("");
    setLanded(null);

    // 5–8 full turns + random extra 0–359°
    const turns = 5 + Math.floor(Math.random() * 4);
    const extra = Math.floor(Math.random() * 360);
    const target = turns * 360 + extra;
    const newAngle = angle + target;
    setAngle(newAngle);

    // After animation (~4s), compute result under the top pointer (0deg)
    setTimeout(() => {
      const norm = ((newAngle % 360) + 360) % 360; // 0..359
      const indexFromTop = Math.floor((360 - norm) / SLICE) % COLORS.length;
      const hit = COLORS[indexFromTop].name;

      setLanded(hit);

      if (hit === pick) {
        setPoints((p) => p + 5);
        setResultMsg(`✅ You won +5 pts`);
      } else {
        setResultMsg(`❌ You lost`);
      }

      setSpinning(false);
    }, 4200);
  }

  /* ===== UI ===== */
  const size = 520;               // SVG viewbox
  const radius = 240;             // wheel radius
  const cx = size / 2, cy = size / 2;

  return (
    <div
  style={{
    width: "100vw",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    background: "radial-gradient(1000px 500px at 10% 0%, rgba(255,150,0,.22), transparent 60%) #0b1020",
    color: "#eef3ff",
    padding: 16,
  }}
>
      {/* top bar */}
      <div style={{ textAlign: "right", margin: "10px", fontSize: 18 }}>
        Total Points: <b>{points}</b>
      </div>

      <div style={{ width: "min(92vmin, 720px)" }}>
        <h1 style={{ fontSize: 48, fontWeight: 800, margin: "8px 0 18px" }}>
          Color Wheel
        </h1>

        {/* wheel wrapper */}
         <div
           style={{
           position: "relative",
           width: "min(90vw, 90vh)",
           aspectRatio: "1 / 1",
           margin: "0 auto",
      }}
    >
          {/* pointer */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: -6,
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "20px solid gold",
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,.45))",
              zIndex: 3,
            }}
          />

          {/* wheel */}
          <svg
            viewBox={`0 0 ${size} ${size}`}
            width="100%"
            height="100%"
            style={{
              transform: `rotate(${angle}deg)`,
              transition: spinning ? "transform 4s ease-out" : "none",
              filter: "drop-shadow(0 14px 30px rgba(0,0,0,.35))",
              borderRadius: "50%",
              background:
                "radial-gradient(closest-side, #101a33, #0b1530 70%, #0b1530)",
            }}
          >
            {/* segments */}
            {COLORS.map((c, i) => {
              const a0 = i * SLICE;
              const a1 = (i + 1) * SLICE;
              return (
                <g key={c.name}>
                  <path d={arcPath(cx, cy, radius, a0, a1)} fill={c.hex} />
                  {/* labels */}
                  <text
                    x={cx}
                    y={cy - radius * 0.62}
                    transform={`rotate(${a0 + SLICE / 2} ${cx} ${cy})`}
                    fill="#0b1020"
                    fontWeight={800}
                    fontSize={22}
                    textAnchor="middle"
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}

            {/* hub */}
            <circle cx={cx} cy={cy} r={42} fill="#0f1733" stroke="#1e2a55" strokeWidth="8" />
            <text x={cx} y={cy + 7} textAnchor="middle" fontSize={22}>✷</text>
          </svg>
        </div>

        {/* controls */}
        <div style={{ display: "flex", gap: 12, marginTop: 18, alignItems: "center" }}>
          <select
            value={pick}
            onChange={(e) => setPick(e.target.value)}
            style={{
              background: "#0f1733",
              color: "#fff",
              border: "1px solid #223055",
              borderRadius: 12,
              padding: "12px 14px",
              minWidth: 160,
            }}
          >
            {COLORS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            onClick={spin}
            disabled={spinning}
            style={{
              padding: "12px 18px",
              borderRadius: 12,
              border: 0,
              background: "#7c4dff",
              color: "#fff",
              fontWeight: 800,
              cursor: spinning ? "not-allowed" : "pointer",
              boxShadow: "0 6px 18px rgba(124,77,255,.35)",
              minWidth: 110,
            }}
          >
            {spinning ? "Spinning…" : "Spin"}
          </button>
        </div>

        {/* result */}
        {landed && (
          <div style={{ textAlign: "center", marginTop: 12, minHeight: 28, fontSize: 18 }}>
            Landed on <b>{landed}</b> — {resultMsg}
          </div>
        )}
      </div>
    </div>
  );
}

