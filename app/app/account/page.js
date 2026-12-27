"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Field, PageHead } from "@/lib/ui";

export default function Account() {
  const { user } = useAuth();
  const [f, setF] = useState({ current_password: "", new_password: "", confirm: "" });
  const [msg, setMsg] = useState(null), [busy, setBusy] = useState(false);

  async function go(e) {
    e.preventDefault(); setMsg(null); setBusy(true);
    if (f.new_password !== f.confirm) { setMsg({ bad: true, text: "The new passwords do not match." }); setBusy(false); return; }
    try {
      await api("/api/auth/change-password/", { method: "POST", body: { current_password: f.current_password, new_password: f.new_password } });
      setMsg({ text: "Password changed. Use it next time you sign in." });
      setF({ current_password: "", new_password: "", confirm: "" });
    } catch (er) { setMsg({ bad: true, text: er.message }); }
    setBusy(false);
  }

  return (
    <>
      <PageHead title="Account" sub={user?.email} />
      {msg && <Alert tone={msg.bad ? "bad" : "ok"}>{msg.text}</Alert>}
      <div className="g2">
        <Card title="Change password">
          <form onSubmit={go}>
            <Field label="Current password"><input type="password" value={f.current_password} onChange={(e) => setF({ ...f, current_password: e.target.value })} autoComplete="current-password" required /></Field>
            <Field label="New password"><input type="password" value={f.new_password} onChange={(e) => setF({ ...f, new_password: e.target.value })} autoComplete="new-password" minLength={8} required /></Field>
            <Field label="Repeat new password"><input type="password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} autoComplete="new-password" minLength={8} required /></Field>
            <div style={{ marginTop: 12 }}><button className="btn" disabled={busy}>{busy ? "Saving…" : "Change password"}</button></div>
          </form>
        </Card>
      </div>
    </>
  );
}
