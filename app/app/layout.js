"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Loading } from "@/lib/ui";

export default function Shell({ children }) {
  const { user, logout, has } = useAuth(), router = useRouter(), path = usePathname();
  useEffect(() => { if (user === null) router.replace("/login"); }, [user, router]);
  if (!user) return <main><Loading /></main>;
  const canSend = has("ministry_head", "hod");
  const items = [["/app", "Dashboard", true], ["/app/new", "New request", canSend],
    ["/app/reports", has("pastor", "patron") ? "Monthly report" : "Weekly report", has("elder", "council_member", "pastor", "patron", "admin")],
    ["/app/shared", "Shared with us", has("hod")], ["/app/announcements", "Announcements", true], ["/app/account", "Account", true],
    ["/app/admin", "Admin", has("admin")], ["/app/staff", "Swiftcom staff", user.is_platform_admin]].filter((i) => i[2]);
  const org = user.organisation;
  return (
    <>
      <header className="top">
        <Link href="/app" className="brand"><span className="mk"><img src={org?.logo_url || "/flame.png"} alt="" /></span><span><b>{org?.name || "Swiftcom"}</b><small>Powered by Swiftcom</small></span></Link>
        <div className="who"><span>{user.full_name || user.email}</span><button onClick={logout}>Sign out</button></div>
      </header>
      <nav>{items.map(([href, label]) => <Link key={href} href={href} className={path === href ? "on" : ""}>{label}</Link>)}</nav>
      <main>{children}</main>
    </>
  );
}
