"use client";

import React, { useEffect } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedEventsSection } from "@/components/home/FeaturedEventsSection";

export default function HomePage() {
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
      <HeroSection />
      <FeaturedEventsSection />
    </div>
  );
}
