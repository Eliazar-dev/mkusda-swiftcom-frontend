"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, openStamped } from "@/lib/api";
import { ACTION, EVENT, KIND, LEVEL } from "@/lib/labels";
import { Alert, Card, Chip, FileField, Field, Loading, Timer } from "@/lib/ui";

const TONE = { approve: "ok", reject: "bad", send_back: "alt", request_changes: "alt", forward: "", refer_churchboard: "", upload: "ok" };

export default function RequestPage() {
  const { id } = useParams();
  const [r, setR] = useState(null), [err, setErr] = useState(""), [note, setNote] = useState(""), [file, setFile] = useState(""), [busy, setBusy] = useState(false);
  const load = () => api(`/api/requests/${id}/`).then(setR).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]);
  if (!r) return <Loading error={err} />;

  async function run(path, body) {
    setBusy(true); setErr("");
    try { setR(await api(`/api/requests/${id}/${path}/`, { method: "POST", body })); setNote(""); setFile(""); } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  const x = r.extra || {}, label = (a) => (a === "reject" && r.kind === "speaker" ? "Decline" : ACTION[a]);
  return (
    <>
      <p><Link href="/app" style={{ color: "var(--btn)", fontWeight: 600 }}>← Back to desk</Link></p>
      {err && <Alert tone="bad">{err}</Alert>}
      <div className="g2">
        <div>
          <Card>
            <h2>{r.title}</h2>
            <p style={{ margin: "8px 0" }}><Chip status={r.status} /> <span className="chip info">{KIND[r.kind]}</span> {r.event_date && <span className="chip info">Event {r.event_date}</span>} {x.late && <span className="chip warn">Late request</span>} {r.needs_churchboard && <span className="chip info">Event next month</span>}</p>
            <small>From {r.origin_name}{r.status === "pending" ? ` · now with ${LEVEL[r.level]}` : ""}</small>
            <Timer start={r.level_started_at} due={r.due_at} />
            {r.note && <p style={{ whiteSpace: "pre-wrap" }}>{r.note}</p>}
            {r.kind === "speaker" && <table><tbody>{[["Speaker", x.speaker_name], ["Phone", x.speaker_phone], ["Church", x.speaker_church], ["Local pastor", x.local_pastor_name], ["Local pastor’s phone", x.local_pastor_phone], ["Service", x.service]].map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>}
            {r.kind === "treasury" && <p><b>KES {Number(x.amount).toLocaleString()}</b> needed by {x.date_needed}</p>}
            {r.file_url && <p><a className="btn alt sm" href={r.file_url} target="_blank" rel="noreferrer">Open attached file</a></p>}
            {r.status === "approved" && <p><b>{r.reference}</b><small>Approved by {r.approved_by_name}{r.approved_by_title ? `, ${r.approved_by_title}` : ""}</small><button className="btn sm" style={{ marginTop: 8 }} onClick={() => openStamped(r.id).catch((e) => setErr(e.message))}>Open stamped letter (PDF)</button></p>}
          </Card>
          {r.allowed_actions.length > 0 && (
            <Card title="Your decision">
              {r.allowed_actions.includes("upload") && <FileField label="Poster file" onUrl={setFile} accept="image/*,application/pdf" />}
              <Field label="Comment (optional)"><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
              <div className="acts" style={{ marginTop: 12 }}>
                {r.allowed_actions.map((a) => <button key={a} disabled={busy || (a === "upload" && !file)} className={`btn ${TONE[a]}`} onClick={() => run("act", { action: a, note, file_url: file })}>{label(a)}</button>)}
              </div>
            </Card>
          )}
          {r.is_mine && r.status === "changes" && <Card title="Sent back to you"><button className="btn" disabled={busy} onClick={() => run("resubmit", {})}>Send again</button></Card>}
        </div>
        <Card title="Where it has been">
          <ul className="tl">{r.events.map((e, i) => <li key={i}><b>{EVENT[e.action] || e.action}</b><small>{e.actor} · {new Date(e.created_at).toLocaleString()}</small>{e.note && <small>“{e.note}”</small>}</li>)}</ul>
        </Card>
      </div>
    </>
  );
}
