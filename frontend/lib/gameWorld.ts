const localGame = "http://127.0.0.1:5173/";
const hostedGame = "https://yuvaan-27-game-world.dev-tanmaysinha.chatgpt.site/";

export function gameWorldHome(host: string | null, configured?: string) {
  if (configured?.trim()) {
    const url = new URL(configured.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("NEXT_PUBLIC_GAME_WORLD_URL must be an HTTP(S) URL");
    }
    return url.href;
  }

  // The festival gateway also serves production builds on localhost.
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? "");
  return local ? localGame : hostedGame;
}
