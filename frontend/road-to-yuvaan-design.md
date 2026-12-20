# Road to Yuvaan — Schedule Redesign

## Implementation brief for Codex

Redesign the existing Yuvaan schedule page into a Lightning McQueen-led journey through a miniature Radiator Springs-inspired world. Preserve the existing Comic-Con identity, navigation, schedule data, time logic and working camera functionality. Do not rebuild unrelated pages.

The page must communicate the current event, next event and full daily schedule within seconds, even if the visitor never interacts with the map. The map is the primary visual experience, not the only way to access information.

## 1. Art direction

Use vintage Route 66 Americana, illustrated desert landscapes and retro roadside signage. The world should resemble a carefully composed miniature game environment, not a generic dashboard or a photorealistic AI background. Retain the existing Lightning McQueen asset; use approved existing assets for recognizable characters and buildings. Do not replace McQueen with a generic red car. If suitable assets are unavailable, use simple original vector scenery and flag missing assets for review.

### Design tokens

| Token | Value | Purpose |
|---|---|---|
| Paper | `#F5E7CA` | Page and information panels |
| Sand | `#DDB98B` | Map terrain |
| Rock | `#B96B43` | Desert formations |
| Ink | `#302A26` | Text and outlines |
| Asphalt | `#454443` | Road surface |
| Racing red | `#C92E25` | Current event and primary controls |
| Mustard | `#E8B33E` | Highlights and road signs |
| Turquoise | `#367F7C` | Secondary accents |
| Completed | `#54705A` | Completed event indicators |

Use existing festival display fonts where possible. Otherwise use a condensed bold display face such as Barlow Condensed for headings and a readable sans-serif such as Inter for information. Use tabular numerals for times. Avoid excessive gradients, glassmorphism, neon glows and oversized rounded cards.

## 2. Desktop composition

Reference viewport: 1440 × 900. Measurements are targets, not fixed viewport requirements. Preserve the global navigation height. Use 32 px horizontal page padding, 16–24 px section gaps and a 12-column grid.

```text
┌──────────────── Existing festival navigation ────────────────┐
│ ROAD TO YUVAAN                        Day 01 / Day 02 / ... │
│ Follow McQueen through the festival.                         │
├───────────────────────────────────────────┬─────────────────┤
│ Explore the Map | Ride with McQueen       │ HAPPENING NOW   │
│                                           │ Event name      │
│        MINIATURE DESERT WORLD             │ Time / venue    │
│     01 ─── 02 ─── 03 ─── 04              │                 │
│          McQueen + active destination     │ UP NEXT         │
│                                           │ Event / time    │
│  Start / Finish     Map controls          │ View details    │
├───────────────────────────────────────────┴─────────────────┤
│ TODAY'S SCHEDULE                                             │
│  ✓ 09:00 ───── ✓ 10:30 ───── ● 12:00 ───── ○ 17:00          │
│  Event name     Event name    Event name    Event name       │
└─────────────────────────────────────────────────────────────┘
```

Header: title 44–56 px, supporting text 14–16 px, day selector aligned right. Use a compact header rather than a separate oversized hero. Main content: map spans 9 columns and event information spans 3 columns (minimum sidebar width 280 px). Map target height 480–560 px; fit to available viewport without clipping destinations. The schedule strip follows the map in normal document flow. Do not force everything above the fold at the cost of readability.

## 3. The miniature world

Replace the flat ribbon-like track with a continuous asphalt road. Use an orthographic or subtly isometric view consistently across all assets. Draw the road with SVG paths or retain the existing renderer if it already supports camera transforms. Use a dark road surface, pale edge lines, dashed yellow center markings, gentle curves and a clearly marked start/finish. Keep the entire route legible in overview mode. Use direction arrows where the route is ambiguous.

Compose the scenery around the road: layered sandstone mesas, sparse cacti, small roadside buildings, utility poles and retro signs. Add soft contact shadows to objects. Keep scenery away from labels and road intersections. Avoid huge empty spaces, decorative elements crossing the road, dense textures behind text, or scenery that looks interactive when it is not.

Use one distinct destination per event, placed beside the road. Example visual associations (not actual venues): inauguration → starting gate; HackQuest → mechanic garage; cosplay → custom paint shop; Battle of the Bands → roadside concert stage. Generate the actual destinations from existing event data, not these examples. Reuse scenery intelligently for larger schedules.

## 4. Checkpoints and event states

Every checkpoint has a number, readable event name and time. At normal overview zoom, show compact roadside sign labels; use collision-aware placement and leader lines when necessary. At smaller zoom levels, prioritize numbers and the current event label. The schedule remains fully accessible regardless of zoom.

| State | Appearance |
|---|---|
| Completed | Muted sign, checkmark, explicit Completed label in details |
| Happening now | Red outlined sign, larger title, Now label, subtle emphasis |
| Upcoming | Cream sign, dark outline, scheduled time |
| Selected | Distinct focus outline independent of live state |

