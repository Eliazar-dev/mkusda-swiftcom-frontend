"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicShell } from "@/lib/public";
import { Field } from "@/lib/ui";

export default function Verify() {
  const router = useRouter(), [ref, setRef] = useState("");
  const go = (e) => { e.preventDefault(); router.push("/verify/" + ref.trim().split("/").map(encodeURIComponent).join("/")); };
  return (
    <PublicShell>
      <form className="card narrow" onSubmit={go}>
        <h2>Verify a letter</h2>
        <p className="sub">Enter the reference printed on the green APPROVED stamp, or scan its QR code.</p>
        <Field label="Reference number"><input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="MKUSDA/MUS/2026/0041" required /></Field>
        <div style={{ marginTop: 14 }}><button className="btn">Check letter</button></div>
      </form>
    </PublicShell>
  );
}
