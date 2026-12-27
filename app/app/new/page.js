"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { THEMES } from "@/lib/labels";
import { Alert, Card, Field, FileField, PageHead, useForm } from "@/lib/ui";

const SPEAKER = [["speaker_name", "Speaker’s name"], ["speaker_phone", "Speaker’s phone number"], ["speaker_church", "Speaker’s church or district"],
  ["local_pastor_name", "Local pastor’s name"], ["local_pastor_phone", "Local pastor’s phone number"], ["service", "Service or event"]];

export default function NewRequest() {
  const { user, has } = useAuth(), router = useRouter();
  const units = user.positions.filter((p) => ["ministry_head", "hod"].includes(p.role));
  const types = [["letter", "Upload a sent letter"], ["speaker", "Speaker request"], ["poster_request", "Poster request"],
    ...(has("hod") ? [["treasury", "Treasury ticket"], ["poster_upload", "Upload a finished poster"]] : [])];
  const [type, setType] = useState("letter"), [v, , f] = useForm({ theme: "invitation", origin_unit: units[0]?.unit_id }), [extra, setExtra] = useState({});
  const [fileUrl, setFileUrl] = useState(""), [late, setLate] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [minDays, setMinDays] = useState(7);
  useEffect(() => { api("/api/org/").then((o) => setMinDays(o.settings?.poster?.min_days ?? 7)).catch(() => {}); }, []);
  const days = v.event_date ? Math.ceil((new Date(v.event_date) - new Date()) / 864e5) : null;
  const lateWarn = type === "poster_request" && days !== null && days < minDays;
  const nextMonth = v.event_date && new Date(v.event_date).getMonth() !== new Date().getMonth();
  const ex = (k) => ({ value: extra[k] ?? "", onChange: (e) => setExtra((p) => ({ ...p, [k]: e.target.value })) });

  async function send(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const body = { kind: type, origin_unit: Number(v.origin_unit), title: v.title, event_date: v.event_date || null, note: v.note || "", theme: type === "letter" ? v.theme : "general", file_url: fileUrl, extra, acknowledge_late: late };
    if (type === "speaker") body.title = body.title || `Speaker: ${extra.speaker_name || ""}`;
    try { const r = await api("/api/requests/", { method: "POST", body }); router.push(`/app/requests/${r.id}`); } catch (er) { setErr(er.message); }
    setBusy(false);
  }
  if (!units.length) return <Alert>Only ministry heads and heads of department can send requests.</Alert>;
  return (
    <>
      <PageHead title="New request" sub="It goes up the line automatically. You can follow where it is." />
      <div className="tabs">{types.map(([k, l]) => <button key={k} className={type === k ? "on" : ""} onClick={() => setType(k)}>{l}</button>)}</div>
      <form className="g2" onSubmit={send}>
        <Card>
          {err && <Alert tone="bad">{err}</Alert>}
          <Field label="Sending for"><select {...f("origin_unit")}>{units.map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_name}</option>)}</select></Field>
          {type === "letter" && <><Field label="Theme of the letter"><select {...f("theme")}>{THEMES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field><FileField label="The letter you already sent" onUrl={setFileUrl} accept="application/pdf,image/*" /></>}
          {type === "speaker" && SPEAKER.map(([k, l]) => <Field key={k} label={l}><input {...ex(k)} required /></Field>)}
          {type === "treasury" && <><Field label="Amount (KES)"><input type="number" min="1" {...ex("amount")} required /></Field><Field label="Date you need it"><input type="date" {...ex("date_needed")} required /></Field></>}
          {type === "poster_upload" && <FileField label="Finished poster" onUrl={setFileUrl} accept="image/*,application/pdf" />}
          <Field label={type === "treasury" ? "What the money is for" : type.startsWith("poster") ? "Event name" : "Subject"}><input {...f("title")} required={type !== "speaker"} /></Field>
          <Field label={type === "treasury" ? "Event date (optional)" : "Event date"}><input type="date" {...f("event_date")} required={type === "poster_request"} /></Field>
          {type === "poster_request" && <><Field label="Wording for the poster"><textarea rows={3} {...ex("wording")} /></Field><Field label="Venue and time"><input {...ex("venue")} /></Field></>}
          {type !== "treasury" && <Field label="Note to approvers (optional)"><textarea rows={3} {...f("note")} /></Field>}
          {lateWarn && <Alert>This event is {days < 0 ? "already past" : `${days} day${days === 1 ? "" : "s"} away`}. The poster may be delayed because of late submission. You can still send it.<label style={{ display: "block", marginTop: 8 }}><input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} /> I understand</label></Alert>}
          <div style={{ marginTop: 16 }}><button className="btn" disabled={busy || (lateWarn && !late)}>{busy ? "Sending…" : "Send for approval"}</button></div>
        </Card>
        <Card title="What will happen">
          <small>{type === "poster_request" ? "Multimedia designs it, the Elders’ Council approves it, then Communication receives it." : type === "poster_upload" ? "It goes straight to the Elders’ Council, then to Communication." : type === "speaker" ? "Your elder and the Council forward it. The Pastor approves." : "It goes to your head of department, then your elder in charge, then the Elders’ Council."}</small>
          {type === "letter" && v.theme === "support_member" && <p><b>Welfare is notified automatically.</b></p>}
          {type === "letter" && nextMonth && <p><b>The event is next month, so the Council may refer it to the Churchboard.</b></p>}
        </Card>
      </form>
    </>
  );
}
