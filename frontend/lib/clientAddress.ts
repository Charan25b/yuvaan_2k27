export function clientAddress(header: (name: string) => string | null, env: Record<string, string | undefined>) {
  const forwarded = header("x-forwarded-for")?.split(",")[0].trim();
  const trusted = env.VERCEL ? header("x-real-ip")
    : env.RENDER ? header("cf-connecting-ip")
    : header("x-nf-client-connection-ip");
  return trusted || forwarded || "local";
}
