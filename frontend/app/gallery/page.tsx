
"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import gsap from "gsap";
import { GALLERY_DATA, type GalleryItem } from "@/lib/data/festivalData";
import { useLightbox } from "./useLightbox";

type GalleryFilter = "All" | GalleryItem["category"];

const GALLERY_PHOTO_SRCS: Record<string, string> = {
  "gal-1": "/gallery/photo-01.JPG",
  "gal-2": "/gallery/photo-02.JPG",
  "gal-3": "/gallery/photo-03.JPG",
  "gal-4": "/gallery/photo-04.JPG",
  "gal-5": "/gallery/photo-05.JPG",
  "gal-6": "/gallery/photo-06.JPG",
  "gal-7": "/gallery/photo-07.JPG",
  "gal-8": "/gallery/photo-08.JPG",
};

type DisplayGalleryItem = GalleryItem & {
  resolvedImageSrc?: string;
  displayNumber: string;
};

const DISPLAY_GALLERY_ITEMS: DisplayGalleryItem[] = GALLERY_DATA.map(
  (item, index) => ({
    ...item,
    resolvedImageSrc: item.imageSrc ?? GALLERY_PHOTO_SRCS[item.id],
    displayNumber: String(index + 1).padStart(2, "0"),
  })
);

const GALLERY_CATEGORIES: GalleryFilter[] = [
  "All",
  ...new Set(DISPLAY_GALLERY_ITEMS.map((item) => item.category)),
];

// --------------------------------------------------
// GALLERY PAGE
// --------------------------------------------------

