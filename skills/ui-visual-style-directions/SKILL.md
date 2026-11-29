---
name: ui-visual-style-directions
description: "Pick one distinctive UI visual direction (premium agency, editorial minimalist, Swiss or telemetry brutalist) and apply its palette, type, layout, motion and bans. Use for new UI or restyles."
---

# UI Visual Style Directions

Merged from `high-end-visual-design`, `frontend-design`, `minimalist-ui`, and `industrial-brutalist-ui`. The four sources conflict on some rules. Each rule below is labeled with its source. Do not silently resolve a conflict. Pick ONE direction per project and follow it throughout.

Precedence:
1. An explicit visual direction in the brief wins over every default here, including the defaults this skill warns against (frontend-design).
2. Otherwise use the section of the direction you chose. Do not mix directions in one interface.
3. Use the shared rules in §0 for every direction.

## 0. Shared rules (frontend-design)

### 0.1 Ground it in the subject
If the brief does not pin down the subject, decide it yourself before designing. Name one concrete subject, its audience, and the page's single job, and state the choice. Use any memory of the user's preferences or past designs as a hint. Take distinctive choices from the subject's world: its materials, instruments, artifacts, and vernacular. Build with the brief's real content.

### 0.2 Calibration: avoid the three AI-default looks
AI-generated design clusters around three looks. They are defaults, not choices, and they appear regardless of subject:
1. Warm cream background (near `#F4F1EA`), high-contrast serif display, terracotta accent.
2. Near-black background with one bright acid-green or vermilion accent.
3. Broadsheet layout with hairline rules, zero border-radius, dense newspaper columns.

All three are legitimate for some briefs. Use one only when the brief asks for it. Where the brief leaves an axis free, do not spend that freedom on one of these defaults.

### 0.3 Two-pass process
1. **Brainstorm a short design plan.** Build a compact token system:
   - Color: 4–6 named hex values.
   - Type: faces for 2+ roles: a characterful display face used with restraint, a complementary body face, and a utility face for captions or data if needed.
   - Layout: one-sentence prose concept, plus ASCII wireframes to compare options.
   - Signature: the single unique element the page will be remembered by.
2. **Review the plan against the brief.** If any part reads like the default you would produce for any similar page, revise it. Say what you changed and why. Only then write code, and derive every color and type decision from the revised plan.

Keep this planning in your reasoning. Show ideas to the user only when you are confident they will delight.

Code notes: watch CSS specificity. Type selectors such as `.section` and `.cta` can cancel each other out, especially for section padding and margins.

### 0.4 Principles
- **Hero is a thesis.** Open with the most characteristic thing in the subject's world: a headline, image, animation, live demo, or interactive moment. A big number with a small label, supporting stats, and a gradient accent is the template answer. Use it only if it is truly the best option.
- **Typography carries the personality.** Pair display and body faces deliberately, not the families you would reach for on any project. Set a clear scale with intentional weights, widths, and spacing. The type treatment is a memorable part of the design.
- **Structure is information.** Numbering, eyebrows, dividers, and labels must encode something true. Numbered markers (01 / 02 / 03) only fit a real sequence such as a process or timeline where order matters. Question each structural device before adding it.
- **Motion is deliberate.** Decide where animation serves the subject: page-load sequence, scroll reveal, hover micro-interaction, ambient atmosphere. One orchestrated moment usually lands harder than scattered effects. Sometimes less is more. Extra animation makes a design feel AI-generated.
- **Match complexity to the vision.** Maximalist directions need elaborate execution. Minimal directions need precision in spacing, type, and detail.

### 0.5 Restraint and self-critique
- Spend boldness in one place. The signature element is the one memorable thing. Keep everything around it quiet and disciplined. Cut decoration that does not serve the brief. Not taking a risk can itself be a risk.
- Build to a quality floor without announcing it: responsive down to mobile, visible keyboard focus, reduced motion respected.
- Critique as you build. Take screenshots if the environment supports it.
- Chanel's advice: before leaving the house, look in the mirror and remove one accessory.
- If you can, jot down what you tried, so future passes do not repeat it.

