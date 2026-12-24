"use client";
import { useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Image from "next/image";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { AREA_LIST, PHOTO_LIST } from "@/lib/data/galleryPhotos";
import { calm, gsap, useGSAP, usePointerDrift, useTouchFeedback } from "../about/motion";
import { Embers } from "./Embers";
import { Inspect, type Entry } from "./Inspect";
import { useLightbox } from "./useLightbox";
import styles from "./gallery.module.css";

const loading = ["erdtree", "grace", "torrent", "mine", "stormveil"];
const clean = "transform,opacity,visibility";

export function GalleryExperience({ fonts }: { fonts: string }) {
  const text = usePage("gallery");
  const areas = useItems("areas", AREA_LIST);
  const photos = useItems("photos", PHOTO_LIST);
  const { galleryRegions, entries, starts } = useMemo(() => {
    const regions = areas.map((area) => ({ ...area, photos: photos.filter((photo) => photo.area === area.id) })).filter((area) => area.photos.length);
    return {
      galleryRegions: regions,
      entries: regions.flatMap((region): Entry[] => region.photos.map((photo, place) => ({ photo, region, place }))),
      starts: regions.map((_, i) => regions.slice(0, i).reduce((sum, region) => sum + region.photos.length, 0)),
    };
  }, [areas, photos]);
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState(0);
  const [destination, setDestination] = useState(galleryRegions[0]?.name ?? "");
  const [current, setCurrent] = useState(-1);
  const box = useLightbox(entries);

  useTouchFeedback(root);
  usePointerDrift(hero, (x, y) => {
    const node = hero.current;
    node?.style.setProperty("--px", String(x));
    node?.style.setProperty("--py", String(y));
  });

  useGSAP(() => {
    const page = root.current;
    if (!page) return;
    const header = document.querySelector<HTMLElement>("body > header");
    const measure = () => page.style.setProperty("--header", `${header?.offsetHeight ?? 0}px`);
    measure();
    const sizes = new ResizeObserver(measure);
    if (header) sizes.observe(header);

    const regions = gsap.utils.toArray<HTMLElement>("[data-region]");
    regions.forEach((region, i) => {
      ScrollTrigger.create({
        trigger: region,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) setCurrent(i);
          else if (i === 0 && self.direction < 0) setCurrent(-1);
        },
      });
    });
    if (calm()) return () => sizes.disconnect();

    const opening = gsap.timeline({ defaults: { ease: "power2.out" } });
    opening
      .fromTo("[data-art]", { scale: 1.14, filter: "brightness(0)" }, { scale: 1, filter: "brightness(1)", duration: 2.4, clearProps: "scale,filter,transform" }, 0)
      .from("[data-ring]", { autoAlpha: 0, scale: 0.3, duration: 2, clearProps: clean }, 0.5)
      .fromTo("[data-title]", { autoAlpha: 0, scale: 1.09, letterSpacing: "0.09em" }, { autoAlpha: 1, scale: 1, letterSpacing: "0em", duration: 2, clearProps: `${clean},letterSpacing` }, 0.8)
      .from("[data-hero-line]", { scaleX: 0, duration: 1.5, ease: "expo.out", clearProps: "transform" }, 1.1)
      .from("[data-hero-foot]", { autoAlpha: 0, y: 12, duration: 0.9, clearProps: clean }, 1.5);

    const leave = { trigger: hero.current, start: "top top", end: "bottom top", scrub: 0.4 };
    gsap.to("[data-layer='art']", { yPercent: 14, ease: "none", scrollTrigger: leave });
    gsap.fromTo("[data-rest-art]", { yPercent: -5, scale: 1.08 }, { yPercent: 5, scale: 1, ease: "none", scrollTrigger: { trigger: "[data-rest]", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.to("[data-warmth]", { opacity: 0.45, scale: 0.9, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to("[data-flame]", { opacity: 0.62, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.31, yoyo: true, repeat: -1 } });
    gsap.fromTo("[data-close-art]", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: "[data-close]", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: "[data-rest]", start: "top 35%", once: true } })
      .fromTo("[data-discovered]", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" })
      .to("[data-discovered]", { scale: 1.03, duration: 1.3, ease: "none" })
      .to("[data-discovered]", { autoAlpha: 0, duration: 0.7, ease: "power1.in" });
    gsap.to("[data-hero-copy]", { yPercent: -30, autoAlpha: 0, ease: "none", scrollTrigger: { ...leave, end: "70% top" } });

    gsap.from("[data-route]", { autoAlpha: 0, x: -34, duration: 0.9, stagger: 0.09, clearProps: clean, scrollTrigger: { trigger: "[data-travel]", start: "top 72%", once: true } });
    gsap.from("[data-window]", { clipPath: "inset(0% 50% 0% 50%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger: "[data-travel]", start: "top 70%", once: true } });

    regions.forEach((region) => {
      const q = gsap.utils.selector(region);
      gsap.fromTo(q("[data-lead]"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: q("[data-banner]")[0], start: "top bottom", end: "bottom top", scrub: true } });
      const heading = SplitText.create(q("[data-name]"), { type: "words,chars", aria: "auto" });
      const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-banner]")[0], start: "top 52%", once: true } });
      tl.from(heading.chars, { autoAlpha: 0, scale: 1.25, filter: "blur(8px)", duration: 1.2, ease: "power2.out", stagger: { each: 0.045, from: "center" }, onComplete: () => heading.revert() }, 0)
        .from(q("[data-rule]"), { scaleX: 0, duration: 1.4, clearProps: "transform" }, 0.15)
        .from(q("[data-when]"), { autoAlpha: 0, y: 10, duration: 0.8, clearProps: clean }, 0.55);
    });

    const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
    gsap.set(cards, { opacity: 0, y: 44 });
    ScrollTrigger.batch(cards, {
      start: "top 96%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "expo.out", stagger: 0.06, overwrite: true, clearProps: clean }),
    });
    return () => sizes.disconnect();
  }, { scope: root });

  useGSAP(() => {
    const mark = bar.current?.querySelector<HTMLElement>("[data-mark]");
    const link = bar.current?.querySelectorAll<HTMLElement>("a")[Math.max(0, current)];
    const track = link?.parentElement?.parentElement;
    if (!mark || !link || !track) return;
    const duration = calm() ? 0 : 0.6;
    gsap.to(mark, { x: link.offsetLeft, scaleX: link.offsetWidth / 100, autoAlpha: current < 0 ? 0 : 1, duration });
    track.scrollTo({ left: link.offsetLeft - (track.clientWidth - link.offsetWidth) / 2, behavior: calm() ? "instant" : "smooth" });
  }, { dependencies: [current] });

  const travel = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const arrive = () => {
      target.scrollIntoView({ behavior: "instant", block: "start" });
      (target.querySelector<HTMLElement>("h2") ?? target).focus({ preventScroll: true });
      history.replaceState(null, "", `#${id}`);
      ScrollTrigger.update();
    };
    if (calm()) return arrive();
    const screen = veil.current;
    if (!screen) return;
    const found = galleryRegions.findIndex((region) => region.id === id);
    const picture = screen.querySelectorAll("[data-loading]")[found < 0 ? Math.min(1, galleryRegions.length - 1) : found];
    const fill = screen.querySelector("i");
    gsap.killTweensOf([screen, fill, ...screen.querySelectorAll("[data-loading]")]);
    setPreview(found < 0 ? Math.min(1, galleryRegions.length - 1) : found);
    setDestination(found < 0 ? "Site of Grace" : galleryRegions[found].name);
    gsap.timeline()
      .set(screen, { display: "block" })
      .fromTo(screen, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power1.inOut" }, 0)
      .fromTo(picture, { scale: 1.08 }, { scale: 1, duration: 2.2, ease: "power1.out" }, 0)
      .fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1.05, ease: "power2.inOut" }, 0.2)
      .add(arrive, 0.6)
      .to(screen, { autoAlpha: 0, duration: 0.7, ease: "power1.inOut" }, 1.35)
      .set(screen, { display: "none" });
  };

  return (
    <div ref={root} className={`${styles.page} ${fonts}`} data-no-trail="">
      <Embers />
      <section ref={hero} className={styles.hero}>
        <div className={styles.scene} data-layer="art" aria-hidden="true">
          <Image data-art="" src="/gallery/elden-ring/key-art.webp" alt="" fill preload sizes="max(100vw, 310vh)" />
          <span className={styles.ring} data-ring="" />
        </div>
        <div className={styles.heroCopy} data-hero-copy="">
          <h1 className={styles.engraved} data-title="" aria-label="Gallery"><span>G</span>ALLER<span>Y</span></h1>
          <span className={styles.heroLine} data-hero-line="" aria-hidden="true" />
          <p data-hero-foot="">{entries.length} photographs, {text.range}</p>
        </div>
      </section>

      <section id="site-of-grace" className={styles.rest} data-rest="" tabIndex={-1} aria-label="Site of Grace">
        <div className={styles.restArt} data-rest-art=""><Image src="/gallery/elden-ring/grace.webp" alt="A Tarnished resting at a Site of Grace at night, with the Erdtree glowing behind" fill sizes="(orientation: portrait) 190vh, 100vw" /></div>
        <span className={styles.warmth} data-warmth="" aria-hidden="true" />
        <p className={styles.discovered} data-discovered="" aria-hidden="true">LOST GRACE DISCOVERED</p>
      </section>

      <div className={styles.lands}>
      <div className={styles.vista} aria-hidden="true"><Image src="/gallery/elden-ring/lands-between.webp" alt="" fill sizes="(orientation: portrait) 180vh, 100vw" /></div>
      <section className={styles.travel} id="places" data-travel="" aria-label="Places">
        <ul className={styles.routes}>
          {galleryRegions.map((region, i) => (
            <li key={region.id} data-route="">
              <a href={`#${region.id}`} data-active={preview === i || undefined} data-steady="" onPointerEnter={() => setPreview(i)} onFocus={() => setPreview(i)} onClick={(event) => travel(event, region.id)}>
                <span className={styles.grace} data-flame=""><Image src="/gallery/elden-ring/site-of-grace.webp" alt="" fill sizes="64px" /></span>
                <span className={styles.routeName}>{region.name}</span>
                <span className={styles.routeWhen}>{region.when}</span>
                <span className={styles.routeCount}>{region.photos.length}</span>
                <span className={styles.routeThumb}><Image src={region.photos[0].src} alt="" fill sizes="96px" style={{ objectPosition: region.focus }} /></span>
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.window} data-window="" aria-hidden="true">
          {galleryRegions.map((region, i) => (
            <Image key={region.id} src={region.photos[0].src} alt="" fill sizes="(max-width: 900px) 1px, 52vw" data-active={preview === i || undefined} style={{ objectPosition: region.focus }} />
          ))}
        </div>
      </section>
      </div>

      <nav ref={bar} className={styles.bar} aria-label="Gallery places">
        <div className={styles.track}>
          <div className={styles.links}>
            {galleryRegions.map((region, i) => (
              <a key={region.id} href={`#${region.id}`} aria-current={current === i ? "location" : undefined} data-steady="" onClick={(event) => travel(event, region.id)}>{region.name}</a>
            ))}
            <span className={styles.mark} data-mark="" aria-hidden="true" />
          </div>
        </div>
      </nav>

      {galleryRegions.map((region, r) => (
        <section key={region.id} id={region.id} className={styles.region} data-region="" aria-labelledby={`${region.id}-name`}>
          <div className={styles.banner} data-banner="">
            <button type="button" className={styles.lead} data-photo={starts[r]} data-steady="" aria-label={`Open photo: ${region.photos[0].caption}`} onClick={() => box.setActiveIndex(starts[r])}>
              <span className={styles.leadImage} data-lead=""><Image src={region.photos[0].src} alt="" fill sizes="(orientation: portrait) 230vw, 100vw" style={{ objectPosition: region.focus }} /></span>
            </button>
            <div className={styles.areaName}>
              <h2 id={`${region.id}-name`} data-name="" tabIndex={-1}>{region.name}</h2>
              <span className={styles.rule} data-rule="" aria-hidden="true" />
              <p data-when="">{region.when}</p>
            </div>
          </div>
          <ul className={styles.wall}>
            {region.photos.slice(1).map((photo, i) => {
              const index = starts[r] + i + 1;
              const ratio = photo.width / photo.height;
              return (
                <li key={photo.src} className={styles.card} data-card="" data-wide={(ratio > 1.2 && i % 7 === 0) || undefined} style={{ "--r": ratio } as CSSProperties}>
                  <button type="button" data-photo={index} data-steady="" aria-label={`Open photo: ${photo.caption}`} onClick={() => box.setActiveIndex(index)}>
                    <Image src={photo.src} alt="" fill sizes="(max-width: 700px) 60vw, (max-width: 1200px) 45vw, 34vw" />
                    <span className={styles.label}>{photo.caption}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section className={styles.close} data-close="" aria-label="End of gallery">
        <div className={styles.closeArt} data-close-art="" aria-hidden="true"><Image src="/gallery/elden-ring/erdtree.webp" alt="" fill sizes="(orientation: portrait) 180vh, 100vw" /></div>
        <a href="#site-of-grace" onClick={(event) => travel(event, "site-of-grace")}>{text.closing}</a>
        <p>Game art: ELDEN RING™ &amp; ©BANDAI NAMCO Entertainment Inc. / ©2022 FromSoftware, Inc.<br />Fan tribute, not affiliated with either company.</p>
      </section>

      <div ref={veil} className={styles.veil} aria-hidden="true">
        {galleryRegions.map((region, i) => (
          <div key={region.id} className={styles.loading} data-loading={region.id} data-active={preview === i || undefined}>
            <Image src={`/gallery/elden-ring/${loading[i % loading.length]}.webp`} alt="" fill sizes="(orientation: portrait) 180vh, 100vw" loading="eager" fetchPriority="low" />
          </div>
        ))}
        <div className={styles.veilCopy}><p>{destination}</p><span className={styles.progress}><i /></span></div>
      </div>
      <Inspect entries={entries} index={box.activeIndex} close={box.close} next={box.next} previous={box.previous} />
    </div>
  );
}
