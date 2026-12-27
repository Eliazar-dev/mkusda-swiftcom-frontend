"use client";
import { useEffect, useState } from "react";
import { api, list } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Field, FileField, Loading, PageHead } from "@/lib/ui";

const TABS = [["org", "Organisation"], ["units", "Departments and ministries"], ["people", "People and positions"], ["loops", "Loop rules"]];
const KINDS = [["department", "Department"], ["ministry", "Ministry"], ["elder_desk", "Elder desk"]];
const ROLE = { admin: "Administrator", ministry_head: "Ministry head", hod: "Head of department", elder: "Elder in charge", council_member: "Council member", pastor: "Pastor", patron: "Patron" };

export default function Admin() {
  const { has } = useAuth(), [tab, setTab] = useState("org");
  if (!has("admin")) return <Alert tone="bad">Only administrators can open this page.</Alert>;
  return (
    <>
      <PageHead title="Administration" sub="Everything here belongs to your organisation only." />
      <div className="tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === "org" && <OrgTab />}{tab === "units" && <UnitsTab />}{tab === "people" && <PeopleTab />}{tab === "loops" && <LoopsTab />}
    </>
  );
}

function useMsg() {
  const [m, setM] = useState(null);
  return [m, (text, bad) => setM({ text, bad }), m && <Alert tone={m.bad ? "bad" : "ok"}>{m.text}</Alert>];
}

function OrgTab() {
  const [o, setO] = useState(null), [, say, box] = useMsg();
  useEffect(() => { api("/api/org/").then(setO).catch((e) => say(e.message, true)); }, []);
  if (!o) return <Loading />;
  const s = o.settings, up = (k, sub, val) => setO({ ...o, settings: { ...s, [k]: sub ? { ...s[k], [sub]: val } : val } });
  const num = (k, sub) => ({ type: "number", min: 0, value: sub ? s[k][sub] : s[k], onChange: (e) => up(k, sub, Number(e.target.value)) });
  const save = async () => { try { await api("/api/org/", { method: "PATCH", body: { display_name: o.name, logo_url: o.logo_url, settings: o.settings } }); say("Saved. Reload the page to see the new name at the top."); } catch (e) { say(e.message, true); } };
  return (
    <div className="g2"><div>{box}
      <Card title="Name and logo">
        <Field label="Organisation name (shown at the top and in emails)"><input value={o.name} onChange={(e) => setO({ ...o, name: e.target.value })} /></Field>
        <Field label="Logo address"><input value={o.logo_url || ""} onChange={(e) => setO({ ...o, logo_url: e.target.value })} /></Field>
        <FileField label="Or upload a logo" accept="image/*" onUrl={(u) => setO({ ...o, logo_url: u })} />
      </Card>
      <Card title="Response times (hours)"><div className="g3">
        <Field label="Head of Department"><input {...num("timers", "hod_hours")} /></Field>
        <Field label="Elder in charge"><input {...num("timers", "elder_hours")} /></Field>
        <Field label="Elders’ Council"><input {...num("timers", "council_hours")} /></Field>
        <Field label="Quiet hours start"><input value={s.quiet_hours.start} onChange={(e) => up("quiet_hours", "start", e.target.value)} /></Field>
        <Field label="Quiet hours end"><input value={s.quiet_hours.end} onChange={(e) => up("quiet_hours", "end", e.target.value)} /></Field>
        <Field label="Urgent if event within (days)"><input {...num("urgent_days")} /></Field>
      </div></Card>
      <Card title="Posters"><div className="g3">
        <Field label="Ask at least (days before event)"><input {...num("poster", "min_days")} /></Field>
        <Field label="Design time (days)"><input {...num("poster", "design_days")} /></Field>
        <Field label="Design department"><input value={s.poster.media_dept} onChange={(e) => up("poster", "media_dept", e.target.value)} /></Field>
      </div></Card>
      <button className="btn" onClick={save}>Save changes</button></div>
      <Card title="Good to know"><small>Timers pause during quiet hours. Events inside the urgent window get half the time at each level. Changes apply to new requests; requests already waiting keep their current due time.</small></Card></div>
  );
}

