"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { api, tokens } from "./api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still loading, null = signed out
  useEffect(() => {
    if (!tokens.get()) { setUser(null); return; }
    api("/api/me/").then(setUser).catch(() => setUser(null));
  }, []);
  const finish = (data) => { tokens.set({ access: data.access, refresh: data.refresh }); setUser(data.user); };
  const logout = () => { tokens.clear(); setUser(null); window.location.href = "/login"; };
  const has = (...roles) => !!user && roles.some((r) => user.roles.includes(r));
  return <Ctx.Provider value={{ user, finish, logout, has }}>{children}</Ctx.Provider>;
}