### 0.6 Writing in the design
- Words are design material. They appear only to aid understanding and use. Bring the same intent to copy as to spacing and color. Ask what the design must say and how to say it to help the person navigate.
- Write from the end user's side of the screen. Name things by what people control and recognize, never by how the system is built. A person manages notifications, not webhook config. Describe what something does in plain terms rather than selling it. Specific beats clever.
- Use active voice by default. A control says exactly what happens: "Save changes", not "Submit". Keep one action's name through the whole flow: a "Publish" button produces a toast that says "Published".
- Treat failure and emptiness as moments for direction. Explain what went wrong and how to fix it, in the interface's voice. Errors do not apologize and are never vague. An empty screen is an invitation to act.
- Keep the register conversational and tuned: plain verbs, sentence case, no filler, tone matched to brand and audience. Each element does exactly one job. A label labels, an example demonstrates, and nothing quietly does double duty.

## 1. Direction A: Premium agency (high-end-visual-design)

Target: "$150k agency build", Apple-esque or Linear-tier. Haptic depth, cinematic spatial rhythm, micro-interactions, fluid motion. NEVER generate the same layout or aesthetic twice in a row.

### 1.1 Absolute bans (design fails if any appear)
- **Fonts:** Inter, Roboto, Arial, Open Sans, Helvetica. Assume premium faces like Geist, Clash Display, PP Editorial New, or Plus Jakarta Sans are available.
- **Icons:** standard thick-stroke Lucide, FontAwesome, Material Icons. Use only ultra-light, precise lines (Phosphor Light, Remix Line).
- **Borders and shadows:** generic 1px solid gray borders; harsh dark shadows (`shadow-md`, `rgba(0,0,0,0.3)`).
- **Layouts:** edge-to-edge sticky navbars glued to the top; symmetrical boring 3-column Bootstrap grids without massive gaps.
- **Motion:** `linear` or `ease-in-out` transitions; instant state changes without interpolation.

### 1.2 Variance Engine (pick one vibe and one layout per prompt)
Silently choose ONE combination from these, based on the prompt's context.

Vibe and texture (pick 1):
1. **Ethereal Glass** (SaaS / AI / tech): deepest OLED black (`#050505`); radial mesh gradients (subtle glowing purple or emerald orbs) behind; vantablack cards with heavy `backdrop-blur-2xl` and pure white/10 hairlines; wide geometric grotesk type.
2. **Editorial Luxury** (lifestyle / real estate / agency): warm creams (`#FDFBF7`), muted sage, or deep espresso; high-contrast variable serif for massive headings; subtle CSS noise overlay (`opacity-[0.03]`) for a paper feel.
3. **Soft Structuralism** (consumer / health / portfolio): silver-grey or white backgrounds; massive bold grotesk; airy floating components with very soft, highly diffused ambient shadows.

Layout (pick 1):
1. **Asymmetrical Bento:** masonry-like CSS Grid of varying sizes (`col-span-8 row-span-2` beside stacked `col-span-4` cards). Mobile: `grid-cols-1` with `gap-6`; reset all `col-span` overrides to `col-span-1`.
2. **Z-Axis Cascade:** cards stacked like physical objects, overlapping with varying depth of field, some rotated `-2deg` or `3deg`. Mobile: remove all rotations and negative-margin overlaps below `768px`. Stack vertically with standard spacing. Overlaps cause touch-target conflicts.
3. **Editorial Split:** massive type on the left half (`w-1/2`); interactive scrollable horizontal image pills or staggered cards on the right. Mobile: full-width vertical stack (`w-full`), type block on top, content below, horizontal scroll kept if needed.

Universal mobile override: any asymmetric layout above `md:` falls back to `w-full`, `px-4`, `py-8` below `768px`. Never use `h-screen` for full-height sections. Use `min-h-[100dvh]` to avoid iOS Safari viewport jumping.

### 1.3 Double-Bezel (nested architecture)
Premium cards, images, and containers never sit flat on the background. Build them like machined hardware (a glass plate in an aluminum tray).
- **Outer shell:** wrapper with subtle background (`bg-black/5` or `bg-white/5`), hairline outer border (`ring-1 ring-black/5` or `border border-white/10`), padding `p-1.5` or `p-2`, large radius `rounded-[2rem]`.
- **Inner core:** the content container. Its own background, inner highlight (`shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]`), and a calculated smaller concentric radius (`rounded-[calc(2rem-0.375rem)]`).

