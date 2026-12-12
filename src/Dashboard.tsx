import { useMemo, useState } from "react";
import type { ObservationEvent } from "./domain/observation-event";

type Props = { events: ObservationEvent[] };
type TimeRange = "7 days" | "30 days" | "90 days" | "All time";

const day = 86_400_000;
const dateLabel = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
const unique = (events: ObservationEvent[], key: "area" | "requirement" | "jobRole" | "uniformType") => [...new Set(events.map((event) => event[key]))].sort();

export function Dashboard({ events }: Props) {
  const [range, setRange] = useState<TimeRange>("7 days");
  const [area, setArea] = useState("All areas");
  const [requirement, setRequirement] = useState("All requirements");
  const [jobRole, setJobRole] = useState("All roles");
  const [uniformType, setUniformType] = useState("All uniform types");

  const filtered = useMemo(() => {
    const cutoff = range === "All time" ? 0 : Date.now() - Number.parseInt(range, 10) * day;
    return events.filter((event) => Date.parse(event.happenedAt) >= cutoff &&
      (area === "All areas" || event.area === area) &&
      (requirement === "All requirements" || event.requirement === requirement) &&
      (jobRole === "All roles" || event.jobRole === jobRole) &&
      (uniformType === "All uniform types" || event.uniformType === uniformType));
  }, [events, range, area, requirement, jobRole, uniformType]);

  const counts = {
    compliant: filtered.filter((event) => event.currentLabel === "Compliant").length,
    nonCompliant: filtered.filter((event) => event.currentLabel === "Non-compliant").length,
    uncertain: filtered.filter((event) => event.currentLabel === "Uncertain").length,
  };
  const assessed = counts.compliant + counts.nonCompliant;
  const rate = assessed ? Math.round(counts.compliant / assessed * 100) : null;
  const rows = new Map<string, { compliant: number; nonCompliant: number; uncertain: number }>();
  for (const event of filtered) {
    const key = new Date(event.happenedAt).toISOString().slice(0, 10);
    const row = rows.get(key) ?? { compliant: 0, nonCompliant: 0, uncertain: 0 };
    row[event.currentLabel === "Compliant" ? "compliant" : event.currentLabel === "Non-compliant" ? "nonCompliant" : "uncertain"] += 1;
    rows.set(key, row);
  }

  return <div className="page-content dashboard-page">
    <div className="page-heading"><div><div className="eyebrow">KITCHEN COMPLIANCE</div><h1>Dashboard</h1><p className="page-subtitle">Statistics from saved Observation Events. Corrected labels are included.</p></div></div>
    <section className="dashboard-filters" aria-label="Dashboard filters">
      <label>Time range<select aria-label="Time range" value={range} onChange={(event) => setRange(event.target.value as TimeRange)}><option>7 days</option><option>30 days</option><option>90 days</option><option>All time</option></select></label>
      <label>Kitchen Area<select aria-label="Kitchen Area" value={area} onChange={(event) => setArea(event.target.value)}><option>All areas</option>{unique(events, "area").map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Requirement<select aria-label="Requirement" value={requirement} onChange={(event) => setRequirement(event.target.value)}><option>All requirements</option>{unique(events, "requirement").map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Job Role<select aria-label="Job Role" value={jobRole} onChange={(event) => setJobRole(event.target.value)}><option>All roles</option>{unique(events, "jobRole").map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Uniform Type<select aria-label="Uniform Type" value={uniformType} onChange={(event) => setUniformType(event.target.value)}><option>All uniform types</option>{unique(events, "uniformType").map((value) => <option key={value}>{value}</option>)}</select></label>
    </section>
    <section className="dashboard-statistics" aria-label="Dashboard statistics">
      <article><span>Total events</span><strong>{filtered.length}</strong></article>
      <article><span>Compliant</span><strong className="stat-compliant">{counts.compliant}</strong></article>
      <article><span>Non-compliant</span><strong className="stat-noncompliant">{counts.nonCompliant}</strong></article>
      <article><span>Uncertain</span><strong className="stat-uncertain">{counts.uncertain}</strong></article>
      <article><span>Compliance rate</span><strong>{rate === null ? "—" : `${rate}%`}</strong><small>Among compliant and non-compliant events</small></article>
    </section>
    <section className="dashboard-trend" aria-labelledby="trend-heading">
      <div className="camera-section-heading"><div><h2 id="trend-heading">Compliance over time</h2><p>Daily event counts use the saved label; uncertain events have no compliance rate.</p></div></div>
      {rows.size ? <div className="table-scroll-region"><table className="dashboard-table"><thead><tr><th>Date</th><th>Compliant</th><th>Non-compliant</th><th>Uncertain</th><th>Compliance rate</th></tr></thead><tbody>{[...rows.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([date, values]) => { const determinate = values.compliant + values.nonCompliant; return <tr key={date}><th scope="row">{dateLabel(`${date}T12:00:00`)}</th><td>{values.compliant}</td><td>{values.nonCompliant}</td><td>{values.uncertain}</td><td>{determinate ? `${Math.round(values.compliant / determinate * 100)}%` : "—"}</td></tr>; })}</tbody></table></div> : <p className="dashboard-empty">No Observation Events match these filters.</p>}
    </section>
  </div>;
}
