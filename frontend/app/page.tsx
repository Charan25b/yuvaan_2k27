"use client";

import React, { useEffect } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";

export default function HomePage() {
  // Always start at the top (Hero) when refreshing or loading the page
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
    }
  }, []);

  return (
    <div className="comic-home flex flex-col">
      {/* Hero section is always immediately visible at the top */}
      <HeroSection />
      <FeaturedEventsSection />
    </div>
  );
}
