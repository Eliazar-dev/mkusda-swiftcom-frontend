import "./globals.css";
import { AuthProvider } from "@/lib/auth";

export const metadata = { title: "Swiftcom", description: "Communication and approvals, with live timers." };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return <html lang="en"><body><AuthProvider>{children}</AuthProvider></body></html>;
}