export default function GalleryPage() {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<GalleryFilter>("All");
  const filteredItems = DISPLAY_GALLERY_ITEMS.filter(
    (item) => selectedCategory === "All" || item.category === selectedCategory
  );
  const lightboxItems = filteredItems.filter((item) =>
    Boolean(item.resolvedImageSrc)
  );
  const {
    activeIndex,
    activeItem,
    setActiveIndex,
    close: closeViewer,
    next: nextImage,
    previous: previousImage,
  } = useLightbox(lightboxItems);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null) return;

    const difference = event.changedTouches[0].clientX - startX;
    if (Math.abs(difference) > 50) {
      if (difference < 0) nextImage();
      else previousImage();
    }
  };

  // --------------------------------------------------
  // GSAP ENTRANCE
  // --------------------------------------------------

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: -18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
        }
      );

      if (galleryRef.current) {
        gsap.fromTo(
          galleryRef.current.children,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: "power3.out",
          }
        );
      }
    }, sceneRef);

    return () => ctx.revert();
  }, [selectedCategory]);

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------

  return (
    <div
      ref={sceneRef}
      className="gallery-page cyber-sans relative w-full overflow-hidden bg-[#10151d] pb-8 text-white"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .cyber-sans {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .cyber-display {
          font-family: 'Orbitron', sans-serif;
        }

        .cyber-title {
          background: linear-gradient(180deg, #fff 0%, #c4cbd5 55%, #7f8997 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .cyber-grid {
          background-image:
            linear-gradient(rgba(164, 186, 214, 0.11) 1px, transparent 1px),
            linear-gradient(90deg, rgba(164, 186, 214, 0.11) 1px, transparent 1px),
            linear-gradient(rgba(164, 186, 214, 0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(164, 186, 214, 0.045) 1px, transparent 1px);
          background-size: 120px 120px, 120px 120px, 30px 30px, 30px 30px;
        }

        .cyber-hud-particles {
          background-image:
            radial-gradient(circle at 12% 24%, rgba(226, 184, 63, 0.35) 0 1px, transparent 2px),
            radial-gradient(circle at 28% 72%, rgba(119, 123, 208, 0.4) 0 1px, transparent 2px),
            radial-gradient(circle at 46% 18%, rgba(255, 255, 255, 0.28) 0 1px, transparent 2px),
            radial-gradient(circle at 67% 64%, rgba(226, 184, 63, 0.28) 0 1px, transparent 2px),
            radial-gradient(circle at 84% 31%, rgba(196, 59, 66, 0.38) 0 1.2px, transparent 2.5px),
            radial-gradient(circle at 91% 82%, rgba(119, 123, 208, 0.35) 0 1px, transparent 2px),
            radial-gradient(circle at 19% 88%, rgba(255, 255, 255, 0.22) 0 1px, transparent 2px),
            radial-gradient(circle at 74% 14%, rgba(119, 123, 208, 0.3) 0 1px, transparent 2px);
        }

        .cyber-hud-ruler-y {
          background-image: repeating-linear-gradient(
            to bottom,
            rgba(180, 196, 214, 0.28) 0px,
            rgba(180, 196, 214, 0.28) 1px,
            transparent 1px,
            transparent 16px
          );
        }

        .photo-index-badge {
          position: absolute;
          top: 0.55rem;
          right: 0.7rem;
          z-index: 4;
          padding: 0.15rem 0.4rem;
          border: 1px solid rgba(226, 184, 63, 0.45);
          background: rgba(9, 14, 22, 0.74);
          color: #e2b83f;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.625rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          line-height: 1.2;
          pointer-events: none;
          backdrop-filter: blur(2px);
        }

        .cyber-image {
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .cyber-frame:hover .cyber-image {
          transform: scale(1.04);
        }

        /* ==============================================
           CYBERTRONIAN IMAGE FRAMES
        ============================================== */

        .cyber-frame {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          padding: 7px;

          background:
            linear-gradient(
              145deg,
              #687582 0%,
              #303d49 18%,
              #151e29 55%,
              #46515c 100%
            );

          border: 1px solid rgba(180, 194, 208, .55);

          clip-path: polygon(
            0 15px,
            15px 0,
            calc(100% - 23px) 0,
            100% 23px,
            100% calc(100% - 15px),
            calc(100% - 15px) 100%,
            23px 100%,
            0 calc(100% - 23px)
          );

          transition:
            border-color .3s ease,
            background .3s ease,
            filter .3s ease;
        }

        /* Inner metallic border */

        .cyber-frame::before {
          content: "";
          position: absolute;
          inset: 3px;
          z-index: 2;
          pointer-events: none;

          border: 1px solid rgba(205, 216, 226, .3);

          clip-path: polygon(
            0 12px,
            12px 0,
            calc(100% - 18px) 0,
            100% 18px,
            100% calc(100% - 12px),
            calc(100% - 12px) 100%,
            18px 100%,
            0 calc(100% - 18px)
          );
        }

        /* Red Energon top strip */

        .cyber-frame::after {
          content: "";
          position: absolute;
          top: 0;
          left: 18px;
          width: 42px;
          height: 3px;
          z-index: 5;
          pointer-events: none;

          background: linear-gradient(
            90deg,
            #b83232,
            #ed7770
          );

          box-shadow: 0 0 9px rgba(184, 50, 50, .65);
        }

        .cyber-frame:hover {
          border-color: rgba(226, 184, 63, .9);
          filter: drop-shadow(0 0 8px rgba(184, 50, 50, .22));
        }

        .cyber-filter {
          clip-path: polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 9px 100%, 0 calc(100% - 9px));
          transition: color .2s ease, background .2s ease, border-color .2s ease;
        }

        .cyber-filter-active {
          border-color: #e2b83f;
          background: linear-gradient(120deg, #9f252c, #571e29);
          box-shadow: 0 0 12px rgba(184, 50, 50, .2);
        }

        .cyber-filter:not(.cyber-filter-active):hover {
          border-color: #777bd0;
          background: #292b43;
        }

        /* Photo frame well */

        .cyber-image-well {
          position: absolute;
          inset: 7px;
          overflow: hidden;

          background: #090e16;

          clip-path: polygon(
            0 9px,
            9px 0,
            calc(100% - 15px) 0,
            100% 15px,
            100% calc(100% - 9px),
            calc(100% - 9px) 100%,
            15px 100%,
            0 calc(100% - 15px)
          );
        }

        .photo-well {
          display: grid;
          place-items: center;
          background:
            radial-gradient(ellipse at 50% 35%, rgba(119, 123, 208, .16), transparent 58%),
            linear-gradient(145deg, #161f2a, #090e16 72%);
        }

        .photo-frame-art {
          position: relative;
          display: grid;
          width: 78%;
          height: 78%;
          place-items: center;
          border: 1px dashed rgba(174, 184, 193, .5);
          background:
            linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
          background-size: 18px 18px;
          transition: border-color .35s ease;
        }

        .photo-number {
          position: absolute;
          top: .55rem;
          right: .65rem;
          color: #9ca8b5;
          font-size: .75rem;
          letter-spacing: .12em;
        }

        .photo-mark {
          display: grid;
          width: 2.75rem;
          height: 2.25rem;
          place-items: center;
          border: 1px solid rgba(226, 184, 63, .7);
          color: #e2b83f;
          font-size: 1.25rem;
        }

        .cyber-frame:hover .photo-frame-art {
          border-color: rgba(226, 184, 63, .8);
        }

        /* Frame corner details */

        .cyber-corner {
          position: absolute;
          z-index: 6;
          width: 14px;
          height: 14px;
          pointer-events: none;
        }

        .cyber-corner-tl {
          top: 3px;
          left: 3px;
          border-top: 2px solid #d34a4a;
          border-left: 2px solid #d34a4a;
        }

        .cyber-corner-br {
          bottom: 3px;
          right: 3px;
          border-bottom: 2px solid #8588d9;
          border-right: 2px solid #8588d9;
        }

        /* Small mechanical rivets */

        .cyber-rivet {
          position: absolute;
          z-index: 6;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #8996a2;
          box-shadow: 0 0 3px rgba(255,255,255,.4);
          pointer-events: none;
        }

        .cyber-rivet-tl {
          top: 5px;
          left: 22px;
        }

        .cyber-rivet-tr {
          top: 5px;
          right: 22px;
        }

        .cyber-rivet-bl {
          bottom: 5px;
          left: 22px;
        }

        .cyber-rivet-br {
          bottom: 5px;
          right: 22px;
        }

        /* Bottom Energon indicator */

        .cyber-energy-strip {
          position: absolute;
          right: 13px;
          bottom: 13px;
          z-index: 7;
          display: flex;
          align-items: center;
          gap: 4px;
          pointer-events: none;
        }

        .cyber-energy-strip span {
          display: block;
          height: 3px;
        }

        .cyber-energy-red {
          width: 17px;
          background: #c43b42;
          box-shadow: 0 0 6px rgba(196, 59, 66, .7);
        }

        .cyber-energy-gold {
          width: 9px;
          background: #e2b83f;
        }

        .cyber-energy-blue {
          width: 5px;
          background: #777bd0;
        }

        .cyber-accent-line {
          background: linear-gradient(90deg, #b83232, #e2b83f, #777bd0);
        }

      `}</style>

      {/* ------------------------------------------------
          CYBERTRON HUD BACKGROUND
      ------------------------------------------------ */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0f17]"
      >
        {/* Ambient red, blue and muted gold atmospheric washes */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 42% at 18% 12%, rgba(184,50,50,0.16), transparent 68%), radial-gradient(ellipse 52% 48% at 86% 26%, rgba(86,108,205,0.15), transparent 66%), radial-gradient(ellipse 50% 42% at 14% 86%, rgba(76,102,190,0.12), transparent 68%), radial-gradient(ellipse 38% 28% at 54% 94%, rgba(226,184,63,0.065), transparent 70%), linear-gradient(180deg, rgba(10,15,24,0.22) 0%, rgba(8,12,20,0.68) 100%)",
          }}
        />

        {/* Dual-scale faint technical grid */}
        <div className="cyber-grid absolute inset-0 opacity-75" />

        {/* Subtle atmospheric particle glints */}
        <div className="cyber-hud-particles absolute inset-0 opacity-80" />

        {/* Fine circuit traces and archive framing lines */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.22]"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Left trace */}
          <path d="M0 168H112L144 200H236" stroke="#777bd0" strokeWidth="1" />
          <circle cx="236" cy="200" r="2.5" fill="#e2b83f" />
          <path d="M0 540H78L108 510H194" stroke="#b83232" strokeWidth="1" />
          <circle cx="194" cy="510" r="2.5" fill="#b83232" />
          <path d="M48 760H176L208 792H340" stroke="#777bd0" strokeWidth="0.9" strokeDasharray="4 6" />
          <circle cx="48" cy="760" r="2" fill="#777bd0" />

          {/* Right trace */}
          <path d="M1440 212H1324L1292 244H1196" stroke="#b83232" strokeWidth="1" />
          <circle cx="1196" cy="244" r="2.5" fill="#e2b83f" />
          <path d="M1440 618H1340L1308 586H1220" stroke="#777bd0" strokeWidth="1" />
          <circle cx="1220" cy="586" r="2.5" fill="#777bd0" />
          <path d="M1384 128H1260L1236 104H1110" stroke="#e2b83f" strokeWidth="0.8" strokeOpacity="0.65" />

          {/* Faint architectural brackets */}
          <path d="M36 132V98H70" stroke="#9aa8b8" strokeWidth="1" />
          <path d="M1404 132V98H1370" stroke="#9aa8b8" strokeWidth="1" />
          <path d="M36 788V822H70" stroke="#9aa8b8" strokeWidth="1" />
          <path d="M1404 788V822H1370" stroke="#9aa8b8" strokeWidth="1" />

          {/* Crosshair reticles */}
          <g stroke="#9aa8b8" strokeWidth="0.8" strokeOpacity="0.6">
            <path d="M312 138V154M304 146H320" />
            <path d="M1128 730V746M1120 738H1136" />
            <circle cx="720" cy="450" r="190" strokeOpacity="0.18" strokeDasharray="3 9" />
          </g>
        </svg>

        {/* Faint edge ruler ticks */}
        <div className="cyber-hud-ruler-y absolute top-28 bottom-16 left-3 hidden w-2 opacity-60 sm:block" />
        <div className="cyber-hud-ruler-y absolute top-28 bottom-16 right-3 hidden w-2 opacity-60 sm:block" />

        {/* Subtle perimeter index markings and muted gold indicators */}
        <div className="cyber-display absolute top-28 left-7 hidden items-center gap-2 text-[9px] tracking-[0.26em] text-[#8fa0b2]/45 sm:flex">
          <span className="h-1.5 w-1.5 bg-[#e2b83f]/65" />
          <span>ARC // 01</span>
          <span className="text-[#777bd0]/60">::</span>
          <span>SEC-A04</span>
        </div>

        <div className="cyber-display absolute top-28 right-7 hidden items-center gap-2 text-[9px] tracking-[0.26em] text-[#8fa0b2]/45 sm:flex">
          <span>NODE-08</span>
          <span className="text-[#b83232]/70">::</span>
          <span>INDEX 01–08</span>
          <span className="h-1.5 w-1.5 bg-[#e2b83f]/65" />
        </div>

        <div className="cyber-display absolute bottom-10 left-7 hidden items-center gap-2 text-[9px] tracking-[0.24em] text-[#8fa0b2]/40 lg:flex">
          <span className="h-px w-8 bg-[#b83232]/50" />
          <span>X:001 // Y:004</span>
        </div>

        <div className="cyber-display absolute right-7 bottom-10 hidden items-center gap-2 text-[9px] tracking-[0.24em] text-[#8fa0b2]/40 lg:flex">
          <span>GRID 04×02</span>
          <span className="h-px w-8 bg-[#777bd0]/50" />
        </div>

        {/* Soft bottom vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, transparent 52%, rgba(6,10,16,0.58) 100%)",
          }}
        />
      </div>

      {/* ------------------------------------------------
          MAIN CONTENT
      ------------------------------------------------ */}

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <header
          ref={headingRef}
          className="mb-10 flex flex-col items-center text-center"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10 bg-[#b83232]" aria-hidden="true" />
            <span className="cyber-display text-xs font-bold tracking-[0.2em] text-[#e2b83f]">
              YUVAAN // PHOTO ARCHIVE
            </span>
            <span className="h-px w-10 bg-[#777bd0]" aria-hidden="true" />
          </div>

          <h1 className="cyber-display cyber-title text-4xl font-black tracking-[0.08em] uppercase sm:text-6xl md:text-7xl">
            The Gallery
          </h1>

          <div className="mt-5 flex items-center gap-2" aria-hidden="true">
            <span className="h-1 w-14 bg-[#b83232]" />
            <span className="h-1 w-7 bg-[#e2b83f]" />
            <span className="h-1 w-3 bg-[#777bd0]" />
          </div>

          <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-[#c0c8d0]">
            Browse the Yuvaan photo archive.
          </p>
        </header>

        <section className="mb-8" aria-label="Gallery filters">
          <div className="mb-5 flex items-center justify-between border-b border-[#89949e]/40 pb-3">
            <div className="flex items-center gap-3">
              <span className="h-4 w-1 bg-[#b83232]" aria-hidden="true" />
              <h2 className="cyber-display text-xs font-bold tracking-[0.15em] text-[#e2b83f] uppercase sm:text-sm">
                Filter by category
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {GALLERY_CATEGORIES.map((category) => {
              const selected = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  aria-controls="gallery-grid"
                  onClick={() => setSelectedCategory(category)}
                  className={`cyber-filter border px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b83f] ${
                    selected
                      ? "cyber-filter-active text-white"
                      : "border-[#89949e]/50 bg-[#18212c]/90 text-[#c0c8d0]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        <div
          ref={galleryRef}
          id="gallery-grid"
          aria-live="polite"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
        >
          {filteredItems.map((item, index) => {
            const lightboxIndex = lightboxItems.findIndex(
              (photo) => photo.id === item.id
            );
            const frame = (
              <>
                <div
                  className={`cyber-image-well ${item.resolvedImageSrc ? "" : "photo-well"}`}
                >
                  {item.resolvedImageSrc ? (
                    <>
                      <Image
                        src={item.resolvedImageSrc}
                        alt={`Gallery photo ${item.displayNumber}`}
                        fill
                        loading={index < 4 ? "eager" : "lazy"}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="cyber-image object-cover object-center"
                      />
                      <span className="photo-index-badge" aria-hidden="true">
                        {item.displayNumber}
                      </span>
                    </>
                  ) : (
                    <div className="photo-frame-art" aria-hidden="true">
                      <span className="photo-number">{item.displayNumber}</span>
                      <span className="photo-mark">+</span>
                    </div>
                  )}
                </div>

                <span className="cyber-corner cyber-corner-tl" />
                <span className="cyber-corner cyber-corner-br" />
                <span className="cyber-rivet cyber-rivet-tl" />
                <span className="cyber-rivet cyber-rivet-tr" />
                <span className="cyber-rivet cyber-rivet-bl" />
                <span className="cyber-rivet cyber-rivet-br" />

                <div className="cyber-energy-strip" aria-hidden="true">
                  <span className="cyber-energy-red" />
                  <span className="cyber-energy-gold" />
                  <span className="cyber-energy-blue" />
                </div>
              </>
            );

            return item.resolvedImageSrc ? (
              <button
                key={item.id}
                type="button"
                className="cyber-frame relative aspect-square cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2b83f]"
                aria-label={`View gallery photo ${item.displayNumber}`}
                onClick={() => setActiveIndex(lightboxIndex)}
              >
                {frame}
              </button>
            ) : (
              <div key={item.id} className="cyber-frame relative aspect-square">
                {frame}
              </div>
            );
          })}
        </div>
      </main>

      {activeItem?.resolvedImageSrc && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080d]/95 p-3 backdrop-blur-sm sm:p-6"
          onClick={closeViewer}
        >
          <div
            className="relative flex h-[min(82vh,850px)] w-full max-w-6xl flex-col border border-[#89949e]/50 bg-[#111820] p-3 shadow-2xl sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#89949e]/30 pb-3">
              <p className="cyber-display text-[10px] font-bold tracking-[0.18em] text-[#e2b83f] uppercase sm:text-xs">
                {activeItem.displayNumber}
              </p>
              <button
                type="button"
                onClick={closeViewer}
                aria-label="Close photo viewer"
                autoFocus
                className="flex h-9 w-9 items-center justify-center border border-[#89949e]/60 text-xl text-white transition hover:border-[#e2b83f] hover:text-[#e2b83f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b83f]"
              >
                &times;
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1 touch-pan-y bg-[#090e16]"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <Image
                key={activeItem.id}
                src={activeItem.resolvedImageSrc}
                alt={`Gallery photo ${activeItem.displayNumber}`}
                fill
                priority
                sizes="100vw"
                className="object-contain p-2 sm:p-5"
              />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#89949e]/30 pt-3">
              <button
                type="button"
                onClick={previousImage}
                aria-label="Previous photo"
                className="flex h-10 w-12 items-center justify-center border border-[#89949e]/50 text-2xl text-white transition hover:border-[#e2b83f] hover:text-[#e2b83f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b83f]"
              >
                &#8249;
              </button>
              <span className="cyber-display text-[10px] font-bold tracking-[0.18em] text-[#c0c8d0]">
                {String(activeIndex + 1).padStart(2, "0")} / {String(lightboxItems.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next photo"
                className="flex h-10 w-12 items-center justify-center border border-[#89949e]/50 text-2xl text-white transition hover:border-[#e2b83f] hover:text-[#e2b83f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b83f]"
              >
                &#8250;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
