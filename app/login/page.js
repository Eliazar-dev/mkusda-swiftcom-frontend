"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PublicShell } from "@/lib/public";
import { Alert, Field } from "@/lib/ui";

export default function Login() {
  const router = useRouter(), { finish } = useAuth();
  const [step, setStep] = useState(1), [id, setId] = useState(""), [pw, setPw] = useState(""), [code, setCode] = useState("");
  const [challenge, setChallenge] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);

  async function go(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      if (step === 1) { const d = await api("/api/auth/login/", { method: "POST", public: true, body: { identifier: id, password: pw } }); if (d.access) { finish(d); router.push("/app"); } else { setChallenge(d.challenge_id); setStep(2); } }
      else { const d = await api("/api/auth/verify/", { method: "POST", public: true, body: { challenge_id: challenge, code } }); finish(d); router.push("/app"); }
    } catch (er) { setErr(er.message); }
    setBusy(false);
  }
  return (
    <PublicShell>
      <form className="card narrow" onSubmit={go}>
        <h2>{step === 1 ? "Sign in" : "Enter your code"}</h2>
        <p className="sub">{step === 1 ? "Accounts are created by your administrator." : "We sent a 6-digit code. Pastors get it on WhatsApp; others by SMS or email."}</p>
        {err && <Alert tone="bad">{err}</Alert>}
        {step === 1 ? (<>
          <Field label="Email or phone number"><input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" required /></Field>
          <Field label="Password"><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required /></Field>
        </>) : (
          <Field label="6-digit code"><input className="otp" value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" maxLength={6} autoFocus required /></Field>
        )}
        <div style={{ marginTop: 16 }}><button className="btn" style={{ width: "100%" }} disabled={busy}>{busy ? "Please wait…" : step === 1 ? "Continue" : "Verify and enter"}</button></div>
        {step === 2 && <p style={{ textAlign: "center" }}><a href="#" onClick={(e) => { e.preventDefault(); setStep(1); setCode(""); }}>Start again</a></p>}
      </form>
    </PublicShell>
  );
}
