"use client";
import { useEffect, useState } from "react";
import { api, list, SLUG } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Card, Field, PageHead, useForm } from "@/lib/ui";

export default function Announcements() {
  const { has } = useAuth(), [rows, setRows] = useState([]), [err, setErr] = useState(""), [v, setV, f] = useForm({ title: "", body: "" });
  const load = () => api(`/api/announcements/?slug=${SLUG}`).then((d) => setRows(list(d))).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const post = async (e) => { e.preventDefault(); setErr(""); try { await api("/api/announcements/", { method: "POST", body: v }); setV({ title: "", body: "" }); load(); } catch (er) { setErr(er.message); } };
  const del = (id) => api(`/api/announcements/${id}/`, { method: "DELETE" }).then(load).catch((e) => setErr(e.message));
  return (
    <>
      <PageHead title="Announcements" sub="Shown on the public home page." />
      {err && <Alert tone="bad">{err}</Alert>}
      <div className="g2">
        <Card>{rows.length === 0 && <small>No announcements.</small>}{rows.map((a) => <div className="row" key={a.id}><div><b>{a.title}</b><small>{a.body}</small></div>{has("admin") && <button className="btn bad sm" onClick={() => del(a.id)}>Remove</button>}</div>)}</Card>
        {has("admin", "hod", "council_member", "pastor") && <Card title="Post an announcement"><form onSubmit={post}><Field label="Title"><input {...f("title")} required /></Field><Field label="Details"><textarea rows={4} {...f("body")} /></Field><div style={{ marginTop: 12 }}><button className="btn">Post</button></div></form></Card>}
      </div>
    </>
  );
}
