# GPT // EVOLUTION — MOTION BIBLE (DRAFT 0.1)

**Status:** Direction approved; durations, easing and mechanics are hypotheses to test.

## Motion philosophy

**Quiet at rest, alive on intent.** Animation must indicate causality, ancestry, interaction and spatial travel. Visual intensity is a reward for focused exploration, not a permanent background noise.

One connected experience: macro map → generation → variant → map.

## Core motion events

| Event | Intended behavior | Initial timing hypothesis |
|---|---|---|
| First encounter | Draw/resolve a legible section of the evolution spine; leave user in control | 1.2–1.8s maximum, skip/reduced-motion option |
| Node hover/focus | Clarity-first emphasis and branch affordance | 150–250ms |
| Select generation | Ease camera/focus while preserving relation to neighbors | 600–900ms |
| Select model | Branch establishes spatial continuity with its detail view | 600–1000ms |
| Show model specs | Precise reveal of technical annotations | 200–350ms |
| Return to map | Reverse/restore spatial context, never teleport unexpectedly | 500–800ms |

*Numbers are design hypotheses, not immutable acceptance criteria. Test prototypes at real sizes and input methods.*

## Five generational movement accents

- **5.6 / Impulse:** deliberate red signals along the spine, occasional sharp accents.
- **6 / Structure:** monochrome construction, calibrated geometric reveals, little to no glow.
- **6.1 / Growth:** branches unfold, organic but not springy-cartoon motion.
- **6.2 / Precision:** measured blue tracing and crisp technical transitions.
- **6.3 / Intensity:** concentrated yellow activity with selective luminous depth.

## Four model overlays

- **Luna:** soft diffusion, graceful ease and nuanced light.
- **Terra:** mass, resistance, tangible inertia.
- **Sol:** radiant core, purposeful expansion/contraction.
- **Astra:** electric neon contours, pulse travel, minimal sharp chromatic accents and carefully bounded bloom. No default galaxies or starfields.

## Proposed signature interactions for prototypes

1. **Evolution Pulse:** energy follows a real graph connection between selected points.
2. **Branch Awakening:** localized reveal communicates possible navigation routes.
3. **Camera Dive:** transitions into variant detail without visual disconnection.
4. **Generation Morph:** color/geometry changes anchored to the shared spine.
5. **Neon Signal (Astra):** concentrated pulse through the selected branch; controlled and legible.
6. **Living Engraving:** subdued accumulated historical lines appear on user request.

These should be selectively chosen, **not all forced into one final interface**.

## Control and interruption rules

- Every animated navigation must be interruptible, reversible and safe under rapid repeated clicks.
- New navigation input supersedes the prior camera transition with a coherent state update.
- No scroll hijacking as the only way to navigate.
- Touch users must have direct visible controls and predictable pan/zoom behavior.
- Browser Back/Forward restores the correct selected node and camera target.
- Show an obvious exit/back-to-atlas path at all zoom levels.
- Honor `prefers-reduced-motion`: instantaneous or short opacity/position changes, same access to data.
- Keep labels readable during motion; no sustained flash/strobe patterns.

## Technical candidate stack (not installed yet)

- React + TypeScript + Vite.
- SVG as the primary graph geometry and text anchoring medium.
- GSAP as a single primary choreography engine; isolated timelines and clean teardown.
- WebGL/Three.js only for a very specific, demonstrated enhancement; no dependency for core navigation/content.
- Avoid React state updates each animation frame when a transform or attribute can be updated outside React.
- Target responsive 60fps on capable devices; measure rather than assume. Provide Low / Standard / High modes if tests justify them.
- Static production build must work on GitHub Pages at a repository subpath. Routing strategy must support direct links/refresh.

## Acceptance demos to design before the full website

1. Open the macro map; instantly identify all five epochs.
2. Navigate to 6.3 and into Astra; the yellow neon aesthetic is unmistakable without resorting to space imagery.
3. Open accurate release date and technical specifications; no generic marketing-card presentation.
4. Return to macro map; user does not lose spatial orientation.
5. Interrupt navigation halfway; no broken state or leftover overlays.
6. Repeat on a phone, keyboard, and with reduced-motion preference.
