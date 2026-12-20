# Yuvaan 2027 — The Comic Vault
## Codex implementation prompt

Redesign the dedicated Events page using the approved attic reference image as the primary visual target. Implement a real, responsive, interactive page, not a flattened screenshot. Preserve the existing navbar, event dataset, routes and registration functionality. Do not modify unrelated pages.

## 1. Art direction

Create an abandoned comic collector's attic: aged timber rafters, warm amber sunlight entering through a dusty window, deep brown and charcoal shadows, old crates, stacks of comics, lanterns and interconnected spiderwebs. The scene should feel like a carefully composed vintage comic panel, not a generic horror game. Keep the background atmospheric and subordinate to the books. Use separate optimized background and foreground assets; avoid baking UI into the background.

## 2. Heading hierarchy

- Keep the existing navy navigation bar and yellow Game Site Entry CTA.
- Use a semantic H1 reading EVENTS, in oversized yellow italic comic lettering with a black ink outline and restrained red splash silhouette.
- Add THE YUVAAN COMIC VAULT as a smaller cream-colored angular caption beside the heading.
- Use responsive heading sizing (48–72px desktop, 36–48px mobile). Keep the heading clear of the web anchors and books.
- Do not add a redundant View All Events button: this is already the complete events page.

## 3. Layout

- Exactly three books per row on desktop, two on tablet and one on narrow mobile screens.
- Render every actual event as its own independently selectable book. No generic 'and more' card, carousel, hidden events or horizontal scrolling.
- Use normal vertical page scrolling to reveal subsequent rows. Extend the attic walls and web network naturally as the page grows; place the floor at the end of the collection.
- Desktop starting dimensions: 250–300px book width, approximately 3:4 aspect ratio, 48–72px horizontal gap, 60–100px vertical gap including web connectors. Adjust to the reference and available viewport.
- Center the collection within the attic. Reserve side gutters for environmental props. Keep all titles and covers visible without overlap.
- Apply slight deterministic rotations (roughly -5 to +5 degrees) and small vertical offsets for natural asymmetry.

## 4. Interconnected web suspension

The web network is the defining feature. Do not use plain ropes, isolated vertical strings or metal chains.

- Anchor the first row to wooden rafters using branching, tensioned spider silk.
- Connect neighboring books with sagging silk strands and radial web junctions.
- Suspend each subsequent book from the bottom corners or lower attachment points of the book above it, creating three cascading chains interconnected horizontally.
- Use irregular radial spokes, curved spiral cross-strands and fine secondary threads. Make attachment points physically believable.
- Render webs as responsive SVG paths behind the books, with warm highlights and subtle shadows. Use measured attachment coordinates and update on resize; do not rely on fixed screenshot coordinates.
- Keep strands away from titles and important cover artwork. Avoid excessive decorative webs across the entire viewport.
- When a book moves, its attached strands should follow. Neighboring books may react subtly, without large unstable swings.

## 5. Physical comic books

Each event is a vintage printed comic issue, not a crystal card, phone or generic UI panel.

- Visible spine, layered cream paper edges, thin cover thickness and slight perspective.
- Worn corners, subtle print grain, halftone textures and restrained ink imperfections.
- Strong title typography, YUVAAN '27 masthead, unique issue number and optional decorative barcode.
- Use real HTML text for titles and accessible controls. Keep the cover uncluttered; move descriptions, venue, team size, rules and registration information into the details view.
- Give each event its own palette while maintaining consistent book geometry and typography.

## 6. Authentic cover imagery

Do not generate cartoon characters, AI sprites or synthetic photographs as final cover assets. Prefer actual previous Yuvaan event photographs, approved event posters, or appropriately licensed photographs of real objects and performers. Apply a consistent editorial comic-print treatment using duotone, halftone, contrast and ink textures.

| Event example | Palette | Photographic subject |
| --- | --- | --- |
| Fashion Show | Magenta, black, cream | Actual runway photograph |
| Rap Battle Cypher | Crimson, orange | Handheld microphone or live rap performance |
| Singing | Cobalt, cream | Stage microphone or vocalist |
| Dance | Violet, amber | Dancer in motion or dance sneakers |
| Game Show | Blue, red | Controller, buzzer or actual game-show setup |
| Squid Game | Green, crimson | Geometric game props or approved costume photograph |

These are examples, not a replacement dataset. Inspect the actual event list and map each event to its own artwork. Reuse approved local assets where possible. If suitable photographs are missing, create an asset manifest specifying the subject, crop, filename, palette and licensing requirement. Do not claim synthetic assets are real photographs or silently use unlicensed imagery.

## 7. Interaction and motion

- On initial entry, books settle into their hanging positions with a short damped pendulum motion.
- At rest, use extremely subtle movement or no continuous animation.
- On hover or keyboard focus, straighten the selected book, bring it slightly forward, and strengthen its shadow. Keep adjacent books readable.
- On click or keyboard activation, open the selected comic into an accessible event details view, optionally using a short book-opening animation. Preserve existing routes and actions.
- On closing details, return focus to the originating book.
- Support touch without relying on hover. Respect prefers-reduced-motion and avoid scroll hijacking.

## 8. Implementation architecture

Inspect the existing framework, components, assets and event data before editing. Reuse existing dependencies and styling conventions. Suggested component boundaries: EventsPage, AtticScene, ComicVaultGrid, WebNetwork, ComicBook, EventDetails. Store cover asset paths, palette and issue metadata separately from event business data. Prefer CSS transforms, SVG and lightweight motion primitives over WebGL. Use a shared coordinate system for book attachment points and web paths. Optimize photographic assets as WebP or AVIF; lazy-load below-fold covers. Do not introduce heavy dependencies without justification.

## 9. Verification and acceptance

- Three independently accessible books per desktop row; every real event is represented.
- Books visibly hang from one another through interconnected webs rather than independent ropes.
- The attic environment is cohesive across the entire scrollable page.
- Covers use authentic approved photographic imagery or clearly identified temporary assets pending approval.
- Titles remain legible; no clipping, accidental overlap, horizontal overflow or obstructed interactions.
- Keyboard navigation, focus, event details and existing registration functionality work.
- Test desktop, tablet and mobile layouts; run existing lint, typecheck, tests and production build.
- Compare browser screenshots against the supplied reference and refine composition, spacing, web geometry, typography and lighting. Report missing assets and any deviations rather than claiming pixel-perfect completion without verification.

The final experience should feel like discovering a collection of forgotten comic issues in a superhero's attic. The environment tells the story, the webbing connects the collection, and each book is a clear entry point to an actual festival event.
