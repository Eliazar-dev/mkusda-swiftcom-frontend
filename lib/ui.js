"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { upload } from "./api";
import { KIND, LEVEL } from "./labels";

export const cx = (...a) => a.filter(Boolean).join(" ");
const STATUS = { pending: ["Pending", "warn"], approved: ["Approved", "ok"], rejected: ["Rejected", "bad"],
  referred: ["Referred to Churchboard", "info"], changes: ["Changes requested", "info"] };

export const Chip = ({ status, tone, children }) => (
  <span className={cx("chip", tone || STATUS[status]?.[1])}>{children || STATUS[status]?.[0]}</span>
);
export const Card = ({ title, children, className }) => (
  <section className={cx("card", className)}>{title && <h3>{title}</h3>}{children}</section>
);
export const Stat = ({ n, label, tone = "gold" }) => (
  <div className="stat" style={{ "--c": `var(--${tone})` }}><b>{n}</b><small>{label}</small></div>
);
export const Alert = ({ children, tone }) => <div className={cx("alert", tone)}>{children}</div>;
export const Loading = ({ error }) => <p className="sub">{error ? <span className="err">{error}</span> : "Loading…"}</p>;
export const PageHead = ({ title, sub, children }) => (
  <div className="hd"><div><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</div><div className="acts">{children}</div></div>
);

export function Pie({ a = 0, r = 0, p = 0, size = 120 }) {
  const t = a + r + p, x = (a / (t || 1)) * 100, y = x + (r / (t || 1)) * 100;
  const bg = t ? `conic-gradient(var(--ok) 0 ${x}%,var(--bad) 0 ${y}%,var(--gold) 0 100%)` : "var(--line)";
  return <div className="pie" style={{ "--s": size + "px", background: bg }} role="img" aria-label={`Approved ${a}, rejected ${r}, pending ${p}`} />;
}
export const Legend = () => (
  <div className="leg"><span><i style={{ background: "var(--ok)" }} />Approved</span><span><i style={{ background: "var(--bad)" }} />Rejected</span><span><i style={{ background: "var(--gold)" }} />Pending</span></div>
);

function useNow(ms = 1000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setN(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return n;
}
const hms = (s) => { s = Math.max(0, Math.floor(s)); const p = (x) => String(x).padStart(2, "0"); return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`; };

/** Counts up from when the request reached this level. Only approvers get the dates from the API. */
export function Timer({ start, due }) {
  const now = useNow();
  if (!start || !due) return null;
  const s = new Date(start).getTime(), d = new Date(due).getTime();
  const el = Math.max(0, Math.min(now - s, d - s)), pct = (el / (d - s)) * 100;
  return (
    <div className="tm">
      <div className="bar"><i style={{ width: pct + "%", background: pct > 85 ? "var(--bad)" : undefined }} /></div>
      <small>{now >= d ? "Time is up. Moving to the next level." : `${hms(el / 1000)} elapsed · due ${new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}</small>
    </div>
  );
}

export function RequestRow({ r }) {
  return (
    <Link className="row" href={`/app/requests/${r.id}`}>
      <div>
        <b>{r.title}</b>
        <small>{r.origin_name} · {KIND[r.kind]}{r.event_date ? ` · Event ${r.event_date}` : ""}{r.extra?.late ? " · Late request" : ""}</small>
        {r.status === "pending" && <small>With {LEVEL[r.level]}</small>}
        <Timer start={r.level_started_at} due={r.due_at} />
      </div>
      <Chip status={r.status} />
    </Link>
  );
}

export function useForm(init) {
  const [v, setV] = useState(init);
  const f = (k) => ({ value: v[k] ?? "", onChange: (e) => setV((p) => ({ ...p, [k]: e.target.value })) });
  return [v, setV, f];
}
export const Field = ({ label, children }) => <label className="fld"><span>{label}</span>{children}</label>;

export function FileField({ label, onUrl, accept }) {
  const [state, setState] = useState("");
  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setState("Uploading…");
    try { onUrl(await upload(file)); setState(`✓ ${file.name}`); } catch (er) { setState(er.message); }
  };
  return <Field label={label}><input type="file" accept={accept} onChange={pick} />{state && <small>{state}</small>}</Field>;
}
