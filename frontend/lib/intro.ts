const SEEN_KEY = "yuvaan_intro_seen";

export function markIntroSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "true");
  } catch {}
}

export const introGate = `(function(){try{
if(location.pathname!=="/"||location.hash||new URLSearchParams(location.search).has("event"))return;
if(/bot|crawl|spider|slurp|facebookexternalhit|lighthouse/i.test(navigator.userAgent))return;
if(sessionStorage.getItem("${SEEN_KEY}"))return;
document.documentElement.style.visibility="hidden";
location.replace("/intro");
}catch(e){}})()`;

export const hidesSiteChrome = (pathname: string) => pathname.startsWith("/admin") || pathname === "/intro";
