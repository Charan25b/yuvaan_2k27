// Route both festival entry buttons to the same game world. Preserve the
// festival's announcement dialog until a public game host is configured.
export function enterGameWorld(showAnnouncement: () => void) {
  const configured = process.env.NEXT_PUBLIC_GAME_WORLD_URL?.trim();
  if (configured) {
    window.location.assign(configured);
  } else if (process.env.NODE_ENV === "development") {
    const game = new URL("/", window.location.href);
    game.port = "5173";
    window.location.assign(game);
  } else {
    showAnnouncement();
  }
}
