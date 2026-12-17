import { gameWorldHome } from "@/lib/gameWorld";

export function GET(request: Request) {
  const destination = gameWorldHome(
    request.headers.get("host"),
    process.env.NEXT_PUBLIC_GAME_WORLD_URL,
  );
  return new Response(null, {
    status: 307,
    headers: { Location: destination, "Cache-Control": "no-store" },
  });
}
