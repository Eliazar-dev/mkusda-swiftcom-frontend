"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, list } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Loading, PageHead, RequestRow, Stat } from "@/lib/ui";
import { KIND } from "@/lib/labels";

export default function Dashboard() {
  const { user, has } = useAuth(), router = useRouter();
  const [rows, setRows] = useState(null), [err, setErr] = useState(""), [kind, setKind] = useState("");
  const onlyPatron = user.roles.length === 1 && has("patron");
  useEffect(() => { if (onlyPatron) router.replace("/app/reports"); else api("/api/requests/").then((d) => setRows(list(d))).catch((e) => setErr(e.message)); }, [onlyPatron, router]);
  if (!rows) return <Loading error={err} />;
  const mine = rows.filter((r) => r.can_act), shown = rows.filter((r) => !kind || r.kind === kind);
  const n = (f) => rows.filter(f).length;
  const unit = user.positions[0];
  return (
    <>
      <PageHead title={unit?.unit_name || "Your desk"} sub={user.positions.map((p) => p.title).join(" · ")}>
        {has("ministry_head", "hod") && <Link className="btn" href="/app/new">+ New request</Link>}
      </PageHead>
      {mine.length > 0 && <Alert>{mine.length} {mine.length === 1 ? "request needs" : "requests need"} your decision. If it waits too long it moves up.</Alert>}
      <div className="stats">
        <Stat n={n((r) => r.status === "pending" || r.status === "changes")} label="Pending" />
        <Stat n={n((r) => r.status === "approved")} label="Approved" tone="ok" />
        <Stat n={n((r) => r.status === "rejected")} label="Rejected" tone="bad" />
        <Stat n={n((r) => r.status === "referred")} label="Referred to Churchboard" tone="info" />
      </div>
      {mine.length > 0 && <Card title="Needs your decision">{mine.map((r) => <RequestRow key={r.id} r={r} />)}</Card>}
      <Card title="All requests">
        <select style={{ maxWidth: 220, marginBottom: 8 }} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Filter by type">
          <option value="">All types</option>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {shown.length === 0 && <small>Nothing here yet.</small>}
        {shown.map((r) => <RequestRow key={r.id} r={r} />)}
      </Card>
    </>
  );
}
