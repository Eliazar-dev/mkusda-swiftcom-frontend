"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, SLUG } from "./api";
import { useAuth } from "./auth";

export function useOrg() {
  const [org, setOrg] = useState({ name: "Swiftcom" });
  useEffect(() => { api(`/api/org/?slug=${SLUG}`, { public: true }).then(setOrg).catch(() => {}); }, []);
  return org;
}

export function PublicShell({ children }) {
  const org = useOrg(), { user } = useAuth();
  return (
    <>
      <header className="top">
        <Link href="/" className="brand"><span className="mk"><img src={org.logo_url || "/flame.png"} alt="" /></span><span><b>{org.name}</b><small>Powered by Swiftcom</small></span></Link>
        <div className="who"><Link href="/verify">Verify a letter</Link>{user ? <Link className="btn gold sm" href="/app">My desk</Link> : <Link className="btn gold sm" href="/login">Sign in</Link>}</div>
      </header>
      <main>{children}</main>
    </>
  );
}
