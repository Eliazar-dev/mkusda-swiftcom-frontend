import { put } from "@vercel/blob";

// Files are stored on Vercel Blob and the backend keeps only the link.
// Blob links are long and unguessable, but anyone with a link can open the file.
export async function POST(req) {
  const auth = req.headers.get("authorization") || "";
  const me = await fetch((process.env.NEXT_PUBLIC_API_URL || "") + "/api/me/", { headers: { Authorization: auth } });
  if (!me.ok) return Response.json({ detail: "Please sign in again." }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!file || typeof file === "string") return Response.json({ detail: "No file received." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return Response.json({ detail: "Files must be under 4 MB." }, { status: 413 });
  const blob = await put(`uploads/${Date.now()}-${file.name}`, file, { access: "public" });
  return Response.json({ url: blob.url });
}
