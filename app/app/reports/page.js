"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Legend, Loading, PageHead, Pie } from "@/lib/ui";

export default function Reports() {
  const { has } = useAuth(), [period, setPeriod] = useState(has("pastor", "patron") ? "month" : "week");
  const [d, setD] = useState(null), [err, setErr] = useState("");
  useEffect(() => { setD(null); setErr(""); api(`/api/reports/?period=${period}`).then(setD).catch((e) => setErr(e.message)); }, [period]);
  const p = (c) => [c.approved, c.rejected, c.pending + c.referred];
  const rank = (t, x, s) => <Card><small>{t}</small><h3 style={{ margin: "4px 0 2px" }}>{x || "No data yet"}</h3><small>{s}</small></Card>;
  return (
    <>
      <PageHead title={period === "month" ? "Monthly report" : "Weekly report"} sub={d && `${d.period.start} to ${d.period.end}`}>
        <div className="tabs" style={{ margin: 0 }}><button className={period === "week" ? "on" : ""} onClick={() => setPeriod("week")}>Weekly</button><button className={period === "month" ? "on" : ""} onClick={() => setPeriod("month")}>Monthly</button></div>
      </PageHead>
      {err && <Alert tone="bad">{err}</Alert>}
      {!d && !err && <Loading />}
      {d && (<>
        <Card title="All requests"><div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
          <Pie a={d.overall.approved} r={d.overall.rejected} p={d.overall.pending + d.overall.referred} size={150} />
          <div><b style={{ font: "700 30px Georgia,serif" }}>{d.overall.total}</b><small>requests in this period</small><div style={{ marginTop: 10 }}><Legend /></div></div></div></Card>
        <div className="g3">
          {rank("Most active department", d.most_active_department?.name, d.most_active_department && `${d.most_active_department.requests} requests`)}
          {rank("Most dormant department", d.most_dormant_department?.name, d.most_dormant_department && `${d.most_dormant_department.requests} requests`)}
          {rank("Most timely elder", d.most_timely_elder?.name, d.most_timely_elder && `${d.most_timely_elder.on_time_pct}% on time`)}
          {rank("Slowest elder", d.slowest_elder?.name, d.slowest_elder && `${d.slowest_elder.on_time_pct}% on time`)}
        </div>
        <Card title="Each elder" className="mt"><div className="g3">{d.elders.map((e) => { const [a, r, q] = p(e.counts); return (
          <div key={e.unit_id} style={{ display: "flex", gap: 12, alignItems: "center" }}><Pie a={a} r={r} p={q} size={70} /><div><b>{e.name}</b><small>{e.on_time_pct == null ? "No timed requests" : `${e.on_time_pct}% on time`}{e.avg_response_minutes != null && ` · avg ${e.avg_response_minutes} min`}</small></div></div>); })}</div>
          <p style={{ marginBottom: 0 }}><Legend /></p></Card>
      </>)}
    </>
  );
}
