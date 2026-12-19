import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/*
 * "One river, many claims": a scroll story drawn as an original isometric
 * river basin. Plan shapes are drawn on a flat 400×400 grid and projected with
 * one SVG matrix; upright objects (dam, towers, trees) use the same projection.
 */

const P = (u, v, h = 0) => [400 + 0.9 * (u - v), 90 + 0.42 * (u + v) - h];
const pts = (list) => list.map((p) => p.join(",")).join(" ");

const STEPS = [
  {
    key: "basin",
    tag: "The basin",
    title: (
      <>
        A river feeds a <em>basin.</em>
      </>
    ),
    text: "Rain and snowmelt fill a reservoir in the hills. The river carries that water down the valley to a wetland at the coast.",
  },
  {
    key: "farms",
    tag: "Food",
    title: (
      <>
        Farms draw <em>from it.</em>
      </>
    ),
    text: "Irrigation turns dry land green. Across the EU, agriculture is now the largest user of abstracted water: 33% on average in 2020–2024.",
    source: ["EEA, Water abstraction by sector (Nov 2026)", "https://www.eea.europa.eu/en/analysis/indicators/water-abstraction-by-source-and"],
  },
  {
    key: "energy",
    tag: "Energy",
    title: (
      <>
        Energy needs it <em>too.</em>
      </>
    ),
    text: "Power plants cool with river water, the dam generates hydropower and solar farms take land. Power-plant cooling takes 28% of EU water abstraction.",
    source: ["EEA, Water abstraction by sector (Nov 2026)", "https://www.eea.europa.eu/en/analysis/indicators/water-abstraction-by-source-and"],
  },
  {
    key: "nature",
    tag: "Ecosystems",
    title: (
      <>
        Nature comes <em>last in line.</em>
      </>
    ),
    text: "The wetland gets whatever is left. In Doñana, Santa Olalla, the park’s largest lagoon, dried out completely in 2022, 2023 and 2024.",
    source: ["Universidad Pablo de Olavide (Apr 2026)", "https://upo.es/upotec/contenidos/noticias/2026/apr/10/un-estudio-de-la-upo-confirma-la-transicion-de-la-/"],
  },
  {
    key: "drought",
    tag: "Climate",
    title: (
      <>
        Then a dry year <em>arrives.</em>
      </>
    ),
    text: "In August 2022, 47% of Europe was under drought warning. Crops, hydropower and power-plant cooling all lost out at the same time.",
    source: ["Toreti et al., JRC, Drought in Europe – August 2022", "https://publications.jrc.ec.europa.eu/repository/handle/JRC130493"],
  },
  {
    key: "gov",
    tag: "Governance",
    title: (
      <>
        Each claim is decided <em>separately.</em>
      </>
    ),
    text: "Farm ministries, energy regulators, basin authorities and nature law each govern one part of the same water. That gap is what this research studies.",
    cta: true,
  },
];

const FIELDS = [];
for (let c = 0; c < 3; c += 1) {
  for (let r = 0; r < 4; r += 1) FIELDS.push([22 + c * 40, 172 + r * 45, 34, 38]);
}

const SOLAR = [];
for (let c = 0; c < 4; c += 1) {
  for (let r = 0; r < 3; r += 1) SOLAR.push([252 + c * 22, 205 + r * 14, 18, 10]);
}

const TREES = [
  [30, 24, 1.1], [18, 70, 0.9], [96, 18, 1], [172, 34, 1.2], [196, 70, 0.9], [226, 40, 1],
  [58, 146, 0.8], [176, 196, 0.8], [232, 172, 0.9], [244, 300, 0.9], [268, 346, 0.8],
  [300, 382, 0.9], [392, 318, 0.9], [374, 290, 0.8], [150, 380, 0.8], [196, 360, 1],
  [372, 70, 1], [350, 40, 0.9], [388, 150, 0.8], [118, 140, 0.8],
].map(([u, v, s]) => ({ u, v, s }));

const REEDS = [[318, 330], [330, 392], [382, 370], [392, 340], [312, 362], [364, 320]];

const Tree = ({ u, v, s }) => {
  const [x, y] = P(u, v);
  const h = 26 * s;
  const w = 9 * s;
  return (
    <g className="tree">
      <ellipse cx={x} cy={y} rx={w * 0.9} ry={w * 0.4} className="tree__shadow" />
      <rect x={x - 1.2} y={y - 6} width={2.4} height={6} className="tree__trunk" />
      <path d={`M${x} ${y - h} L${x + w} ${y - 4} L${x - w} ${y - 4} Z`} className="tree__crown" />
      <path d={`M${x} ${y - h} L${x + w} ${y - 4} L${x} ${y - 4} Z`} className="tree__shade" />
    </g>
  );
};