### 1.4 Buttons
- Primary buttons: fully rounded pills (`rounded-full`), generous padding (`px-6 py-3`).
- Button-in-button trailing icon: an arrow (`↗`) never sits naked next to the text. Nest it in its own circle (for example `w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center`), flush with the button's right inner padding.

### 1.5 Spatial rhythm
- Macro-whitespace: double standard padding. Sections use `py-24` to `py-40`.
- Eyebrow tags: precede major H1/H2 with a micro pill badge: `rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium`.

### 1.6 Motion choreography
Never use default transitions. Motion simulates mass and spring physics. Use custom cubic-beziers, for example `transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]`.

- **Fluid Island nav:** closed state is a floating glass pill detached from the top (`mt-6 mx-auto w-max rounded-full`).
- **Hamburger morph:** on click, the 2 or 3 lines rotate and translate into an X (`rotate-45` and `-rotate-45`, absolutely positioned). They do not just disappear.
- **Modal expansion:** a screen-filling overlay with heavy glass (`backdrop-blur-3xl bg-black/80` or `bg-white/80`).
- **Staggered mask reveal:** links fade and slide up from an invisible box (`translate-y-12 opacity-0` to `translate-y-0 opacity-100`), staggered with `delay-100`, `delay-150`, `delay-200`.
- **Magnetic button hover:** use the `group` utility. Do not only change the background. Press with `active:scale-[0.98]`. The nested icon circle translates diagonally (`group-hover:translate-x-1 group-hover:-translate-y-[1px]`) and scales (`scale-105`).
- **Scroll interpolation (entry):** elements never appear statically. As they enter the viewport they fade up heavily (`translate-y-16 blur-md opacity-0` to `translate-y-0 blur-0 opacity-100` over 800ms+).
- JavaScript-driven reveals use `IntersectionObserver` or Framer Motion `whileInView`. NEVER `window.addEventListener('scroll')`. It causes continuous reflows and kills mobile performance.

### 1.7 Performance guardrails
- Animate only `transform` and `opacity`. Never `top`, `left`, `width`, `height`. Use `will-change: transform` sparingly, only on actively animating elements.
- Apply `backdrop-blur` only to fixed or sticky elements (navbars, overlays). Never on scrolling containers or large content areas.
- Grain and noise: only on fixed, `pointer-events-none` pseudo-elements (`position: fixed; inset: 0; z-index: 50`). Never on scrolling containers.
- Z-index: no arbitrary `z-50` or `z-[9999]`. Reserve z-index for systemic layers only: sticky nav, modals, overlays, tooltips. (Note: the grain example uses `z-50`. Keep that layer value as a systemic overlay layer, not an arbitrary one.)

### 1.8 Execution protocol
1. **[SILENT THOUGHT]** Roll the Variance Engine. Choose Vibe and Layout archetypes from the prompt's context.
2. **[SCAFFOLD]** Establish background texture, macro-whitespace scale, and massive type sizes.
3. **[ARCHITECT]** Build the DOM with Double-Bezel for all major cards, inputs, and feature grids. Use exaggerated squircle radii (`rounded-[2rem]`).
4. **[CHOREOGRAPH]** Add custom cubic-bezier transitions, staggered nav reveals, and button-in-button hover physics.
5. **[OUTPUT]** Deliver pixel-perfect React/Tailwind/HTML. No basic generic fallbacks.

### 1.9 Pre-output checklist
- [ ] No banned fonts, icons, borders, shadows, layouts, or motion from §1.1
- [ ] A Vibe and a Layout archetype were consciously chosen and applied
- [ ] Major cards use Double-Bezel (outer shell plus inner core)
- [ ] CTA buttons use button-in-button trailing icon where applicable
- [ ] Section padding is at least `py-24`
- [ ] All transitions use custom cubic-bezier, no `linear` or `ease-in-out`
- [ ] Scroll entry animations are present; no element appears statically
- [ ] Layout collapses below `768px` to single column with `w-full` and `px-4`
- [ ] Animations use only `transform` and `opacity`
- [ ] `backdrop-blur` only on fixed or sticky elements
- [ ] Reads as a "$150k agency build", not "template with nice fonts"

