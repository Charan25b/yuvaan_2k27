import { PAGES, type SiteEdits } from "@/lib/content/edits";
import { gameWorldHome } from "@/lib/gameWorld";
import { siteEdits } from "@/lib/server/content";

export async function GET(request: Request) {
  const chosen = (await siteEdits().catch((): SiteEdits => ({})))[PAGES]?.items.site?.gameUrl;
  const destination = gameWorldHome(
    request.headers.get("host"),
    typeof chosen === "string" && chosen ? chosen : process.env.NEXT_PUBLIC_GAME_WORLD_URL,
  );
  return new Response(null, {
    status: 307,
    headers: { Location: destination, "Cache-Control": "no-store" },
  });
}
