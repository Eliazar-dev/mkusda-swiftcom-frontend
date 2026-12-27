"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PublicShell } from "@/lib/public";

export default function VerifyResult() {
  const { ref } = useParams(), reference = [].concat(ref).map(decodeURIComponent).join("/");
  const [res, setRes] = useState(null);
  useEffect(() => { api(`/api/verify/${reference}/`, { public: true }).then(setRes).catch(() => setRes({ valid: false })); }, [reference]);
  return (
    <PublicShell>
      <div className="card narrow">
        <h2>Letter check</h2>
        <p className="sub">{reference}</p>
        {!res && <p>Checking…</p>}
        {res?.valid && <div className="alert ok">✓ This letter is genuine.<small style={{ color: "inherit", fontWeight: 400 }}>{res.title} · {res.from}<br />Approved by {res.approved_by}{res.approved_by_title ? `, ${res.approved_by_title}` : ""} on {new Date(res.approved_at).toLocaleString()}</small></div>}
        {res && !res.valid && <div className="alert bad">No letter matches this reference. Check the number and try again.</div>}
        <Link className="btn alt" href="/verify">Check another</Link>
      </div>
    </PublicShell>
  );
}
