"use client";
import { useEffect, useState } from "react";
import { api, list } from "@/lib/api";
import { Card, Chip, Loading, PageHead } from "@/lib/ui";

const MODE = { notify: "For your information", copy: "Copy for your records", action: "Needs your action" };

export default function Shared() {
  const [rows, setRows] = useState(null), [err, setErr] = useState("");
  const load = () => api("/api/deliveries/").then((d) => setRows(list(d))).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const ack = (id) => api(`/api/deliveries/${id}/acknowledge/`, { method: "POST" }).then(load).catch((e) => setErr(e.message));
  if (!rows) return <Loading error={err} />;
  return (
    <>
      <PageHead title="Shared with us" sub="Approved items other departments sent to you, for example posters for Communication." />
      <Card>
        {rows.length === 0 && <small>Nothing has been shared with you yet.</small>}
        {rows.map((d) => (
          <div className="row" key={d.id}>
            <div><b>{d.title}</b><small>From {d.from_unit}{d.event_date ? ` · Event ${d.event_date}` : ""}{d.reference ? ` · ${d.reference}` : ""}</small>
              <small>{MODE[d.mode]}{d.due_at ? ` · reply by ${new Date(d.due_at).toLocaleString()}` : ""}</small>
              {d.file_url && <a className="btn alt sm" style={{ marginTop: 6 }} href={d.file_url} target="_blank" rel="noreferrer">Open file</a>}</div>
            {d.mode === "action" && !d.acknowledged_at ? <button className="btn sm" onClick={() => ack(d.id)}>Acknowledge</button> : d.acknowledged_at ? <Chip tone="ok">Acknowledged</Chip> : null}
          </div>))}
      </Card>
    </>
  );
}
