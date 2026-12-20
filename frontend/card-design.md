# Redesign Featured Festival Events — 3D Comic-Con Crystal Carousel

Redesign the existing **Featured Festival Events** section of the Yuvaan website using the attached reference image as the primary visual specification.

The objective is to replace the existing static rectangular event cards with an immersive, horizontally scrollable, 3D crystal collectible-card carousel that follows the festival's Comic-Con visual identity.

## 1. Visual direction

The section should feel like a collection of unlockable event cards from a comic-book-inspired video game.

- Preserve the existing Comic-Con theme and visual identity.
- Use bold comic typography, thick outlines, halftone textures, angular shapes and illustrated elements.
- Introduce faceted, translucent crystal card borders with visible geometric surfaces, refraction-inspired highlights and realistic depth.
- Use a red and orange comic-book background with subtle halftone patterns, action lines and cityscape silhouettes.
- Keep the existing yellow comic-style section heading and View All Events button.
- Avoid generic glassmorphism, excessive gradients, rounded SaaS-style components and unnecessary decorative elements.

The result should look deliberately art-directed rather than like a generic AI-generated website.

## 2. Event-specific artwork and colors

Every event must have its own visual identity. Do not reuse the same illustration or color palette across multiple events.

Each card should contain:

- A unique, high-quality comic-book illustration representing the actual event.
- An event-specific primary and secondary color palette.
- Crystal facets and reflections matching that palette.
- Themed decorative elements integrated into the artwork.
- A darkened lower content area to maintain text readability.

Example visual identities:

| Event | Crystal palette | Custom artwork |
|---|---|---|
| Symphony Clash | Purple, magenta, pink | Electric guitarist performing on a concert stage |
| HackYuvaan | Electric cyan, cobalt blue | Programmer surrounded by futuristic computers and AI interfaces |
| Apex Arena | Crimson, orange, red | Competitive esports player inside a gaming arena |
| Dance competition | Amber, gold, orange | Dynamic dancers with comic motion trails |
| Robotics | Emerald, teal, silver | Mechanical robots and futuristic machinery |
| Photography | Indigo, violet, silver | Photographer surrounded by comic-style camera flashes |
| Fashion show | Rose, burgundy, gold | Stylized runway models and spotlights |
| Quiz competition | Yellow, amber, navy | Comic-style intellectual showdown |
| Literary events | Deep blue, parchment, gold | Books, typography and illustrated storytelling elements |
| Sports events | Green, lime, white | Dynamic athletes in action |

These are illustrative mappings. Inspect the actual event dataset and create appropriate artwork and palettes for every existing event.

All illustrations must follow a consistent comic-book art direction: cel shading, bold ink outlines, dramatic composition, halftone shading and strong contrast.

Use individual local image assets for each event. Do not use emojis, generic stock photographs or repeated placeholder artwork.

## 3. Carousel layout

Implement a horizontal 3D cover-flow carousel.

The currently focused event should always occupy the center of the section.

Desktop composition:

- One large, fully visible active card in the center.
- Two smaller adjacent cards on either side.
- Partial previews of additional cards near the outer edges.
- Previous and next navigation arrows.
- Crystal-shaped pagination indicators below the carousel.

Suggested desktop dimensions:

- Active card width: 460–500px.
- Active card height: 540–600px.
- Adjacent cards: approximately 85% of the active card's size.
- Outer cards: approximately 65–75% of the active card's size.
- Section height: approximately 750–850px.

Use responsive sizing rather than rigid dimensions.

## 4. 3D focus behavior

The active card must visibly pop out toward the viewer.

Implement actual CSS 3D transforms using perspective, translateZ, rotateY and scale.

Suggested transform configuration:

- Carousel perspective: 1200–1600px.
- Active card: scale(1), rotateY(0deg), translateZ(100px).
- Left adjacent card: scale(0.85), rotateY(18deg).
- Right adjacent card: scale(0.85), rotateY(-18deg).
- Distant cards: smaller scale, increased rotation and reduced opacity.

The active card should receive:

- Stronger crystal edge highlights.
- Increased visual depth.
- A subtle floating animation.
- A soft colored glow matching its event palette.
- A golden or white focus highlight.
- A subtle illuminated platform or reflection underneath.

Inactive cards should retain their own colors and artwork but appear slightly recessed.

When focus changes, smoothly animate the previous active card backward while the newly selected card moves forward.

Use natural spring-like transitions lasting approximately 400–600ms. Avoid abrupt scaling or exaggerated bouncing.

## 5. Crystal card construction

The cards should resemble thick, polished, faceted gemstones rather than ordinary glass rectangles.

Construct each card using separate visual layers:

1. Extruded crystal silhouette.
2. Angular outer border.
3. Polygonal crystal facets.
4. Colored reflective edge highlights.
5. Event illustration.
6. Dark content overlay.
7. Event metadata and interactive controls.
8. Active-state lighting and reflections.

Use CSS clip-path polygons, layered pseudo-elements, SVG geometry and CSS transforms where appropriate.