// A label whose pin sits on a projected plan point
const Callout = ({ u, v, h = 0, dx, dy, text, color, delay }) => {
  const [x, y] = P(u, v, h);
  const lx = x + dx;
  const ly = y + dy;
  const w = text.length * 7.1 + 24;
  return (
    <g className="callout" style={{ "--d": `${delay}ms` }}>
      <line x1={x} y1={y} x2={lx} y2={ly} stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx={x} cy={y} r="4" fill={color} />
      <rect x={lx - w / 2} y={ly - 15} width={w} height={30} rx="15" fill="#fff" stroke={color} strokeWidth="1.5" />
      <text x={lx} y={ly + 4.5} textAnchor="middle" className="callout__text" fill={color}>
        {text}
      </text>
    </g>
  );
};

export const BasinFigure = ({ stage }) => {
  const flags = ["", "is-farms", "is-energy", "is-nature", "is-drought", "is-gov"]
    .slice(1, stage + 1)
    .join(" ");
  const tower = P(300, 104);
  const [tx, ty] = tower;
  const plantBox = [P(312, 122), P(336, 122), P(336, 140), P(312, 140)];
  const dam = [P(144, 70, 16), P(162, 118, 16), P(162, 118), P(144, 70)];
  const damTop = [P(144, 70, 16), P(150, 68, 16), P(168, 116, 16), P(162, 118, 16)];
  const pumps = [[150, 196], [150, 258], [150, 320]].map(([u, v]) => P(u, v));
  const birds = [P(352, 300, 70), P(330, 318, 92), P(372, 330, 82)];
  const glow = P(162, 104, 10);

  return (
    <svg viewBox="0 0 800 520" className={`basin ${flags}`} role="img" aria-label="Illustrated river basin: a reservoir, river, farms, a power plant, solar panels and a coastal wetland">
      <defs>
        <linearGradient id="bs-ground" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9c98a" />
          <stop offset="1" stopColor="#d7e3b4" />
        </linearGradient>
        <linearGradient id="bs-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b6fae" />
          <stop offset="1" stopColor="#4a95cf" />
        </linearGradient>
        <linearGradient id="bs-tower" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f1ede6" />
          <stop offset="0.6" stopColor="#d9d3c8" />
          <stop offset="1" stopColor="#bdb5a8" />
        </linearGradient>
        <radialGradient id="bs-sun">
          <stop offset="0" stopColor="#ffd36b" />
          <stop offset="0.55" stopColor="#f6b73c" />
          <stop offset="1" stopColor="#f6b73c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sun (drought) */}
      <g className="sun">
        <circle cx="690" cy="70" r="70" fill="url(#bs-sun)" opacity="0.55" />
        <circle cx="690" cy="70" r="30" fill="#f6b73c" />
      </g>

      {/* soft shadow and slab sides */}
      <ellipse cx="400" cy="470" rx="350" ry="36" className="slab-shadow" />
      <polygon points={pts([P(0, 400), P(400, 400), [400, P(400, 400)[1] + 28], [P(0, 400)[0], P(0, 400)[1] + 28]])} className="slab slab--l" />
      <polygon points={pts([P(400, 400), P(400, 0), [P(400, 0)[0], P(400, 0)[1] + 28], [400, P(400, 400)[1] + 28]])} className="slab slab--r" />

      {/* everything on the ground plane */}
      <g transform="matrix(0.9 0.42 -0.9 0.42 400 90)">
        <rect x="0" y="0" width="400" height="400" rx="14" fill="url(#bs-ground)" className="ground" />
        <path d="M0 14 Q0 0 14 0 L230 0 C200 60 120 90 60 150 C30 180 10 190 0 200 Z" className="hills" />
        <path className="reservoir" d="M36 52 C66 22 136 26 150 76 C158 102 140 126 108 128 C72 132 30 110 36 52 Z" />
        <path className="river river--bed" d="M152 96 C185 120 215 140 205 175 S180 230 215 262 S300 300 320 330 S340 350 348 352" />
        <path className="river river--flow" d="M152 96 C185 120 215 140 205 175 S180 230 215 262 S300 300 320 330 S340 350 348 352" />
        <g className="fields">
          {FIELDS.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx="2" className={`field field--${i % 3}`} />
          ))}
        </g>
        <g className="farm-only">
          <path className="pipe" d="M202 186 L150 200" />
          <path className="pipe" d="M196 240 L150 262" />
          <path className="pipe" d="M224 268 C200 300 170 316 150 322" />
        </g>
        <g className="energy-only">
          <rect x="272" y="92" width="74" height="56" rx="3" className="pad" />
          {SOLAR.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} className="solar" />
          ))}
          <path className="pipe pipe--energy" d="M203 150 L272 118" />
        </g>
        <ellipse cx="352" cy="356" rx="46" ry="36" className="wetland" />
        <ellipse cx="352" cy="356" rx="46" ry="36" className="wetland-edge" />
        <rect x="0" y="0" width="400" height="400" rx="14" className="dry" />
      </g>

      {/* dam and hydropower */}
      <polygon points={pts(dam)} className="dam" />
      <polygon points={pts(damTop)} className="dam-top" />
      <circle cx={glow[0]} cy={glow[1]} r="6" className="turbine" />

      {/* pumps */}
      <g className="farm-only">
        {pumps.map(([x, y], i) => (
          <g key={i} className="pump">
            <rect x={x - 2} y={y - 14} width="4" height="14" />
            <circle cx={x} cy={y - 16} r="4" />
          </g>
        ))}
      </g>

      {/* power plant */}
      <g className="energy-only plant">
        <polygon points={pts([plantBox[0].map((n, i) => (i === 1 ? n - 18 : n)), plantBox[1].map((n, i) => (i === 1 ? n - 18 : n)), plantBox[1], plantBox[0]])} className="plant__front" />
        <polygon points={pts([plantBox[1].map((n, i) => (i === 1 ? n - 18 : n)), plantBox[2].map((n, i) => (i === 1 ? n - 18 : n)), plantBox[2], plantBox[1]])} className="plant__side" />
        <path
          d={`M${tx - 24} ${ty} C${tx - 15} ${ty - 30} ${tx - 15} ${ty - 48} ${tx - 19} ${ty - 74} L${tx + 19} ${ty - 74} C${tx + 15} ${ty - 48} ${tx + 15} ${ty - 30} ${tx + 24} ${ty} Z`}
          fill="url(#bs-tower)"
        />
        <ellipse cx={tx} cy={ty - 74} rx="19" ry="5" fill="#a69e91" />
        <g className="steam">
          <circle cx={tx - 6} cy={ty - 90} r="14" />
          <circle cx={tx + 8} cy={ty - 104} r="17" />
          <circle cx={tx - 2} cy={ty - 124} r="20" />
        </g>
      </g>

      {/* trees, back to front */}
      {[...TREES].sort((a, b) => a.u + a.v - (b.u + b.v)).map((t, i) => (
        <Tree key={i} {...t} />
      ))}

      {/* reeds */}
      <g className="reeds">
        {REEDS.map(([u, v], i) => {
          const [x, y] = P(u, v);
          return (
            <g key={i}>
              <path d={`M${x} ${y} l-3 -14 M${x + 3} ${y} l1 -16 M${x + 6} ${y} l4 -12`} />
            </g>
          );
        })}
      </g>

      {/* birds */}
      <g className="birds">
        {birds.map(([x, y], i) => (
          <path key={i} className={`bird bird--${i}`} d={`M${x - 9} ${y - 3} Q${x - 4} ${y - 8} ${x} ${y} Q${x + 4} ${y - 8} ${x + 9} ${y - 3}`} />
        ))}
      </g>

      {/* governance */}
      <g className="gov-only">
        <Callout u={90} v={262} dx={-40} dy={-120} text="Regional farm policy" color="#4e8a3a" delay={0} />
        <Callout u={300} v={104} h={80} dx={60} dy={-40} text="Energy permits" color="#b87a06" delay={150} />
        <Callout u={96} v={76} dx={-10} dy={-70} text="River basin authority" color="#1f6fb2" delay={300} />
        <Callout u={352} v={356} dx={120} dy={20} text="EU nature law" color="#138a7e" delay={450} />
      </g>
    </svg>
  );
};

