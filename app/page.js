"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, list, SLUG } from "@/lib/api";
import { PublicShell, useOrg } from "@/lib/public";
import { Card } from "@/lib/ui";

export default function Home() {
  const org = useOrg(), [news, setNews] = useState([]);
  useEffect(() => { api(`/api/announcements/?slug=${SLUG}`, { public: true }).then((d) => setNews(list(d))).catch(() => {}); }, []);
  return (
    <PublicShell>
      <section className="hero">
        <div><h1>Letters approved faster. Events never wait.</h1>
          <p>{org.name} helps ministries send letters, speaker and poster requests, and gives leaders a clear time to respond.</p>
          <div className="acts" style={{ marginTop: 18 }}><Link className="btn gold" href="/login">Sign in to your desk</Link><Link className="btn alt" style={{ color: "#fff", borderColor: "#fff" }} href="/verify">Verify a letter</Link></div></div>
        <img src="/seal.png" alt="" />
      </section>
      <Card title="Announcements">
        {news.length === 0 && <small>No announcements right now.</small>}
        {news.map((n) => <div className="row" key={n.id}><div><b>{n.title}</b><small>{n.body}</small></div></div>)}
      </Card>
    </PublicShell>
  );
}
