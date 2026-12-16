# Homepage title motion and branding

Scope: landing route `/` only. Standalone Events, Schedule, Merchandise, Sponsors, Team, Gallery and Contact pages are not edited. The supplied navbar logo is selected only on `/`; other routes retain their existing brand mark.

## Current interaction

There is no pause/parallax button. The existing comic rails loop automatically behind the title. The background is made from local comic images, not a video. Off-screen/hidden animation is suspended to save work, and OS reduced motion is respected.

The title and its closed red cloud scale together in one SVG. The hero centers the title group in the viewport below the sticky header. Scrolling reveals the two outer comic rails, expanding the artwork from three rolling columns to five. The five-column grid scales as a unit and eases toward the scroll position. The panels continue rolling independently. Tall phone screens also show the festival month and venue above the title.

## Adjustments

- Edit the cloud path and lettering in `components/home/HeroSection.tsx`. Keep the rotated outline within the SVG viewBox. Update the heading's accessible label if the words change.
- Set the panels in `HERO_IMAGES`. Each rail repeats five sequences and advances one sequence every 32 seconds.
- Keep `--header-height` in `components/home/HeroSection.module.css` aligned with the navbar height including its border.

## Verification

Run `node --test tests/hero-title-motion.test.mjs` from the frontend directory to check rail reveal, reverse scrolling, reduced motion and cleanup. Check the cloud in portrait and landscape with enlarged text.