function UnitsTab() {
  const [us, setUs] = useState(null), [f, setF] = useState({ kind: "department", name: "", parent: "", code: "" }), [csv, setCsv] = useState(""), [, say, box] = useMsg();
  const load = () => api("/api/units/").then((d) => setUs(list(d))).catch((e) => say(e.message, true));
  useEffect(() => { load(); }, []);
  if (!us) return <Loading />;
  const name = (id) => us.find((u) => u.id === id)?.name || "";
  const run = async (fn, ok) => { try { await fn(); say(ok); load(); } catch (e) { say(e.message, true); } };
  const add = (e) => { e.preventDefault(); run(() => api("/api/units/", { method: "POST", body: { ...f, parent: f.parent ? Number(f.parent) : null } }), "Added."); setF({ ...f, name: "", code: "" }); };
  const parents = us.filter((u) => ["council", "elder_desk", "department"].includes(u.kind));
  return (
    <div className="g2"><div>{box}
      <Card title="All units"><table><thead><tr><th>Name</th><th>Type</th><th>Under</th><th></th></tr></thead><tbody>
        {us.filter((u) => ["elder_desk", "department", "ministry"].includes(u.kind)).map((u) => (
          <tr key={u.id} style={{ opacity: u.is_active ? 1 : 0.5 }}><td>{u.name}{u.code && <small>{u.code}</small>}</td><td>{u.kind.replace("_", " ")}</td><td>{name(u.parent)}</td>
            <td><button className="btn alt sm" onClick={() => { const n = window.prompt("New name", u.name); if (n) run(() => api(`/api/units/${u.id}/`, { method: "PATCH", body: { name: n } }), "Renamed."); }}>Rename</button>{" "}
              <button className="btn bad sm" onClick={() => run(() => api(`/api/units/${u.id}/`, { method: "PATCH", body: { is_active: !u.is_active } }), u.is_active ? "Switched off." : "Switched on.")}>{u.is_active ? "Switch off" : "Switch on"}</button></td></tr>))}
      </tbody></table><small style={{ marginTop: 8 }}>Old letters keep the name they were sent under.</small></Card></div>
      <div>
        <Card title="Add one"><form onSubmit={add}>
          <Field label="Type"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
          <Field label="Sits under"><select value={f.parent} onChange={(e) => setF({ ...f, parent: e.target.value })}><option value="">Choose…</option>{parents.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
          <Field label="Short code (used in reference numbers)"><input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} maxLength={12} /></Field>
          <div style={{ marginTop: 12 }}><button className="btn">Add</button></div></form></Card>
        <Card title="Import a list"><small>Paste rows with the header <b>kind,name,parent,code</b>. Parent is the name of an existing unit.</small>
          <textarea rows={5} value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={"kind,name,parent,code\nministry,Youth Choir,Music,"} style={{ marginTop: 8 }} />
          <div style={{ marginTop: 10 }}><button className="btn alt" onClick={() => run(() => api("/api/units/import/", { method: "POST", body: { csv } }), "Imported.")}>Import</button></div></Card>
      </div></div>
  );
}

