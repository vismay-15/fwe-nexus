import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { rows, CHECKED, STATUS } from "../../data/thenNow";
import "./style.css";

const SCOPES = ["EU", "Spain", "Germany", "France"];
const THEMES = [
  ["data", "Data"],
  ["policy", "Policy"],
  ["hotspot", "Hotspots"],
];
const SECTOR_KEYS = ["water", "energy", "food", "ecosystems", "climate"];
const STATUS_ORDER = Object.keys(STATUS);

const Sources = ({ list }) =>
  list && list.length ? (
    <ul className="tn-sources">
      {list.map((s) => (
        <li key={s.url + s.label}>
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  ) : null;

const Badge = ({ status }) => (
  <span className="tn-badge" data-status={status}>
    <span aria-hidden="true">{STATUS[status].icon}</span> {STATUS[status].label}
  </span>
);

function toCsv(list) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Topic", "Scope", "Theme", "Sectors", "What we recorded", "Recorded as of", "Now", "Now as of", "Change", "Why", "Sources"];
  const body = list.map((r) =>
    [
      r.topic,
      r.scope.join("; "),
      r.theme,
      r.sectors.join("; "),
      r.then.text,
      r.then.date,
      r.now.text,
      r.now.date,
      STATUS[r.status].label,
      r.why,
      [...(r.then.sources || []), ...(r.now.sources || [])].map((s) => s.url).join(" "),
    ]
      .map(esc)
      .join(",")
  );
  return [head.map(esc).join(","), ...body].join("\n");
}

export const Now = () => {
  const [params, setParams] = useSearchParams();
  const [scope, setScope] = useState("all");
  const [theme, setTheme] = useState("all");
  const [sectors, setSectors] = useState([]);
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [sort, setSort] = useState({ key: "theme", dir: 1 });
  const [open, setOpen] = useState(() => new Set(params.get("row") ? [params.get("row")] : []));

  useEffect(() => {
    const id = params.get("row");
    if (id) {
      const el = document.getElementById(`tn-${id}`);
      if (el) el.scrollIntoView({ block: "center" });
    }
    // run once on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c = Object.fromEntries(STATUS_ORDER.map((k) => [k, 0]));
    rows.forEach((r) => (c[r.status] += 1));
    return c;
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (scope !== "all" && !r.scope.includes(scope)) return false;
      if (theme !== "all" && r.theme !== theme) return false;
      if (status !== "all" && r.status !== status) return false;
      if (onlyChanged && (r.status === "unchanged" || r.status === "awaiting")) return false;
      if (sectors.length && !sectors.some((s) => r.sectors.includes(s))) return false;
      if (q) {
        const hay = [r.topic, r.then.text, r.now.text, r.why, r.scope.join(" ")].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const themeRank = { data: 0, policy: 1, hotspot: 2 };
    const key = {
      theme: (r) => `${themeRank[r.theme]}-${r.order ?? 0}`,
      topic: (r) => r.topic.toLowerCase(),
      status: (r) => STATUS_ORDER.indexOf(r.status),
      date: (r) => r.now.sort || "",
    }[sort.key];
    return [...list].sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * sort.dir);
  }, [scope, theme, status, onlyChanged, sectors, query, sort]);

  const toggleRow = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleSector = (s) => setSectors((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const resetAll = () => {
    setScope("all");
    setTheme("all");
    setSectors([]);
    setStatus("all");
    setQuery("");
    setOnlyChanged(false);
    if (params.get("row")) setParams({});
  };

  const filtered = scope !== "all" || theme !== "all" || sectors.length || status !== "all" || query || onlyChanged;

  const sortBtn = (key, label) => {
    const active = sort.key === key;
    return (
      <button
        type="button"
        className={`tn-sort${active ? " is-active" : ""}`}
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))}
      >
        {label}
        <span aria-hidden="true">{active ? (sort.dir === 1 ? " ↑" : " ↓") : " ↕"}</span>
      </button>
    );
  };

  const ariaSort = (key) => (sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none");

  const download = () => {
    const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wef-nexus-then-and-now.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="now-page">
      <section className="section tn-intro">
        <div className="wrap measure">
          <p className="eyebrow">Update · {CHECKED}</p>
          <h1>
            Then and <em>now</em>
          </h1>
          <p className="lede">
            What this research recorded, set against the latest evidence. Each row compares a figure, policy or
            conflict from the research with where it stands today, and says whether things have moved in the right
            direction.
          </p>
          <p className="tn-method">
            “Improved” and “Worsened” are judged against the research’s aims: healthier water bodies, secure food and
            energy, and governance that joins the sectors up. Every row links to its sources for both dates. Last
            checked {CHECKED}.
          </p>
        </div>
      </section>

      <section className="section section--paper tn-main">
        <div className="wrap">
          <div className="tn-meter reveal" aria-hidden="true">
            {STATUS_ORDER.filter((k) => counts[k]).map((k, i) => (
              <span
                key={k}
                data-status={k}
                style={{ flexGrow: counts[k], "--i": i }}
                className={status === k ? "is-active" : status !== "all" ? "is-dim" : ""}
              />
            ))}
          </div>
          <div className="tn-summary" role="group" aria-label="Filter by change">
            {STATUS_ORDER.filter((k) => counts[k]).map((k) => (
              <button
                key={k}
                type="button"
                className={`tn-stat${status === k ? " is-active" : ""}`}
                data-status={k}
                aria-pressed={status === k}
                onClick={() => setStatus((s) => (s === k ? "all" : k))}
              >
                <span className="tn-stat__n">{counts[k]}</span>
                <span className="tn-stat__l">
                  <span aria-hidden="true">{STATUS[k].icon}</span> {STATUS[k].label}
                </span>
              </button>
            ))}
          </div>

          <div className="tn-filters">
            <div className="tn-filter">
              <span className="tn-filter__label" id="tn-scope">Where</span>
              <div className="tn-seg" role="group" aria-labelledby="tn-scope">
                {["all", ...SCOPES].map((s) => (
                  <button key={s} type="button" aria-pressed={scope === s} onClick={() => setScope(s)}>
                    {s === "all" ? "All" : s}
                  </button>
                ))}
              </div>
            </div>
            <div className="tn-filter">
              <span className="tn-filter__label" id="tn-theme">What</span>
              <div className="tn-seg" role="group" aria-labelledby="tn-theme">
                {[["all", "All"], ...THEMES].map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={theme === k} onClick={() => setTheme(k)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="tn-filter">
              <span className="tn-filter__label" id="tn-sector">Sector</span>
              <div className="tn-chips" role="group" aria-labelledby="tn-sector">
                {SECTOR_KEYS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="sector-chip tn-chip"
                    data-sector={s}
                    aria-pressed={sectors.includes(s)}
                    onClick={() => toggleSector(s)}
                  >
                    {s[0].toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="tn-filter tn-filter--row">
              <label className="tn-search">
                <span className="visually-hidden">Search the table</span>
                <input
                  type="search"
                  placeholder="Search, e.g. Doñana, irrigation, CAP"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <label className="tn-toggle">
                <input type="checkbox" checked={onlyChanged} onChange={(e) => setOnlyChanged(e.target.checked)} />
                Only rows that changed
              </label>
            </div>
          </div>

          <div className="tn-bar">
            <p className="tn-count" role="status">
              Showing {shown.length} of {rows.length}
              {filtered ? (
                <>
                  {" · "}
                  <button type="button" className="link-btn" onClick={resetAll}>
                    Clear filters
                  </button>
                </>
              ) : null}
            </p>
            <div className="tn-actions">
              <label className="tn-mobile-sort">
                <span>Sort</span>
                <select
                  value={`${sort.key}:${sort.dir}`}
                  onChange={(e) => {
                    const [key, dir] = e.target.value.split(":");
                    setSort({ key, dir: Number(dir) });
                  }}
                >
                  <option value="theme:1">Data, policy, hotspots</option>
                  <option value="status:1">Change</option>
                  <option value="date:-1">Most recent first</option>
                  <option value="topic:1">Topic A–Z</option>
                </select>
              </label>
              <button type="button" className="link-btn" onClick={() => setOpen(new Set(shown.map((r) => r.id)))}>
                Expand all
              </button>
              <button type="button" className="link-btn" onClick={() => setOpen(new Set())}>
                Collapse all
              </button>
              <button type="button" className="btn-line tn-csv" onClick={download}>
                Download CSV
              </button>
            </div>
          </div>

          <div className="tn-table-wrap">
            <table className="tn-table">
              <caption className="visually-hidden">
                What the research recorded compared with the situation in {CHECKED}
              </caption>
              <thead>
                <tr>
                  <th scope="col" aria-sort={ariaSort("topic")} className="tn-col-topic">
                    {sortBtn("topic", "Topic")}
                  </th>
                  <th scope="col" className="tn-col-then">
                    What we recorded
                  </th>
                  <th scope="col" aria-sort={ariaSort("date")} className="tn-col-now">
                    {sortBtn("date", "Now")}
                  </th>
                  <th scope="col" aria-sort={ariaSort("status")} className="tn-col-status">
                    {sortBtn("status", "Change")}
                  </th>
                </tr>
              </thead>
              {shown.map((r) => {
                const isOpen = open.has(r.id);
                return (
                  <tbody key={r.id} id={`tn-${r.id}`} className={`tn-row${isOpen ? " is-open" : ""}`} data-status={r.status}>
                    <tr className="tn-main-row">
                      <th scope="row" className="tn-col-topic">
                        <button
                          type="button"
                          className="tn-expand"
                          aria-expanded={isOpen}
                          aria-controls={`tn-d-${r.id}`}
                          onClick={() => toggleRow(r.id)}
                        >
                          <span className="tn-caret" aria-hidden="true" />
                          <span className="tn-topic">{r.topic}</span>
                        </button>
                        <span className="tn-meta">
                          <span className="tn-theme">{THEMES.find((t) => t[0] === r.theme)[1]}</span>
                          {r.scope.map((s) => (
                            <span key={s} className="tn-scope">
                              {s}
                            </span>
                          ))}
                          <span className="tn-dots" aria-label={`Sectors: ${r.sectors.join(", ")}`}>
                            {r.sectors.map((s) => (
                              <span key={s} className="tn-dot" data-sector={s} />
                            ))}
                          </span>
                        </span>
                      </th>
                      <td className="tn-col-then" data-label="What we recorded">
                        <span className="tn-date">{r.then.date}</span>
                        {r.then.short || r.then.text}
                      </td>
                      <td className="tn-col-now" data-label="Now">
                        <span className="tn-date">{r.now.date}</span>
                        {r.now.short || r.now.text}
                      </td>
                      <td className="tn-col-status" data-label="Change">
                        <Badge status={r.status} />
                      </td>
                    </tr>
                    <tr className="tn-detail-row" id={`tn-d-${r.id}`} hidden={!isOpen}>
                      <td colSpan={4}>
                        <div className="tn-detail">
                          <div>
                            <h3>What we recorded · {r.then.date}</h3>
                            <p>{r.then.text}</p>
                            {r.then.sources && r.then.sources.length ? (
                              <Sources list={r.then.sources} />
                            ) : (
                              <p className="tn-ref">
                                <Link to="/research">See the research</Link>
                              </p>
                            )}
                          </div>
                          <div>
                            <h3>Now · {r.now.date}</h3>
                            <p>{r.now.text}</p>
                            <Sources list={r.now.sources} />
                          </div>
                          <div className="tn-why">
                            <Badge status={r.status} />
                            <p>{r.why}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                );
              })}
            </table>
            {shown.length === 0 && (
              <p className="tn-empty">
                No rows match these filters.{" "}
                <button type="button" className="link-btn" onClick={resetAll}>
                  Clear filters
                </button>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