## 2. Direction B: Editorial minimalism (minimalist-ui)

Target: premium utilitarian minimalism. Warm monochrome, bespoke type hierarchy, macro-whitespace, bento grids, flat components, muted pastel accents. Rejects generic SaaS trends.

### 2.1 Banned elements
- Typefaces: Inter, Roboto, Open Sans.
- Icon libraries: Lucide, Feather, standard Heroicons.
- Tailwind heavy drop shadows (`shadow-md`, `shadow-lg`, `shadow-xl`). Shadows are practically non-existent, or ultra-diffuse at opacity below 0.05.
- Primary-colored backgrounds for large elements or sections (no bright blue, green, or red hero).
- Gradients, neon colors, 3D glassmorphism (beyond subtle navbar blur).
- `rounded-full` (pills) on large containers, cards, or primary buttons. (Conflict: Direction A uses pills for buttons. Use this direction's rule within this direction.)
- Emojis anywhere: code, markup, text, headings, alt text. Use proper icons or clean SVG.
- Placeholder names ("John Doe", "Acme Corp", "Lorem Ipsum"). Use realistic contextual content.
- AI copy cliches: "Elevate", "Seamless", "Unleash", "Next-Gen", "Game-changer", "Delve". Write plain, specific language.

### 2.2 Typographic architecture
Extreme contrast and premium faces create an editorial feel.
- Sans (body, UI, buttons): clean geometric or system-native with character. Target: `font-family: 'SF Pro Display', 'Geist Sans', 'Helvetica Neue', 'Switzer', sans-serif`.
- Editorial serif (hero headings and quotes): `font-family: 'Lyon Text', 'Newsreader', 'Playfair Display', 'Instrument Serif', serif`. Tight tracking (`letter-spacing: -0.02em` to `-0.04em`) and line-height `1.1`.
- Monospace (code, keystrokes, metadata): `font-family: 'Geist Mono', 'SF Mono', 'JetBrains Mono', monospace`.
- Text colors: body never absolute black (`#000000`). Use `#111111` or `#2F3437`, line-height `1.6`. Secondary text is muted gray `#787774`.

### 2.3 Color palette (warm monochrome, spot pastels)
Color is scarce. Use it only for semantic meaning or subtle accents.
- Canvas: `#FFFFFF`, or warm bone `#F7F6F3` / `#FBFBFA`.
- Cards: `#FFFFFF` or `#F9F9F8`.
- Borders and dividers: `#EAEAEA` or `rgba(0,0,0,0.06)`.
- Accents (tags, inline code backgrounds, subtle icon backgrounds only):
  - Pale red `#FDEBEC`, text `#9F2F2D`
  - Pale blue `#E1F3FE`, text `#1F6C9F`
  - Pale green `#EDF3EC`, text `#346538`
  - Pale yellow `#FBF3DB`, text `#956400`

### 2.4 Component specs
- **Bento feature grids:** asymmetric CSS Grid. Cards have exactly `border: 1px solid #EAEAEA`. Border-radius crisp at `8px` or `12px` maximum. Generous internal padding (`24px` to `40px`).
- **Primary CTA:** solid `#111111` background, `#FFFFFF` text. Radius `4px` to `6px`. No box-shadow. Hover: subtle shift to `#333333`, or `transform: scale(0.98)`.
- **Tags and status badges:** pill shape (`border-radius: 9999px`), `text-xs`, uppercase, `letter-spacing: 0.05em`. Background uses the muted pastels.
- **Accordions (FAQ):** strip container boxes. Separate items only with `border-bottom: 1px solid #EAEAEA`. Sharp `+` and `-` toggle.
- **Keystroke micro-UIs:** `<kbd>` as physical keys: `border: 1px solid #EAEAEA`, `border-radius: 4px`, `background: #F7F6F3`, monospace.
- **Faux-OS window chrome:** when mocking software, a minimal container with a white top bar and three small light-gray circles (macOS-style controls).

### 2.5 Icons and imagery
- Icons: Phosphor Icons (Bold or Fill) or Radix UI Icons for a technical, slightly thicker stroke. Standardize stroke width across all icons.
- Illustrations: monochrome rough continuous-line ink sketches on white, with one offset geometric shape filled with a muted pastel.
- Photography: high-quality, desaturated, warm-toned. Subtle warm grain overlay (`opacity: 0.04`). Never oversaturated stock. Placeholder when real assets are missing: `https://picsum.photos/seed/{context}/1200/800`.
- Hero and section backgrounds: sections must not feel empty and flat. Use very low-opacity full-width imagery, soft warm radial light spots (`radial-gradient` at `opacity: 0.03`), or minimal geometric line patterns.

### 2.6 Subtle motion
Motion should feel invisible: present, never distracting.
- Scroll entry: `translateY(12px)` + `opacity: 0`, resolving over `600ms` with `cubic-bezier(0.16, 1, 0.3, 1)`. Use `IntersectionObserver`, never `window.addEventListener('scroll')`.
- Hover: cards lift with an ultra-subtle shadow shift (`0 0 0` to `0 2px 8px rgba(0,0,0,0.04)` over `200ms`). Buttons press with `scale(0.98)` on `:active`.
- Staggered reveals: `animation-delay: calc(var(--index) * 80ms)`. Never mount everything at once.
- Ambient motion (optional): one very slow radial blob (`animation-duration: 20s+`, `opacity: 0.02` to `0.04`) drifting behind hero. On a `position: fixed; pointer-events: none` layer. Never on scrolling containers.
- Performance: `transform` and `opacity` only. `will-change: transform` sparingly.

### 2.7 Execution protocol
1. Establish macro-whitespace first: `py-24` or `py-32` between sections.
2. Constrain main type width to `max-w-4xl` or `max-w-5xl`.
3. Apply the typographic hierarchy and monochrome color variables immediately.
4. Every card, divider, and border follows `1px solid #EAEAEA`.
5. Add scroll-entry animation to all major content blocks.
6. Give sections depth through imagery, ambient gradients, or subtle textures. No empty flat backgrounds.
7. Deliver code that is clean and editorial natively, with no manual fixes needed.

## 3. Direction C: Industrial brutalism (industrial-brutalist-ui)

Target: mid-century Swiss typography fused with military terminal and aerospace HUD aesthetics. Rigid grids, extreme type scale contrast, utilitarian color, analog degradation. For data-heavy dashboards, portfolios, or editorial sites that feel like declassified blueprints. Discards conventional consumer UI patterns.

### 3.1 Pick ONE archetype per project. Never mix.
- **Swiss Industrial Print (light):** 1960s corporate identity and heavy-machinery manual. Light newsprint substrate. Monolithic heavy sans. Visible structural grid lines. Asymmetric negative space punctuated by oversized, viewport-bleeding numerals or letterforms. Primary red as alert accent.
- **Tactical Telemetry and CRT Terminal (dark only):** classified military databases, mainframes, aerospace HUDs. High-density tabular data. Monospace dominance. Technical framing (ASCII brackets, crosshairs). Simulated hardware limits (phosphor glow, scanlines, low bit-depth).

### 3.2 Typography
Type is the primary structure and decoration. Imagery is secondary.

Macro (structural headers):
- Neo-grotesque or heavy sans. Options: Neue Haas Grotesk (Black), Inter (Extra Bold/Black), Archivo Black, Roboto Flex (Heavy), Monument Extended. (Conflict: Inter is banned in Direction A and B. Here it is listed only as an option for macro headers in this direction.)
- Scale: fluid, for example `clamp(4rem, 10vw, 15rem)`.
- Tracking: tight, often negative (`-0.03em` to `-0.06em`).
- Leading: compressed (`0.85` to `0.95`).
- Casing: uppercase only, for structural impact.

Micro (data and telemetry):
- Monospace or technical sans. Options: JetBrains Mono, IBM Plex Mono, Space Mono, VT323, Courier Prime.
- Scale: fixed and small (`10px` to `14px`, or `0.7rem` to `0.875rem`).
- Tracking: generous (`0.05em` to `0.1em`), simulating typewriter or terminal matrices.
- Leading: `1.2` to `1.4`.
- Casing: uppercase only, for all metadata, navigation, unit IDs, coordinates.

Textural contrast (disruption):
- High-contrast serif: Playfair Display, EB Garamond, Times New Roman. Use very sparingly. Apply heavy post-processing (halftone, 1-bit dithering) to degrade vector perfection and contrast against the clean sans.

### 3.3 Color system
Gradients, soft drop shadows, and modern translucency are prohibited. Colors simulate physical media or primitive emissive displays. Choose ONE substrate palette per project. Never mix light and dark substrates.

Swiss Industrial Print (light):
- Background: `#F4F4F0` or `#EAE8E3` (matte unbleached documentation paper).
- Foreground: `#050505` to `#111111` (carbon ink).
- Accent: `#E61919` or `#FF2A2A` (aviation or hazard red). The ONLY accent. Used for strike-throughs, thick structural dividers, or vital data highlights.

Tactical Telemetry (dark):
- Background: `#0A0A0A` or `#121212` (deactivated CRT). Avoid pure `#000000`.
- Foreground: `#EAEAEA` (white phosphor), the primary text color.
- Accent: same red `#E61919` or `#FF2A2A`, same rules.
- Terminal green `#4AF626`: optional. Use ONLY on a single element (one status indicator or one readout). Never as general text color. Omit it if it has no clear purpose.

### 3.4 Layout and spatial engineering
- Blueprint grid: strict CSS Grid. Elements do not float. They anchor to grid tracks and intersections.
- Visible compartmentalization: solid borders (`1px` or `2px solid`) delineate zones. Full-width `<hr>` rules separate operational units.
- Bimodal density: oscillate between tightly packed monospace metadata and vast calculated negative space around macro-type.
- Geometry: no `border-radius`. All corners are exactly 90 degrees. (Conflict: Directions A and B use radii. Radius is banned here only.)

### 3.5 UI components and symbology
Replace standard UI conventions with industrial graphics.
- ASCII framing: `[ DELIVERY SYSTEMS ]`, `< RE-IND >`. Directional: `>>>`, `///`, `\\\\`.
- Industrial markers: registration `®`, copyright `©`, trademark `™` used as structural geometric elements, not legal text.
- Technical assets: crosshairs (`+`) at grid intersections, repeating vertical lines (barcodes), thick horizontal warning stripes, randomized string data (`REV 2.6`, `UNIT / D-01`) simulating active mechanical processes.

### 3.6 Textural and post-processing effects
Prevent a purely digital look with simulated analog degradation through CSS and SVG filters.
- Halftone and 1-bit dithering: convert continuous-tone images or large serifs into dot-matrix patterns. Pre-process, or use CSS `mix-blend-mode: multiply` overlays with SVG radial dot patterns.
- CRT scanlines (terminal only): `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)` on the background.
- Mechanical noise: a global low-opacity SVG static or noise filter on the DOM root, unified grain across dark and light modes.

### 3.7 Web engineering directives
1. **Grid determinism:** `display: grid; gap: 1px;` with contrasting parent and child backgrounds to produce razor-thin dividers without border declarations.
2. **Semantic rigidity:** use precise tags (`<data>`, `<samp>`, `<kbd>`, `<output>`, `<dl>`) to reflect the technical nature of the telemetry.
3. **Typography clamping:** `clamp()` only for macro-type, so it scales aggressively while keeping structure across viewports.

## 4. Choosing a direction (cross-source)
- Warm cream plus serif plus terracotta, near-black plus acid green, or broadsheet hairlines (§0.2) are defaults. Pick one only as an explicit brief-driven choice.
- Premium agency (§1): expensive, depth, pills and squircles, cinematic motion.
- Editorial minimalism (§2): calm, warm monochrome, flat, small radii, no pills on cards.
- Industrial brutalism (§3): raw, rigid, zero radius, mono telemetry or Swiss print, analog grit.
- The chosen direction's bans apply to the whole interface. Do not borrow a rule from another direction unless the brief asks.

License: the frontend-design source is Apache License 2.0. The full text is in `LICENSE.txt` in this directory.
