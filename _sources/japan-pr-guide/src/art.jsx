import { useId, useLayoutEffect, useState } from "react";

// Drawings: Moku (a low wooden stamp block), the mountain with its stations, question icons and blossom seals.
const PETALS = [0, 72, 144, 216, 288];
const INK = "#43291c";
const WOOD = "#d9a25f";

function Line({ d, width = 5, color = INK }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

const Eye = ({ x }) => <g className="moku-eye"><ellipse cx={x} cy="66" rx="6.5" ry="8" fill={INK} /><circle cx={x + 2.2} cy="62.6" r="2.7" fill="#fff" /></g>;

/** mood: happy | cheer | think | sad */
export function Moku({ mood = "happy" }) {
  const arms = { cheer: "M14 74L4 56M118 74l10-18", think: "M14 80L4 90M118 82q8 0-14-6" }[mood] || "M14 80L4 90M118 80l10 10";
  return (
    <svg className="moku" viewBox="-2 -5 136 129" aria-hidden="true">
      <ellipse cx="66" cy="118" rx="50" ry="5" fill="#000" fillOpacity=".13" />
      <Line d={arms} width={9} color={WOOD} />
      <Line d="M66 36q-1-10 2-18" color="#5f9e4e" />
      <path d="M67 25q-20 3-23-13 19-3 23 13z" fill="#8ccb74" />
      <g transform="translate(76 15)">
        <g fill="#f7b8c1" stroke="#ec97a5" strokeWidth="1">{PETALS.map((a) => <path key={a} d="M0-2C-8-6-7-15-2-15l2 2.5 2-2.5C7-15 8-6 0-2z" transform={`rotate(${a})`} />)}</g>
        <circle r="3.2" fill="#ffd75e" />
      </g>
      <rect x="8" y="100" width="116" height="16" rx="6" fill="#d8344c" />
      <Line d="M17 105h46" width={4} color="#f1798a" />
      <rect x="12" y="32" width="108" height="72" rx="17" fill="#f7d49b" />
      <path d="M12 87h108a17 17 0 0 1-17 17H29a17 17 0 0 1-17-17z" fill="#e9b973" />
      <Line d="M23 43q20-5 40-2M82 41q16-1 25 3M50 95h32" width={3.5} color="#e3b06a" />
      {mood === "cheer" ? <Line d="M34 68q7-11 14 0M84 68q7-11 14 0" /> : mood === "sad" ? <Line d="M34 64q7 8 14 0M84 64q7 8 14 0" /> : <><Eye x={42} /><Eye x={90} /></>}
      {mood === "cheer"
        ? <path d="M57 72q9 17 18 0z" fill="#fff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        : <Line d={{ think: "M62 77h8", sad: "M60 79q6-6 12 0" }[mood] || "M58 74q4 5 8 0 4 5 8 0"} width={3.6} />}
      <ellipse cx="28" cy="77" rx="7" ry="4.5" fill="#f79a8c" /><ellipse cx="104" cy="77" rx="7" ry="4.5" fill="#f79a8c" />
      {mood === "think" ? <g fill="#7d8cb5"><circle cx="110" cy="24" r="4" /><circle cx="121" cy="11" r="6" /></g> : null}
    </svg>
  );
}

const ICONS = {
  activity: <><rect x="10" y="22" width="44" height="30" rx="6" fill="#7b9cf0"/><path d="M24 22v-5q0-5 5-5h6q5 0 5 5v5" fill="none" stroke="#3b57a8" strokeWidth="4.5"/><path d="M10 35h44" stroke="#3b57a8" strokeWidth="3.5"/><rect x="28" y="31" width="8" height="9" rx="2.5" fill="#ffd75e"/></>,
  degree: <><path d="M32 12L4 25l28 13 28-13z" fill="#5a56b8"/><path d="M16 32v12q16 11 32 0V32L32 39z" fill="#7f7be0"/><path d="M56 27v17" stroke="#f2a71b" strokeWidth="3.5"/><circle cx="56" cy="47" r="4.5" fill="#f2a71b"/></>,
  experience: <><path d="M12 34a20 20 0 0 1 40 0v4H12z" fill="#ffc83d"/><path d="M27 15h10v17H27z" fill="#f0a500"/><rect x="6" y="37" width="52" height="9" rx="4.5" fill="#e89200"/></>,
  age: <><rect x="10" y="32" width="44" height="22" rx="6" fill="#ff9fb5"/><path d="M10 38q5.5 8 11 0 5.5 8 11 0 5.5 8 11 0 5.5 8 11 0v-1q0-6-6-6H16q-6 0-6 6z" fill="#fff"/><path d="M32 31V19" stroke="#6bb8e8" strokeWidth="5"/><path d="M32 6q7 7 0 11-7-4 0-11z" fill="#ff9d2e"/></>,
  income: <><circle cx="32" cy="32" r="23" fill="#ffd04a"/><circle cx="32" cy="32" r="17" fill="#ffe38f"/><path d="M24 21l8 11 8-11M32 32v13M25 34h14M25 40h14" fill="none" stroke="#a86b00" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></>,
  position: <><path d="M8 20l13 11 11-19 11 19 13-11-5 32H13z" fill="#ffc83d"/><circle cx="32" cy="41" r="4.5" fill="#e2506b"/></>,
  japanese: <><path d="M8 14q0-6 6-6h36q6 0 6 6v26q0 6-6 6H30L18 57V46h-4q-6 0-6-6z" fill="#7ccf9b"/><path d="M22 19h20M31 14q-3 14 1 24M41 24q-4 14-14 13-7-3 0-9 9-6 16 0 3 6-5 10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/></>,
  uni: <><path d="M32 9L6 24h52z" fill="#ef7f6d"/><path d="M11 26h42v24H11z" fill="#ffe2cf"/><path d="M19 29v18M32 29v18M45 29v18" stroke="#ef9d85" strokeWidth="5"/><rect x="6" y="49" width="52" height="7" rx="3" fill="#d9634f"/></>,
  feat: <><path d="M22 36l-7 21 9-4 6 7 5-20zM42 36l7 21-9-4-6 7-5-20z" fill="#5b8def"/><circle cx="32" cy="26" r="18" fill="#ffc83d"/><path d="M32 15l3.5 7.5 8 1-6 5.5 1.5 8-7-4-7 4 1.5-8-6-5.5 8-1z" fill="#fff"/></>,
  firm: <><rect x="13" y="8" width="26" height="48" rx="4" fill="#79b8e8"/><rect x="36" y="25" width="17" height="31" rx="3" fill="#4d93cc"/><path d="M20 17h4M28 17h4M20 26h4M28 26h4M20 35h4M28 35h4M43 33h4M43 41h4" stroke="#fff" strokeWidth="5"/><rect x="22" y="45" width="8" height="11" fill="#2f6b9e"/></>,
};
export const Icon = ({ id }) => <svg className="q-icon" viewBox="0 0 64 64" aria-hidden="true">{ICONS[id]}</svg>;

/** Blossom stamp with the points earned, like a Japanese teacher's praise stamp. */
export function Seal({ points, tone = 0, label }) {
  return (
    <svg className={`seal tone-${tone % 4}`} viewBox="0 0 100 100" role="img" aria-label={label}>
      <g fill="currentColor">{PETALS.map((a) => <path key={a} d="M50 54C22 44 21 9 41 7q7 0 9 7 2-7 9-7c20 2 19 37-9 47z" transform={`rotate(${a} 50 52)`} />)}</g>
      <circle cx="50" cy="52" r="31" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="1 5.5" strokeLinecap="round" opacity=".9" />
      <text x="49" y="63" textAnchor="middle" fontSize="32" fontWeight="800" fill="#fff">+{points}</text>
    </svg>
  );
}

// The path up: height is exact for the score, the bends only make it a mountain trail.
const BENDS = [[0, 70], [0.2, 322], [0.4, 118], [0.6, 288], [0.7, 178], [0.8, 262], [1, 216]];
export function spotAt(score) {
  const t = Math.max(0, Math.min(1, score / 100));
  let k = 0;
  while (k < BENDS.length - 2 && BENDS[k + 1][0] < t) k += 1;
  const [[a, x], [b, y]] = [BENDS[k], BENDS[k + 1]];
  return [x + ((y - x) * (t - a)) / (b - a), 206 - 160 * t];
}
const TRAIL = Array.from({ length: 101 }, (_, i) => spotAt(i));
const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

function Flag({ station, label, name, reached }) {
  const [x, y] = spotAt(station);
  const left = station === 70;
  const w = left ? -18 : 18;
  return (
    <g className={reached ? "flag reached" : "flag"}>
      <path d={`M${x} ${y}V${y - 24}`} stroke="#4b3b52" strokeWidth="3" strokeLinecap="round" />
      <path className="flag-cloth" d={`M${x + 1} ${y - 25}l${w} 6 ${-w} 7z`} />
      <circle cx={x} cy={y} r="4.5" fill="#4b3b52" />
      <g transform={`translate(${left ? 14 : 336} ${left ? 78 : 62})`}>
        <rect width="92" height="38" rx="10" fill="#fff" />
        <text x="46" y="16" textAnchor="middle" fontSize="13" fontWeight="800" fill="#33284a">{name}</text>
        <text x="46" y="31" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#5c5070">{label}</text>
      </g>
    </g>
  );
}

const Tree = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0v-16" stroke="#8a5a44" strokeWidth="5" />
    <circle cx="-9" cy="-22" r="11" fill="#fbc9cd" /><circle cx="9" cy="-22" r="11" fill="#fdd7da" /><circle cy="-32" r="12" fill="#fee6e8" />
  </g>
);

export function Mountain({ score, mood, pr, copy }) {
  const clip = useId();
  // Moku starts from the previous spot and walks (CSS transition) to the new one.
  const [shown, setShown] = useState(0);
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(frame);
  }, [score]);
  const stage = pr && score >= 80 ? 2 : score >= 70 ? 1 : 0;
  const [x, y] = spotAt(shown);
  return (
    <div className="scene">
      <svg className={`mountain stage-${stage}`} viewBox="0 0 440 236" role="img" aria-label={copy.scene.alt(score)}>
        <defs><clipPath id={clip}><rect width="440" height="236" rx="22" /></clipPath></defs>
        <g clipPath={`url(#${clip})`}>
          <rect width="440" height="236" className="sky" />
          <circle className="sun" cx="352" cy={[165, 126, 34][stage]} r="25" />
          <g className="clouds"><path d="M34 52q2-15 17-13 6-13 20-7 13-1 13 13 0 7-8 7H42q-8 0-8 0z" /><path d="M372 142q2-12 14-10 6-10 17-5 11 0 10 10 0 5-6 5z" opacity=".8" /></g>
          <path className="slope" d="M4 212L194 38q23-14 44 0l198 174z" />
          <path className="snow" d="M194 38q23-14 44 0l48 43-18 8-16-11-17 17-20-15-19 15-15-15-18 9-9-8z" />
          <path className="grass" d="M0 204q110-20 220-6t220-2v44H0z" />
          <path d={path(TRAIL)} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 10" opacity=".95" />
          <path className="climbed" d={path(TRAIL.slice(0, Math.max(2, Math.min(score, 100) + 1)))} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <Flag station={70} name={copy.scene.station(7)} label={pr ? copy.scene.three : copy.scene.enough} reached={score >= 70} />
          {pr ? <Flag station={80} name={copy.scene.station(8)} label={copy.scene.one} reached={score >= 80} /> : null}
          <Tree x={30} y={216} s={1} /><Tree x={408} y={214} s={1.15} /><Tree x={372} y={222} s={0.7} />
          {stage ? Array.from({ length: 9 }, (_, i) => <ellipse key={i} className={`petal petal-${i % 3}`} cx={24 + i * 48} cy={20 + ((i * 37) % 60)} rx="5" ry="3.2" fill="#f6b9c0" />) : null}
        </g>
      </svg>
      <span className="climber" style={{ left: `${(x / 440) * 100}%`, top: `${(y / 236) * 100}%` }}><Moku mood={mood} /></span>
    </div>
  );
}
