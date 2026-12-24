export function resolveSiteUrl(env: Record<string, string | undefined>) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL;
  const candidates = [env.SITE_URL, host && `https://${host}`, env.RENDER_EXTERNAL_URL, env.URL];
  const found = candidates.find((value) => value?.startsWith("https://"));
  return new URL(found ?? "https://yuvaan2k27.netlify.app").origin;
}

export const siteUrl = resolveSiteUrl(process.env);
