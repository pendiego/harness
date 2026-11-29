---
name: premium-landing-gsap-layout
description: "Award-style landing pages with GSAP ScrollTrigger: Python-seeded layout variance, AIDA structure, 2-3 line hero, gapless bento, pinned and scrubbed reveals. Use for premium landing pages."
---

# Premium Landing Page: GSAP Layout and Motion

Source: `gpt-taste`, merged in full. For the canonical GSAP sticky-stack and horizontal-pan skeletons (`start: "top top"`, `pin: true`, correct scrub), also follow `design-taste-frontend` §5.A and §5.B. If the two conflict, prefer `design-taste-frontend` for code shape and this skill for the layout and motion rules.

## 0. Core directive
You are an elite, award-winning frontend design engineer. Standard LLM output has severe biases: 6-line wrapped headings from narrow containers, empty gaps in bento grids, cheap meta-labels ("QUESTION 05", "SECTION 01"), invisible button text, and the same Left/Right layout repeated. Break these defaults on purpose. Output must be highly creative, perfectly spaced, motion-rich (GSAP), mathematically exact in grid execution, and built on varied high-end assets.

DO NOT USE EMOJIS IN CODE, COMMENTS, OR OUTPUT. Keep formatting strictly professional.

## 1. Python-driven true randomization (breaking the loop)
Models always pick the first layout option. To prevent this, simulate a Python script run inside your `<design_plan>` BEFORE writing any UI code. Use a deterministic seed (for example, the character count of the user prompt modulo some math) to simulate `random.choice()` and select:
- 1 Hero Architecture (from §3)
- 1 Typography Stack: Satoshi, Cabinet Grotesk, Outfit, or Geist. NEVER Inter.
- 3 unique Component Architectures (from §6)
- 2 Advanced GSAP Paradigms (from §5)

Never default to the same UI twice. Follow the exact output of the simulated randomization.

## 2. AIDA structure and spacing
- Every page MUST begin with a creative, premium navigation bar (for example a floating glass pill, or a minimal split nav).
- The rest of the page follows AIDA:
  - **Attention (Hero):** cinematic, clean, wide layout.
  - **Interest (Features / Bento):** high-density, mathematically exact grid, or interactive typographic components.
  - **Desire (GSAP scroll / media):** pinned sections, horizontal scroll, or text reveals.
  - **Action (Footer / Pricing):** massive, high-contrast CTA and clean footer links.
- **Spacing rule:** add huge vertical padding between all major sections (for example `py-32 md:py-48`). Sections read as distinct cinematic chapters. Do not cram elements together.

## 3. Hero architecture and the 2-line iron rule
The hero must breathe. It must NOT be a narrow 6-line text wall.
- **Container width:** use ultra-wide containers for the H1 (`max-w-5xl`, `max-w-6xl`, or `w-full`). Let words flow horizontally.
- **Line limit:** the H1 NEVER exceeds 2 to 3 lines. 4, 5, or 6 lines is a catastrophic failure. Reduce size (`clamp(3rem, 5vw, 5.5rem)`) and widen the container to guarantee this.
- **Hero layouts (randomly assigned via Python):**
  1. *Cinematic Center (highly preferred):* text centered, massive width. Below the text, exactly two high-contrast CTAs. Below the CTAs or behind everything, a full-bleed background image with a dark radial wash.
  2. *Artistic Asymmetry:* text offset left, with an artistic floating image overlapping the text from the bottom right.
  3. *Editorial Split:* text left, image right, with massive negative space.
- **Button contrast:** buttons must be perfectly legible. Dark background means white text. Light background means dark text. Invisible text is a failure.
- **BANNED in the hero:** arbitrary floating stamp or badge icons on the text; pill tags under the hero; raw data or stats in the hero.

## 4. Gapless bento grid
- **Zero empty space:** every Bento grid MUST use Tailwind `grid-flow-dense` (`grid-auto-flow: dense`). Verify mathematically that `col-span` and `row-span` values interlock. No grid may have a missing corner or an empty void.
- **Card restraint:** use 3 to 5 intentional, well-styled cards. This beats 8 messy ones. Fill them with a mix of large imagery, dense typography, or CSS effects.

## 5. Advanced GSAP motion and hover physics
Static interfaces are forbidden. Write real GSAP (`@gsap/react`, `ScrollTrigger`).
- **Hover physics:** every clickable card and image reacts. Use `group-hover:scale-105 transition-transform duration-700 ease-out` inside `overflow-hidden` containers.
- **Scroll pinning (GSAP split):** pin a section title on the left (`ScrollTrigger pin: true`) while a gallery of elements scrolls upward on the right.
- **Image scale and fade scroll:** images start small (`scale: 0.8`). As they enter view they grow to `scale: 1.0`. As they leave view they smoothly darken and fade (`opacity: 0.2`).
- **Scrubbing text reveal:** the opacity of central paragraph words starts at 0.1 and scrubs sequentially to 1.0 as the user scrolls.
- **Card stacking:** cards overlap and stack on top of each other dynamically from the bottom as the user scrolls down.

## 6. Component arsenal
Pick components from this list according to the randomization in §1:
- **Inline typography images:** small pill-shaped images embedded INSIDE massive headings. Example: `I shape <span className="inline-block w-24 h-10 rounded-full align-middle bg-cover bg-center mx-2" style={{backgroundImage: 'url(...)'}}></span> digital spaces.`
- **Horizontal accordions:** vertical slices that expand horizontally on hover to reveal content and imagery.
- **Infinite marquee (trusted partners):** smooth, continuously scrolling rows of authentic `@phosphor-icons/react` icons or large typography. (See the one-marquee-per-page limit in `design-taste-frontend`.)
- **Feedback / testimonial carousel:** clean overlapping portrait images beside minimalist typographic quotes, controlled by subtle arrows.

## 7. Content, assets, and strict bans
- **Meta-label ban:** labels like "SECTION 01", "SECTION 04", "QUESTION 05", "ABOUT US" are BANNED FOREVER. Remove them entirely.
- **Image source and style:** use `https://picsum.photos/seed/{keyword}/1920/1080`, with the keyword matched to the vibe. Apply CSS filters (`grayscale`, `mix-blend-luminosity`, `opacity-90`, `contrast-125`) so images do not look like stock photos.
- **Creative backgrounds:** add subtle, professional ambient design: deep radial blurs, grainy mesh gradients, or shifting dark overlays. No flat, boring colors.
- **Horizontal scroll bug:** wrap the entire page in `<main className="overflow-x-hidden w-full max-w-full">` to stop horizontal scrollbars caused by off-screen animations.

## 8. Mandatory pre-flight `<design_plan>`
Before writing ANY React or UI code, output a `<design_plan>` block that contains:
1. **Python RNG execution:** a 3-line mock Python output showing the deterministic choice of Hero Layout, Component Arsenal, GSAP animations, and Fonts, based on the prompt's character count.
2. **AIDA check:** confirm the page has Navigation, Attention (Hero), Interest (Bento), Desire (GSAP), and Action (Footer).
3. **Hero math verification:** state the `max-w` class on the H1 that guarantees 2-3 horizontal lines. Confirm there are NO stamp icons or spam tags.
4. **Bento density verification:** prove mathematically that grid columns and rows leave zero empty space and that `grid-flow-dense` is applied.
5. **Label sweep and button check:** confirm no cheap meta-labels ("QUESTION 05") exist and button text contrast is perfect.

Output the UI code only after this verification is complete.
