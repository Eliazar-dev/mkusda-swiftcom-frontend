"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Field, Loading, PageHead } from "@/lib/ui";

export default function Staff() {
  const { user } = useAuth(), [orgs, setOrgs] = useState(null), [msg, setMsg] = useState(null);
  const [f, setF] = useState({ name: "", slug: "", admin_email: "", admin_name: "", plan: "starter" });
  const load = () => api("/api/platform/organisations/").then(setOrgs).catch((e) => setMsg({ bad: true, text: e.message }));
  useEffect(() => { if (user?.is_platform_admin) load(); }, [user]);
  if (!user?.is_platform_admin) return <Alert tone="bad">This page is for Swiftcom staff.</Alert>;
  if (!orgs) return <Loading />;
  const create = async (e) => { e.preventDefault(); try { const d = await api("/api/platform/organisations/", { method: "POST", body: f }); setMsg({ text: `Created ${d.name}. Administrator ${d.admin_email}, temporary password: ${d.temporary_password} (shown once).` }); setF({ ...f, name: "", slug: "", admin_email: "" }); load(); } catch (er) { setMsg({ bad: true, text: er.message }); } };
  const patch = (id, body) => api(`/api/platform/organisations/${id}/`, { method: "PATCH", body }).then(load).catch((e) => setMsg({ bad: true, text: e.message }));
  return (
    <>
      <PageHead title="Swiftcom staff" sub="Customers (organisations) using Swiftcom." />
      {msg && <Alert tone={msg.bad ? "bad" : "ok"}>{msg.text}</Alert>}
      <div className="g2">
        <Card title="Organisations"><table><thead><tr><th>Name</th><th>Plan</th><th>Status</th><th>Use</th></tr></thead><tbody>
          {orgs.map((o) => (<tr key={o.id}><td><b>{o.name}</b><small>{o.slug}</small></td>
            <td><select value={o.plan} onChange={(e) => patch(o.id, { plan: e.target.value })}><option>starter</option><option>standard</option><option>pro</option></select></td>
            <td><select value={o.status} onChange={(e) => patch(o.id, { status: e.target.value })}><option>trial</option><option>active</option><option>suspended</option></select></td>
            <td><small>{o.users} people · {o.units} units<br />{o.messages_this_month} messages this month</small></td></tr>))}
        </tbody></table></Card>
        <Card title="Add an organisation"><form onSubmit={create}>
          <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
          <Field label="Short name for the web address"><input value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} required /></Field>
          <Field label="Administrator’s email"><input type="email" value={f.admin_email} onChange={(e) => setF({ ...f, admin_email: e.target.value })} required /></Field>
          <Field label="Administrator’s name"><input value={f.admin_name} onChange={(e) => setF({ ...f, admin_name: e.target.value })} /></Field>
          <Field label="Plan"><select value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })}><option>starter</option><option>standard</option><option>pro</option></select></Field>
          <div style={{ marginTop: 12 }}><button className="btn">Create</button></div></form></Card>
      </div>
    </>
  );
}