Only the active or user-selected checkpoint expands. Avoid multiple floating cards obscuring the track. Clicking a checkpoint opens its information in the sidebar and highlights the corresponding schedule item. Hover is an enhancement, never the only way to reveal information. The sidebar shows the selected event with a clear Back to live action if selection differs from the actual current event.

## 5. McQueen behavior

McQueen is the primary visual focal point. Use the existing sprite or model with consistent perspective, a contact shadow and correct orientation along the road tangent. Target visible car size 48–72 px in desktop overview, larger in chase mode. Do not stretch the asset.

Derive position from the existing authoritative schedule clock. Park at the active destination during its event window; travel toward the next stop during gaps. If the existing data lacks end times, use existing status logic rather than inventing durations. Before the first event, park at the start; after the final event, park at the finish. For overlapping events, show all active events in the information panel and use the existing primary-event rule or a documented deterministic fallback for the car. Never let preview interactions alter the live clock.

Animate steering smoothly, add a small dust trail only while moving, and optionally use a brief KA-CHOW! arrival effect. Do not replay arrival effects on every render or polling update. Respect reduced-motion preferences. Audio is optional and off by default.

## 6. Camera and interaction

- **Explore the Map:** default; fit the entire route with sufficient padding. Allow zoom and pan with visible reset controls.
- **Ride with McQueen:** follow the car with a damped camera, maintaining forward visibility and readable labels. Do not obscure the current event with controls.
- Clicking a destination previews it without changing live progress. Return to live restores the current position and selection.
- Day switching changes the displayed schedule and route. Clearly label historical and future days; never imply they are live.
- Use 250–450 ms camera transitions, with instant transitions for reduced motion. Keep controls keyboard accessible and use visible focus rings.

## 7. Information hierarchy

The header answers which day is displayed. The sidebar answers what is happening now and what is next. The map shows where McQueen is in the journey. The bottom schedule answers when every event occurs.

Sidebar: current status label (12 px uppercase), event title (24–28 px bold), time and venue (14–16 px), concise description if available, and a single primary event-details action if an existing destination exists. Next-event block is smaller and separated by a thin rule. Use explicit gap, before-start and day-complete states. Do not fabricate venues, descriptions or countdowns.

Bottom schedule: chronological items with time, title and status. Use a connected route line and numbered markers. For many events, allow horizontal scrolling with visible affordances and automatically bring the live item into view initially; do not fight manual scrolling. Provide an accessible full schedule list on narrow screens. Do not use color alone for status.

## 8. Responsive layout

At widths below 1024 px, reduce outer padding to 20 px and move the information panel below the map if the map would become cramped. Below 640 px, use 12–16 px padding, 32–36 px heading, compact day tabs, a prominent current-event summary above the map, and a map approximately 320–400 px high. Place the chronological schedule below it as a vertical list. Avoid horizontal page overflow. Keep interactive targets at least 44 × 44 px. Ensure pinch/drag interactions do not trap normal page scrolling.

## 9. Engineering constraints

Inspect the existing repository before changing code. Reuse the existing schedule model, routing, clock, assets and rendering stack. Separate schedule state from map rendering and camera state. Use a shared coordinate system for the road, destinations, car and labels. Avoid new heavy 3D dependencies unless the existing implementation requires them. Prefer SVG/CSS or existing canvas rendering. Animate transforms rather than triggering full layout recalculations. Lazy-load scenery where useful, and avoid continuous animation loops when the page is hidden. Keep a text-based schedule available if map assets fail to load.

Suggested component boundaries (adapt names to the repository): ScheduleHeader, JourneyMap, DestinationMarker, McQueenSprite, CameraControls, LiveEventPanel, ScheduleTimeline. Do not introduce duplicate data sources or hardcode sample events.

## 10. Acceptance criteria

- A first-time visitor can identify the current event, next event and their times without learning the map controls.
- McQueen is recognizable and the route is visibly a road, not a colored ribbon.
- Every event is discoverable through the schedule and its corresponding destination.
- Labels do not overlap the car, other labels or controls at supported viewport sizes.
- Overview and chase modes feel meaningfully different and work with day switching.
- Completed, current, upcoming and selected states are distinguishable without relying solely on color.
- Live progression remains correct across refresh, background tabs, day changes, gaps and overlapping events.
- Desktop and mobile layouts work without clipping or page overflow; keyboard and reduced-motion behavior are verified.
- Existing navigation, event details and schedule functionality remain intact.

## Delivery instructions

Implement the redesign in the existing project, not as an isolated mockup. First inspect the current page and available assets, then implement the layout, road and scenery, checkpoint states, camera behavior and responsive treatment. Run the project's existing checks and inspect the result at 1440 × 900, 1024 × 768 and 390 × 844. Report changed files, verification results and missing assets or unresolved behavior. Do not claim pixel-perfect implementation without visual verification.

This document is a proposed design specification, not a measured reproduction of a generated mockup. The palette, layout dimensions, destination metaphors and animation timings are design choices; adapt them to the existing site while preserving the hierarchy and behavior described above.
