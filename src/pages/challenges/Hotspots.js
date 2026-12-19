import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { feature } from "topojson-client";
import { hotspots } from "../../data/challenges";
import { rows as changes, STATUS } from "../../data/thenNow";
import { SECTORS } from "../../components/NexusGlyph";

const sectorColor = Object.fromEntries(SECTORS.map((s) => [s.key, s.color]));

// Simple equirectangular view of western Europe
const W = 0, E = 21, N = 56, S = 35.2;
const K = 20;
const COS = Math.cos((46 * Math.PI) / 180);
const VW = (E - W + 11) * K * COS;
const VH = (N - S) * K;
const px = (lon, lat) => [(lon + 11) * K * COS, (N - lat) * K];

function ringPath(ring) {
  let d = "";
  ring.forEach(([lon, lat], i) => {
    const [x, y] = px(lon, lat);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return d + "Z";
}

function inView(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
  return polys.some((p) => p[0].some(([lon, lat]) => lon > -14 && lon < 26 && lat > 32 && lat < 60));
}

function geomPath(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  return polys
    .filter((p) => p[0].some(([lon, lat]) => lon > -14 && lon < 26 && lat > 32 && lat < 60))
    .map((p) => p.map(ringPath).join(""))
    .join("");
}

const FOCUS = new Set(["Spain", "Germany", "France"]);
const SHORT = { donana: "Doñana", "mar-menor": "Mar Menor", grunheide: "Grünheide", "tagus-segura": "Tagus–Segura", "sainte-soline": "Sainte-Soline" };

export const HotspotExplorer = () => {
  const [countries, setCountries] = useState(null);
  const [active, setActive] = useState(hotspots[0].id);

  useEffect(() => {
    let live = true;
    import("world-atlas/countries-50m.json").then((mod) => {
      const world = mod.default || mod;
      const fc = feature(world, world.objects.countries);
      const list = fc.features
        .filter((f) => f.geometry && inView(f.geometry))
        .map((f) => ({ name: f.properties?.name, d: geomPath(f.geometry) }));
      if (live) setCountries(list);
    });
    return () => {
      live = false;
    };
  }, []);

  const h = hotspots.find((x) => x.id === active);
  const change = useMemo(() => changes.find((r) => r.id === active), [active]);

  return (
    <div className="hx">
      <div className="hx__map reveal">
        <svg viewBox={`0 0 ${VW.toFixed(0)} ${VH}`} role="img" aria-label="Map of western Europe with the five conflict hotspots">
          <rect width="100%" height="100%" className="hx__sea" />
          {countries ? (
            countries.map((c) => <path key={c.name} d={c.d} className={`hx__land${FOCUS.has(c.name) ? " is-focus" : ""}`} />)
          ) : (
            <text x={VW / 2} y={VH / 2} textAnchor="middle" className="hx__loading">
              Loading map…
            </text>
          )}
          {hotspots.map((x, i) => {
            const [cx, cy] = px(x.coords[1], x.coords[0]);
            const on = x.id === active;
            return (
              <g
                key={x.id}
                className={`hx__pin${on ? " is-on" : ""}`}
                transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}
                style={{ "--i": i }}
                role="button"
                tabIndex={0}
                aria-label={x.name}
                aria-pressed={on}
                onClick={() => setActive(x.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setActive(x.id))}
              >
                <circle r="16" className="hx__pulse" />
                <circle r="9" className="hx__dot" />
                <text y="-16" textAnchor="middle" className="hx__label">
                  {SHORT[x.id] || x.name}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="hx__credit">Map outlines: Natural Earth (public domain).</p>
      </div>

      <div className="hx__side">
        <div className="hx__chips" role="tablist" aria-label="Hotspots">
          {hotspots.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}>
              {x.name}
            </button>
          ))}
        </div>
        <article key={h.id} className="hx__card" role="tabpanel">
          <p className="hx__meta">
            {h.place} · {h.years}
          </p>
          <h3>{h.name}</h3>
          <div className="hx__sectors">
            {h.sectors.map((s) => (
              <span key={s} className="sector-chip" data-sector={s} style={{ "--chip": sectorColor[s] }}>
                {s[0].toUpperCase() + s.slice(1)}
              </span>
            ))}
          </div>
          <p>{h.summary}</p>
          <p className="hx__gap">
            <b>Governance gap:</b> {h.gap}
          </p>
          {change && (
            <Link to={`/now?row=${change.id}`} className="hx__now" data-status={change.status}>
              <span className="hx__now-label">
                {STATUS[change.status].icon} Since then · {change.now.date}
              </span>
              <span>{change.now.short}</span>
              <span className="hx__now-more">See what changed →</span>
            </Link>
          )}
          <p className="hx__links">
            <Link to={`/stakeholders?hotspot=${h.id}`}>Show on the stakeholder map</Link>
            {" · Sources: "}
            {h.sources.map((s, i) => (
              <React.Fragment key={s.url}>
                {i > 0 && ", "}
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </React.Fragment>
            ))}
          </p>
        </article>
      </div>
    </div>
  );
};
