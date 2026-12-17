import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { avatarBytes, avatarSize } from "@/lib/avatar";
import { encodeAvatar } from "@/lib/avatar-png";

export const dynamic = "force-dynamic";
const fail = (error: string, status: number) =>
  Response.json({ error }, { status });

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return fail("No picture found.", 404);
  const photo = await env
    .DB!.prepare("SELECT photo FROM avatars WHERE id=?")
    .bind(id)
    .first<ArrayBuffer>("photo");
  if (!photo) return fail("No picture found.", 404);
  return new Response(photo, {
    headers: {
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-cache",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}

async function updatePicture(request: Request) {
  const origin = request.headers.get("origin");
  if (
    (origin && origin !== new URL(request.url).origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Use this site to change your picture.", 403);
  const user = await getChatGPTUser();
  if (!user) return fail("Sign in to change your picture.", 401);
  const db = env.DB!;
  if (request.method === "DELETE") {
    await db
      .prepare("DELETE FROM avatars WHERE player=?")
      .bind(user.userId)
      .run();
    return Response.json({ avatar: null });
  }
  if (
    request.headers.get("content-type") !== "application/octet-stream" ||
    Number(request.headers.get("content-length")) !== avatarBytes ||
    request.headers.has("content-encoding")
  )
    return fail("Expected a square profile thumbnail.", 400);
  const pixels = new Uint8Array(await request.arrayBuffer());
  if (pixels.length !== avatarBytes) return fail("Incomplete picture.", 400);
  const photo = encodeAvatar(pixels, avatarSize);
  const avatar = crypto.randomUUID();
  const saved = await db
    .prepare(
      `INSERT INTO avatars(id,player,photo)
    SELECT ?,id,? FROM players WHERE id=?
    ON CONFLICT(player) DO UPDATE SET photo=excluded.photo,id=excluded.id`,
    )
    .bind(avatar, new Uint8Array(photo).buffer, user.userId)
    .run();
  if (!saved.meta.changes)
    return fail("Create your player profile first.", 403);
  return Response.json({ avatar });
}

export { updatePicture as PUT, updatePicture as DELETE };