function PeopleTab() {
  const [pos, setPos] = useState(null), [users, setUsers] = useState([]), [units, setUnits] = useState([]), [pick, setPick] = useState({}), [, say, box] = useMsg();
  const [u, setU] = useState({ email: "", full_name: "", phone: "", whatsapp_number: "", preferred_channel: "sms", password: "" });
  const [pf, setPf] = useState({ title: "", unit: "", role: "hod" });
  const load = () => Promise.all([api("/api/positions/"), api("/api/users/"), api("/api/units/")]).then(([p, us, un]) => { setPos(list(p)); setUsers(list(us)); setUnits(list(un)); }).catch((e) => say(e.message, true));
  useEffect(() => { load(); }, []);
  if (!pos) return <Loading />;
  const unitName = (id) => units.find((x) => x.id === id)?.name || "";
  const set = (id, k, v) => setPick((p) => ({ ...p, [id]: { ...p[id], [k]: v } }));
  const run = async (fn, ok) => { try { await fn(); say(ok); load(); } catch (e) { say(e.message, true); } };
  const replace = (p) => { const c = pick[p.id] || {}; if (!c.user) return say("Choose a person first.", true); run(() => api(`/api/positions/${p.id}/replace/`, { method: "POST", body: { user_id: Number(c.user), start_date: c.date || null, acting: !!c.acting } }), "Done. Pending items now go to the new person."); };
  const end = (p) => run(() => api(`/api/positions/${p.id}/end_term/`, { method: "POST", body: { end_date: (pick[p.id] || {}).date || null } }), "Term ended. The login was shut.");
  const mk = (e) => { e.preventDefault(); run(() => api("/api/users/", { method: "POST", body: u }), "Person added."); setU({ ...u, email: "", full_name: "", phone: "", password: "" }); };
  const addPos = (e) => { e.preventDefault(); run(() => api("/api/positions/", { method: "POST", body: { title: pf.title, unit: Number(pf.unit), role: pf.role } }), "Position added. Now assign a person above."); setPf({ title: "", unit: "", role: "hod" }); };
  return (
    <div>{box}
      <Card title="Positions"><table><thead><tr><th>Position</th><th>Holder</th><th>Change</th></tr></thead><tbody>
        {pos.map((p) => (<tr key={p.id}><td><b>{p.title}</b><small>{ROLE[p.role]} · {unitName(p.unit)}</small></td>
          <td>{p.holder ? <>{p.holder.name}{p.holder.acting && " (acting)"}{p.holder.term_ends && <small>term ends {p.holder.term_ends}</small>}</> : <small>Vacant</small>}</td>
          <td><div className="acts"><select style={{ width: 150 }} value={(pick[p.id] || {}).user || ""} onChange={(e) => set(p.id, "user", e.target.value)}><option value="">Person…</option>{users.map((x) => <option key={x.id} value={x.id}>{x.full_name || x.email}</option>)}</select>
            <input style={{ width: 140 }} type="date" value={(pick[p.id] || {}).date || ""} onChange={(e) => set(p.id, "date", e.target.value)} />
            <label style={{ fontSize: 13 }}><input type="checkbox" checked={!!(pick[p.id] || {}).acting} onChange={(e) => set(p.id, "acting", e.target.checked)} /> acting</label>
            <button className="btn sm" onClick={() => replace(p)}>Assign</button><button className="btn bad sm" onClick={() => end(p)}>End term</button></div></td></tr>))}
      </tbody></table><small style={{ marginTop: 8 }}>Assigning moves pending items to the new person, keeps history, and shuts the old person’s login if they hold no other position.</small></Card>
      <div className="g2"><Card title={`People (${users.length})`}>{users.map((x) => <div className="row" key={x.id}><div><b>{x.full_name || x.email}</b><small>{x.email}{x.phone && ` · ${x.phone}`}</small></div>{!x.is_active && <span className="chip bad">No access</span>}</div>)}</Card>
        <Card title="Add a person"><form onSubmit={mk}>
          <Field label="Full name"><input value={u.full_name} onChange={(e) => setU({ ...u, full_name: e.target.value })} required /></Field>
          <Field label="Email"><input type="email" value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} required /></Field>
          <Field label="Phone"><input value={u.phone} onChange={(e) => setU({ ...u, phone: e.target.value })} /></Field>
          <Field label="WhatsApp number (Pastors)"><input value={u.whatsapp_number} onChange={(e) => setU({ ...u, whatsapp_number: e.target.value })} /></Field>
          <Field label="Send codes by"><select value={u.preferred_channel} onChange={(e) => setU({ ...u, preferred_channel: e.target.value })}><option value="sms">SMS</option><option value="email">Email</option><option value="whatsapp">WhatsApp</option></select></Field>
          <Field label="Temporary password"><input type="password" value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} required minLength={8} /></Field>
          <div style={{ marginTop: 12 }}><button className="btn">Add person</button></div></form></Card>
        <Card title="Add a position"><form onSubmit={addPos}>
          <Field label="Position title"><input value={pf.title} onChange={(e) => setPf({ ...pf, title: e.target.value })} placeholder="e.g. Head of Ushering" required /></Field>
          <Field label="Unit"><select value={pf.unit} onChange={(e) => setPf({ ...pf, unit: e.target.value })} required><option value="">Choose…</option>{units.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <Field label="Role"><select value={pf.role} onChange={(e) => setPf({ ...pf, role: e.target.value })}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <div style={{ marginTop: 12 }}><button className="btn">Add position</button></div></form>
          <small style={{ display: "block", marginTop: 8 }}>For a new department: add the unit in “Departments and ministries”, add the person below, add its position here, then use Assign above.</small></Card></div>
    </div>
  );
}

