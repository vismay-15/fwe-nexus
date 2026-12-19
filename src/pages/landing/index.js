import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SECTORS } from "../../components/NexusGlyph";
import { stakeholders, projects } from "../../data/stakeholders";
import { hotspots } from "../../data/challenges";
import { rows as changes } from "../../data/thenNow";
import { BasinStory } from "./BasinStory";
import { Layers } from "./Layers";
import { useInView, prefersReducedMotion } from "./useInView";
import "./style.css";
import "./story.css";

// Large labelled version of the map glyph: the five sectors around governance.
const NexusWheel = () => {
  const size = 420;
  const c = size / 2;
  const r = 150;
  const w = 46;
  const gap = 0.07;
  const step = (Math.PI * 2) / SECTORS.length;
  const start = -Math.PI / 2;
  const pt = (rad, a) => [c + rad * Math.cos(a), c + rad * Math.sin(a)];
  return (
    <svg viewBox={`-70 -30 ${size + 140} ${size + 60}`} className="wheel" role="img" aria-label="The five parts of the nexus around governance: water, energy, food, ecosystems and climate">
      {SECTORS.map((s, i) => {
        const a0 = start + i * step + gap / 2;
        const a1 = start + (i + 1) * step - gap / 2;
        const [x0, y0] = pt(r, a0);
        const [x1, y1] = pt(r, a1);
        const mid = (a0 + a1) / 2;
        const [lx, ly] = pt(r + 40, mid);
        const cos = Math.cos(mid);
        const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
        return (
          <g key={s.key} className="wheel__seg" style={{ "--i": i }}>
            <path d={`M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`} stroke={s.color} strokeWidth={w} fill="none" pathLength="1" className="wheel__arc" />
            <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" className="wheel__label">
              {s.label}
            </text>
          </g>
        );
      })}
      <circle cx={c} cy={c} r={92} fill="#1c2432" />
      <text x={c} y={c - 8} textAnchor="middle" className="wheel__core">
        Governance
      </text>
      <text x={c} y={c + 20} textAnchor="middle" className="wheel__core-sub">
        who decides,
      </text>
      <text x={c} y={c + 37} textAnchor="middle" className="wheel__core-sub">
        with what evidence
      </text>
    </svg>
  );
};

const DRIVERS = [
  {
    title: "Climate change and drought",
    text: "In August 2022, 47% of Europe was under drought warning and 17% under alert. The same drought cut crop yields, hydropower and power-plant cooling at once.",
    accent: "#7a5ba6",
  },
  {
    title: "The energy transition",
    text: "Solar, wind, grids and new industry compete for land and water. Energy prices pass straight into food through fertiliser, heating and transport.",
    accent: "#d9930f",
  },
  {
    title: "Food security and input prices",
    text: "Irrigation, fertiliser and processing tie food production to both water availability and energy costs.",
    accent: "#4e8a3a",
  },
  {
    title: "Digitalisation",
    text: "Sensors, metering and models make cross-sector effects visible, but data only helps when it is linked to who decides.",
    accent: "#1f6fb2",
  },
  {
    title: "Changing EU policy",
    text: "The Water Framework Directive, the Green Deal, the CAP and the 2025 European Water Resilience Strategy overlap, creating both openings and conflicting mandates.",
    accent: "#1c2432",
  },
];

const FINDINGS = [
  {
    title: "The gaps are between levels, not only between sectors",
    text: "In Spain, regional farming decisions around Doñana and the Mar Menor clashed with basin and EU water rules. In Germany, a water permit for the Grünheide gigafactory was ruled unlawful for lack of public involvement.",
  },
  {
    title: "Efficiency is not the same as using less",
    text: "More efficient irrigation can raise total water use when saved water irrigates new land. Funding for efficiency should be tied to basin-level limits.",
  },
  {
    title: "Participation works best before decisions are fixed",
    text: "Where affected groups were brought in late, ecosystem interests were defended through courts rather than through planning.",
  },
];

const TOPICS = [
  "Water scarcity",
  "Irrigation",
  "Hydropower",
  "Cooling water",
  "Wetlands",
  "Drought",
  "Fertiliser and energy prices",
  "Renewables and land",
  "River basin planning",
  "EU water policy",
  "Stakeholders",
  "Governance",
];