export const BasinStory = () => {
  const [stage, setStage] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setStage(Number(e.target.dataset.step));
        });
      },
      { rootMargin: window.innerWidth <= 980 ? "-62% 0px -30% 0px" : "-45% 0px -45% 0px", threshold: 0 }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="story" aria-labelledby="story-title">
      <div className="wrap story__head">
        <p className="eyebrow">The problem in one valley</p>
        <h2 id="story-title">
          One river, <em>many claims.</em>
        </h2>
        <p className="measure muted">Scroll to follow the water.</p>
      </div>
      <div className="story__grid">
        <div className="story__figure">
          <div className="story__sticky">
            <BasinFigure stage={stage} />
            <ol className="story__progress" aria-hidden="true">
              {STEPS.map((s, i) => (
                <li key={s.key} className={i <= stage ? "is-done" : ""} data-active={i === stage}>
                  <span>{s.tag}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="story__steps">
          {STEPS.map((s, i) => (
            <div
              key={s.key}
              className={`story__step${i === stage ? " is-active" : ""}`}
              data-step={i}
              ref={(el) => (refs.current[i] = el)}
            >
              <div className="story__card">
                <span className="story__tag">
                  {i + 1} · {s.tag}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.source && (
                  <p className="story__source">
                    Source:{" "}
                    <a href={s.source[1]} target="_blank" rel="noreferrer">
                      {s.source[0]}
                    </a>
                  </p>
                )}
                {s.cta && (
                  <div className="story__cta">
                    <Link to="/research" className="btn-ink">
                      How the research studies it
                    </Link>
                    <Link to="/challenges" className="btn-line">
                      See real cases
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