The crystal facets should have irregular triangular surfaces with different highlight intensities, creating the illusion of light passing through a gemstone.

Do not simply apply backdrop-filter and a glowing border to a rectangular div.

Keep the card text as real HTML, not baked into the event illustration.

## 6. Card content hierarchy

Every card should display:

- Event category badge at the top left.
- Festival day badge at the top right.
- Custom event illustration occupying approximately 40% of the card.
- Large, bold, comic-style event title.
- Short event description.
- Venue.
- Team size.
- Registration status.
- Read Event Rulebook button.

Use angular buttons that follow the crystal silhouette.

The active card's button should use a brighter version of its event-specific accent color.

Preserve all existing event data, registration statuses, links and rulebook functionality.

## 7. Interactions

Support all of the following:

- Horizontal mouse-wheel or trackpad scrolling within the carousel without trapping ordinary vertical page scrolling.
- Click-and-drag navigation.
- Touch swiping on mobile.
- Previous and next arrow controls.
- Keyboard arrow navigation when the carousel is focused.
- Clicking an inactive card brings it into focus.
- Clicking a pagination indicator navigates directly to its event.
- Smooth snapping to the nearest event.
- Seamless looping between the first and last events.

Add subtle pointer-based parallax to the focused card:

- Maximum rotation of approximately 5–8 degrees.
- Crystal highlights respond to pointer movement.
- The artwork and content layers move at slightly different depths.
- Reset smoothly when the pointer leaves.

Do not enable automatic carousel advancement by default.

## 8. Dynamic environment

The surrounding environment should subtly react to the currently focused event.

For example:

- HackYuvaan introduces cyan ambient lighting.
- Symphony Clash introduces purple and magenta lighting.
- Apex Arena introduces crimson and orange lighting.

Transition ambient lighting smoothly as focus changes.

The underlying red Comic-Con background should remain consistent with the rest of the website. Event-specific lighting should enhance the theme, not replace it.

## 9. Responsive design

Desktop:
- Full 3D cover-flow composition with adjacent cards and outer previews.

Tablet:
- One prominent active card with partial adjacent cards.
- Reduced perspective and decorative effects.

Mobile:
- One centered card occupying approximately 85–90% of the viewport width.
- Partial previews of neighboring cards.
- Native-feeling swipe navigation.
- Reduced crystal lighting and parallax effects.
- No horizontal page overflow.
- All text and buttons remain readable and accessible.

## 10. Architecture and implementation

Inspect the existing project structure, dependencies, event dataset and design system before implementing anything.

Reuse the current framework and styling approach.

Create reusable components for:

- FeaturedEventsSection
- CrystalEventCarousel
- CrystalEventCard
- CrystalFacets
- EventArtwork
- CarouselNavigation
- CrystalPagination

Extend the existing event data model where necessary with presentation properties such as:

- artwork
- primaryColor
- secondaryColor
- glowColor
- backgroundColor
- artworkPosition

Keep event-specific presentation configuration separate from carousel logic.

Prefer CSS 3D transforms and lightweight SVG effects over Three.js or WebGL unless a genuine rendering requirement justifies them.

Do not introduce unnecessary heavy dependencies.

## 11. Performance and accessibility

- Target smooth 60 FPS carousel animations on ordinary laptops.
- Animate transforms and opacity wherever possible.
- Avoid continuous layout recalculations.
- Lazy-load distant event artwork.
- Preload the active and adjacent event artwork.
- Use optimized WebP or AVIF image assets.
- Respect prefers-reduced-motion.
- Provide accessible navigation labels and visible keyboard focus.
- Maintain sufficient text contrast.
- Prevent layout shifts while artwork loads.
- Avoid unnecessary continuous JavaScript animation loops.

## 12. Implementation constraints

- Modify only the Featured Festival Events section and its supporting components unless shared changes are necessary.
- Do not redesign unrelated sections.
- Do not change existing backend APIs.
- Do not replace real event data with hardcoded demonstration content.
- Preserve all existing navigation and event functionality.
- Do not use the attached reference image as a single background or screenshot.
- Reconstruct the reference as real, responsive, interactive frontend components.
- If image-generation capabilities are unavailable, prepare a separate artwork manifest containing the required illustration prompt, filename and palette for every event. Do not silently substitute generic stock images.

## 13. Verification

After implementation:

- Run the existing lint, type-check, test and build commands.
- Inspect the section in a browser at desktop, tablet and mobile viewport sizes.
- Verify carousel scrolling, swiping, keyboard navigation and focus transitions.
- Verify that every event has a distinct visual identity.
- Check for clipping, overlapping text, broken links and horizontal overflow.
- Compare the rendered result against the attached reference image.
- Refine the implementation until the composition, crystal geometry, typography, spacing and visual hierarchy closely match the reference.

Do not stop after producing a basic functional carousel. The visual quality is a primary acceptance criterion.

The final result should feel like browsing a collection of premium, animated, crystal-encased comic-book event cards inside a video game interface.