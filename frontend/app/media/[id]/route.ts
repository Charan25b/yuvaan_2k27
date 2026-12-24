import { sql } from "@/lib/server/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{10,40}\.(webp|jpg|png)$/.test(id)) return new Response("Not found", { status: 404 });
  const [file] = await sql<{ mime: string; bytes: Uint8Array }>("select mime, bytes from site_panel.media where id = $1", [id]).catch(() => []);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
