import React, { useState } from "react";
import { useInView } from "./useInView";

// Six layers of one system, drawn as isometric sheets that separate on view.
const LAYERS = [
  {
    key: "governance",
    label: "Governance",
    color: "#1c2432",
    pattern: "gov",
    text: "Who decides, with what evidence. The layer that joins the other five together, or fails to.",
    ask: "Are mandates, data and timing aligned across sectors and levels?",
  },
  {
    key: "energy",
    label: "Energy",
    color: "#d9930f",
    pattern: "stripes",
    text: "Cooling water, hydropower, bioenergy and new industry compete for water and land.",
    ask: "Do energy permits account for water and food impacts?",
  },
  {
    key: "food",
    label: "Food",
    color: "#4e8a3a",
    pattern: "fields",
    text: "Irrigation, fertiliser and processing tie food production to both water and energy costs.",
    ask: "Are irrigation gains tied to basin-level water limits?",
  },
  {
    key: "ecosystems",
    label: "Ecosystems",
    color: "#138a7e",
    pattern: "dots",
    text: "Wetlands, rivers and aquifers need their own share: ecological flows and restoration law protect it.",
    ask: "Is nature’s share set before water is allocated, or after?",
  },
  {
    key: "water",
    label: "Water",
    color: "#1f6fb2",
    pattern: "waves",
    text: "Rivers, aquifers and reservoirs are the shared base. Basin plans and abstraction rules decide who gets what.",
    ask: "Who holds the right to say how much each user can take?",
  },
  {
    key: "climate",
    label: "Climate",
    color: "#7a5ba6",
    pattern: "contours",
    text: "Drought and heat set how much water there is, and when. They hit every layer above at once.",
    ask: "Do plans prepare for the dry year, not the average one?",
  },
];

const Sheet = ({ layer, i, count, open, active, onPick }) => {
  // stack from the bottom (climate) to the top (governance)
  const fromBottom = count - 1 - i;
  const gap = open ? 46 : 12;
  const y = 250 - fromBottom * gap;
  const id = `ly-${layer.key}`;
  const diamond = `0,${-70} 150,0 0,70 -150,0`;
  return (
    <g
      className={`sheet${active ? " is-active" : ""}`}
      style={{ transform: `translate(230px, ${y}px)`, transitionDelay: `${fromBottom * 70}ms` }}
      onMouseEnter={() => onPick(layer.key)}
      onClick={() => onPick(layer.key)}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <polygon points={diamond} />
        </clipPath>
      </defs>
      <polygon points={`-150,0 0,70 0,78 -150,8`} fill={layer.color} opacity="0.55" />
      <polygon points={`0,70 150,0 150,8 0,78`} fill={layer.color} opacity="0.75" />
      <polygon points={diamond} fill="#fff" />
      <polygon points={diamond} fill={layer.color} opacity="0.16" />
      <g clipPath={`url(#${id}-clip)`} stroke={layer.color} fill="none" strokeWidth="1.4" opacity="0.75">
        {layer.pattern === "waves" &&
          [-50, -30, -10, 10, 30, 50].map((d) => (
            <path key={d} d={`M-150 ${d} q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} />
          ))}
        {layer.pattern === "stripes" && [-120, -80, -40, 0, 40, 80, 120].map((d) => <path key={d} d={`M${d - 60} -70 l120 140`} />)}
        {layer.pattern === "fields" &&
          [-90, -45, 0, 45, 90].map((d) => (
            <g key={d}>
              <path d={`M${d - 75} ${-35} l150 70`} />
              <path d={`M${d + 75} ${-35} l-150 70`} />
            </g>
          ))}
        {layer.pattern === "dots" &&
          [-100, -60, -20, 20, 60, 100].map((x) =>
            [-30, 0, 30].map((yy) => <circle key={`${x}${yy}`} cx={x} cy={yy} r="3.5" fill={layer.color} stroke="none" />)
          )}
        {layer.pattern === "contours" &&
          [20, 40, 60, 80].map((r) => <ellipse key={r} cx="-20" cy="5" rx={r * 1.6} ry={r * 0.75} />)}
        {layer.pattern === "gov" && (
          <g>
            <circle cx="-60" cy="0" r="7" fill={layer.color} />
            <circle cx="0" cy="-30" r="7" fill={layer.color} />
            <circle cx="60" cy="0" r="7" fill={layer.color} />
            <circle cx="0" cy="30" r="7" fill={layer.color} />
            <path d="M-60 0 L0 -30 L60 0 L0 30 Z M-60 0 L60 0" strokeDasharray="4 4" />
          </g>
        )}
      </g>
      <polygon points={diamond} fill="none" stroke={layer.color} strokeWidth={active ? 2.5 : 1.2} />
    </g>
  );
};

export const Layers = () => {
  const [ref, open] = useInView({ threshold: 0.35 });
  const [active, setActive] = useState("governance");
  const current = LAYERS.find((l) => l.key === active);
  return (
    <section className="section section--paper layers" ref={ref}>
      <div className="wrap">
        <div className="layers__head">
          <p className="eyebrow">How the research looks at it</p>
          <h2>
            Six layers, <em>one system.</em>
          </h2>
          <p className="measure">
            Most policy looks at one layer at a time. This research reads them together, because a decision in one
            layer moves water, cost or risk into another.
          </p>
        </div>
        <div className={`layers__grid${open ? " is-open" : ""}`}>
          <svg viewBox="0 0 460 420" className="layers__svg" role="img" aria-label="Six stacked layers: climate, water, ecosystems, food, energy and governance">
            {[...LAYERS].reverse().map((l) => {
              const i = LAYERS.indexOf(l);
              return (
                <Sheet key={l.key} layer={l} i={i} count={LAYERS.length} open={open} active={active === l.key} onPick={setActive} />
              );
            })}
          </svg>
          <div className="layers__side">
            <ol className="layers__list" role="tablist" aria-label="Layers">
              {LAYERS.map((l, i) => (
                <li key={l.key}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active === l.key}
                    className={active === l.key ? "is-active" : ""}
                    style={{ "--c": l.color }}
                    onClick={() => setActive(l.key)}
                    onMouseEnter={() => setActive(l.key)}
                    onFocus={() => setActive(l.key)}
                  >
                    <span className="layers__num">{String(LAYERS.length - i).padStart(2, "0")}</span>
                    {l.label}
                  </button>
                </li>
              ))}
            </ol>
            <div className="layers__panel" role="tabpanel" style={{ "--c": current.color }}>
              <h3>{current.label}</h3>
              <p>{current.text}</p>
              <p className="layers__ask">
                <span>The research asks</span>
                {current.ask}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