const CountUp = ({ to, run }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    if (prefersReducedMotion()) {
      setN(to);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return <>{n}</>;
};

const Stats = ({ countries }) => {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const items = [
    [stakeholders.length, "organisations mapped", `in ${countries} countries`],
    [projects.length, "shared EU projects", "linking them"],
    [hotspots.length, "conflict hotspots", "where sectors collide"],
    [changes.length, "developments tracked", "since the research"],
  ];
  return (
    <section className="stats" ref={ref} aria-label="The project in numbers">
      <div className="wrap stats__grid">
        {items.map(([n, l, sub]) => (
          <div key={l} className="stat">
            <span className="stat__n">
              <CountUp to={n} run={inView} />
            </span>
            <span className="stat__l">{l}</span>
            <span className="stat__sub">{sub}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

const FLOW = [
  ["Evidence", "What is happening?", "Data on water, energy and food under pressure.", "/challenges", "See the evidence"],
  ["Stakeholders", "Who decides?", `${stakeholders.length} organisations and the projects that link them.`, "/stakeholders", "Open the map"],
  ["Hotspots", "Where does it break?", `${hotspots.length} places where the sectors collided.`, "/challenges", "See the hotspots"],
  ["Then and now", "What has changed?", "Each finding checked against the latest evidence.", "/now", "See what changed"],
  ["Recommendations", "What should change?", "A framework and proposals for joined-up decisions.", "/research", "Read the research"],
];

const Flow = () => {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className={`section flow${inView ? " is-in" : ""}`} ref={ref}>
      <div className="wrap">
        <p className="eyebrow">How it fits together</p>
        <h2>
          From evidence <em>to policy.</em>
        </h2>
        <ol className="flow__list">
          {FLOW.map(([title, q, text, to, cta], i) => (
            <li key={title} className="flow__step" style={{ "--i": i }}>
              <span className="flow__num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p className="flow__q">{q}</p>
              <p className="flow__text">{text}</p>
              <Link to={to} className="flow__link">
                {cta} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export const Landing = () => {
  const countries = new Set(stakeholders.map((s) => s.countryCode)).size;
  return (
    <>
      <section className="hero hero--motion">
        <div className="wrap hero__grid">
          <div>
            <p className="eyebrow">Research project</p>
            <h1 className="hero__title">Water, energy and food are one system. <em>Their governance is not.</em></h1>
            <p className="lede measure">
              A research project on the drivers and institutions that shape how Europe manages the links between water,
              energy and food, and on what it would take to manage them together.
            </p>
            <div className="hero__actions">
              <Link to="/stakeholders" className="btn-ink">
                Explore the stakeholder map
              </Link>
              <Link to="/research" className="btn-line">
                Read about the research
              </Link>
            </div>
          </div>
          <NexusWheel />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[...TOPICS, ...TOPICS].map((t, i) => (
            <span key={i} className="marquee__item">
              <span className="marquee__dot" style={{ background: SECTORS[i % SECTORS.length].color }} />
              {t}
            </span>
          ))}
        </div>
      </div>

      <BasinStory />

      <Layers />

      <Stats countries={countries} />

      <Flow />

      <section className="section section--paper">
        <div className="wrap">
          <p className="eyebrow">Context</p>
          <h2>Why the nexus matters <em>now</em></h2>
          <p className="measure">
            No single resource is running out. The pressure comes from several changes hitting the same coupled
            systems at once, so a fix in one sector can shift cost or risk into another.
          </p>
          <div className="drivers">
            {DRIVERS.map((d) => (
              <div key={d.title} className="driver" style={{ "--accent": d.accent }}>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
            ))}
          </div>
          <p className="muted small mt-3 mb-0">
            Drought figures: Toreti et al. (2022), <i>Drought in Europe – August 2022</i>, European Commission Joint
            Research Centre.
          </p>
          <p className="mt-4 mb-0">
            <Link to="/challenges" className="btn-line">
              See the evidence and conflict hotspots
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap two-col">
          <div>
            <p className="eyebrow">Research questions</p>
            <h2>What the research <em>asks</em></h2>
            <p className="measure">
              The study compares how Spain and Germany govern the nexus. Spain faces chronic water scarcity and depends
              on irrigation; Germany is managing emerging drought alongside a fast energy transition in a federal
              system. Scotland, the Netherlands and Finland add three further approaches: a public water utility acting
              as an energy player, circular greenhouse horticulture and a national bioeconomy strategy.
            </p>
            <Link to="/research" className="btn-line">
              See the framework and case studies
            </Link>
          </div>
          <ol className="rq-list">
            <li>
              <b>Drivers.</b> What is reshaping how water, energy and food interact in Europe?
            </li>
            <li>
              <b>Governance.</b> How do institutions and stakeholder relationships enable or block integrated
              decisions?
            </li>
            <li>
              <b>Comparison.</b> What can be learned from Spain and Germany, and from Scotland, the Netherlands and
              Finland?
            </li>
            <li>
              <b>Evidence.</b> Which indicators and data arrangements are needed to put the nexus into practice?
            </li>
          </ol>
        </div>
      </section>

      <section className="section section--paper">
        <div className="wrap">
          <p className="eyebrow">Findings</p>
          <h2>Emerging <em>findings</em></h2>
          <div className="findings">
            {FINDINGS.map((f) => (
              <div key={f.title} className="finding">
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap map-teaser">
          <div>
            <p className="eyebrow">Stakeholder map</p>
            <h2>Map the people and organisations <em>behind the nexus</em></h2>
            <p className="measure">
              The stakeholder map profiles {stakeholders.length} organisations in {countries} countries: what each one
              works on, the projects it leads or joins, where its work is heading, and which of the others it works
              with through {projects.length} shared EU-funded projects.
            </p>
          </div>
          <Link to="/stakeholders" className="btn-ink">
            Open the stakeholder map
          </Link>
        </div>
      </section>
    </>
  );
};
