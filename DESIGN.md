# Afterglow design system (private prototype)
- 8-point grid: 8, 16, 24, 32, 40, 48, 56, 64, 80, 96 and 128 px; small border/optical alignment exceptions.
- Intended 60/30/10 hierarchy, not a measured pixel ratio: midnight navy for surfaces; dusk violet for secondary scenery; amber sunrise for focal elements and primary controls. Mint reserved for success indicators.
- Space Grotesk display, DM Sans body. Fluid display heading 48–88 px, 16 px body, 14 px general labels, 12 px secondary metadata.
- Three.js r170 uses physical card geometry and procedural textures. GSAP 3.13 with ScrollTrigger drives the scroll sky and resolves interaction feedback. Locally vendored package builds, with vendor license notices retained.
- The hero takes the visitor from sunset through night to morning. The Three.js CSS3D path retains cursor-reactive perspective when WebGL is disabled; 3D controls and links remain accessible even without either renderer, and animation respects reduced-motion preferences.
- This is a separate private design concept, not the public Portfolio repository.

## Packet Run
The dispatch is a replayable fictional data-delivery game with a procedural isometric city, challenge/explore difficulties, energy management, turn-based sentries, collectible crystals, touch and keyboard controls, and device-local high score. Animated procedural stars and sun bloom follow the existing scroll-driven sky; the pause control and reduced-motion preference suppress ambient movement. The factual portfolio metrics remain separate from arcade scores.

## Signal Flight
Real-time aerial courier alongside the original Packet Run puzzle. The cached original illustrated city and live traffic, rotating sentries, trails, tactical radar and pulsing destination beacons are procedurally rendered. Timed mode uses velocity, boost regeneration, shield collisions, energy cells and sequential pickup/delivery; Free flight removes timer and hazards. Pointer targeting, keyboard steering, touch direction buttons and a pause/resume overlay support different input devices. Flight automatically pauses when hidden or out of view. Local-device best scores are kept separate from real GitHub statistics.

## Integrated project journey
Signal Flight is now the selected-work navigation surface instead of a separate arcade. Project tabs, hero exploration links, map landmarks and delivered signals share one selection and reveal actual case-study details in the adjacent dossier. Explore is the default; guided routes collect the selected project's packet and deliver it, while manual steering takes control immediately. Completed project landmarks can be revisited without duplicate delivery credit. Challenge mode retains timers, shields and hazards, and case-study content remains readable without completing it. The original Packet Run source and tests remain in the repository, but the separate arcade switch is no longer part of the landing page. Flight heading and deceleration are eased, and project-colored atmospheric accents connect visual states without replacing the site's sunset backdrop.


## One-page preview
All project case studies now live in the selected-work rows using native expandable details, with original screenshots retained. Map links reveal the matching project details without a page change; rows link back to their guided flight. Same-document anchors use native smooth scroll and respect reduced-motion preferences. The former Workroom URL is a compatibility redirect only; glass-shatter markup, CSS and navigation code are removed.
