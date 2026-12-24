import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[70vh] place-content-center justify-items-center gap-6 px-6 text-center">
      <h1 className="text-[clamp(3.5rem,14vw,9rem)] leading-none text-[#e0112b]" style={{ fontFamily: "var(--font-bangers), Impact, sans-serif" }}>
        Missing page
      </h1>
      <p className="font-bold">Someone tore this one out of the comic.</p>
      <Link href="/" className="border-[3px] border-black bg-[#ffd43b] px-6 py-3 font-bold text-black shadow-[4px_4px_0_#000]">
        Back to the homepage
      </Link>
    </section>
  );
}