function LoopsTab() {
  const [rules, setRules] = useState(null), [units, setUnits] = useState([]), [, say, box] = useMsg();
  const [f, setF] = useState({ name: "", on_event: "approved", kind: "", theme: "", target_unit: "", mode: "notify", action_hours: 24 });
  const load = () => Promise.all([api("/api/loop-rules/"), api("/api/units/")]).then(([r, u]) => { setRules(list(r)); setUnits(list(u).filter((x) => x.kind === "department")); }).catch((e) => say(e.message, true));
  useEffect(() => { load(); }, []);
  if (!rules) return <Loading />;
  const run = async (fn, ok) => { try { await fn(); say(ok); load(); } catch (e) { say(e.message, true); } };
  const add = (e) => { e.preventDefault(); run(() => api("/api/loop-rules/", { method: "POST", body: { ...f, target_unit: Number(f.target_unit) } }), "Rule added."); };
  const uname = (id) => units.find((u) => u.id === id)?.name || "";
  return (
    <div className="g2"><div>{box}<Card title="Rules"><small style={{ marginBottom: 8 }}>When something happens to a request, share it with another department.</small>
      {rules.map((r) => (<div className="row" key={r.id} style={{ opacity: r.is_active ? 1 : 0.5 }}><div><b>{r.name}</b><small>{r.on_event === "approved" ? "When approved" : "When sent"} · {r.kind || "any type"}{r.theme && ` · ${r.theme}`} → {uname(r.target_unit)} · {r.mode}{r.mode === "action" && ` (${r.action_hours}h)`}</small></div>
        <div className="acts"><button className="btn alt sm" onClick={() => run(() => api(`/api/loop-rules/${r.id}/`, { method: "PATCH", body: { is_active: !r.is_active } }), "Updated.")}>{r.is_active ? "Switch off" : "Switch on"}</button><button className="btn bad sm" onClick={() => run(() => api(`/api/loop-rules/${r.id}/`, { method: "DELETE" }), "Deleted.")}>Delete</button></div></div>))}</Card></div>
      <Card title="Add a rule"><form onSubmit={add}>
        <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label="When"><select value={f.on_event} onChange={(e) => setF({ ...f, on_event: e.target.value })}><option value="approved">It is approved</option><option value="submitted">It is sent</option></select></Field>
        <Field label="Type of request"><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="">Any</option><option value="letter">Letter</option><option value="speaker">Speaker</option><option value="treasury">Treasury ticket</option><option value="poster">Poster</option></select></Field>
        <Field label="Theme (optional)"><input value={f.theme} onChange={(e) => setF({ ...f, theme: e.target.value })} placeholder="e.g. support_member" /></Field>
        <Field label="Share with"><select value={f.target_unit} onChange={(e) => setF({ ...f, target_unit: e.target.value })} required><option value="">Choose a department…</option>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        <Field label="How"><select value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}><option value="notify">Notify</option><option value="copy">Copy</option><option value="action">Action with a deadline</option></select></Field>
        {f.mode === "action" && <Field label="Deadline (hours)"><input type="number" min="1" value={f.action_hours} onChange={(e) => setF({ ...f, action_hours: Number(e.target.value) })} /></Field>}
        <div style={{ marginTop: 12 }}><button className="btn">Add rule</button></div></form></Card></div>
  );
}
