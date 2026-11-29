---
name: design-taste-frontend-legacy-rules
description: "Legacy v1 taste rules not in design-taste-frontend: MOTION-ENGINE SaaS bento with five perpetual-motion cards, dashboard hardening, hero fade. Use for v1-exact or SaaS bento work."
---

# Design Taste Frontend: Legacy v1 Rules

Source: `design-taste-frontend-v1`. Most of v1 is covered by `design-taste-frontend`, the current default. This skill keeps only the v1 facts that the current skill does not carry. Use it when a task needs v1-exact behavior, or when building a SaaS dashboard or feature bento that uses the MOTION-ENGINE paradigm. If v1 and `design-taste-frontend` conflict, follow the user's request first, then `design-taste-frontend`.

## 1. Hero fade (v1 §8)
Do not place centered text over a dark image. Use an asymmetric hero instead: text aligned cleanly left or right, with a high-quality relevant background image. The image fades gracefully into the background color, darkening in Dark mode and lightening in Light mode.

## 2. Dashboard hardening (v1 §3 Rule 4)
When `VISUAL_DENSITY > 7`, generic card containers are BANNED. Group logic with `border-t`, `divide-y`, or negative space. Data metrics breathe without boxes unless elevation (z-index) is functionally required. Use cards only where elevation shows hierarchy. When a shadow is used, tint it to the background hue.

## 3. Tactile press feedback (v1 §3 Rule 5)
On `:active`, use `-translate-y-[1px]` or `scale-[0.98]` to suggest a physical push. Interactive states must be fully cycled: skeleton loaders that match layout sizes (no generic spinners), composed empty states that explain how to add data, and clear inline error text.

## 4. Spring physics (v1 §4)
Apply `type: "spring", stiffness: 100, damping: 20` to interactive elements. No linear easing. Use `layout` and `layoutId` for re-ordering, resizing, and shared-element transitions. Position magnetic micro-physics with Framer Motion `useMotionValue` and `useTransform` outside the React render cycle; never use `useState` for continuous motion.

## 5. MOTION-ENGINE bento paradigm (v1 §9)
Use this for modern SaaS dashboards and feature sections. It is a "Vercel-core meets Dribbble-clean" aesthetic built on perpetual motion.

### 5.A Core design
- **Aesthetic:** high-end, minimal, functional.
- **Palette:** background `#f9fafb`. Cards are pure white (`#ffffff`) with a 1px `border-slate-200/50` border.
- **Surfaces:** `rounded-[2.5rem]` on all major containers. Use a diffusion shadow, e.g. `shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]`.
- **Type:** strict `Geist`, `Satoshi`, or `Cabinet Grotesk`. Use `tracking-tight` on headers.
- **Labels:** titles and descriptions sit OUTSIDE and BELOW the cards, for a gallery-style presentation.
- **Padding:** `p-8` or `p-10` inside cards.

### 5.B Animation engine (perpetual motion)
Every card contains "Perpetual Micro-Interactions":
- **Spring physics:** `type: "spring", stiffness: 100, damping: 20`. No linear easing.
- **Layout transitions:** `layout` and `layoutId` for smooth re-ordering, resizing, and shared-element state transitions.
- **Infinite loops:** every card has an active state that loops forever (Pulse, Typewriter, Float, or Carousel) so the dashboard feels alive.
- **Performance:** wrap dynamic lists in `<AnimatePresence>`, target 60fps. Any perpetual motion or infinite loop MUST be `React.memo` and isolated in its own microscopic Client Component. Never trigger re-renders in the parent layout.

### 5.C Five card archetypes
Use these micro-animations when building bento grids. Example layout: Row 1 has 3 columns; Row 2 has 2 columns split 70/30.
1. **Intelligent List:** a vertical stack with an infinite auto-sorting loop. Items swap positions with `layoutId`, as if an AI were prioritizing tasks in real time.
2. **Command Input:** a search or AI bar with a multi-step typewriter effect. It cycles through complex prompts, shows a blinking cursor, and shows a "processing" state with a shimmering loading gradient.
3. **Live Status:** a scheduling interface with "breathing" status indicators. A pop-up notification badge emerges with an overshoot spring, stays for 3 seconds, then vanishes.
4. **Wide Data Stream:** a horizontal infinite carousel of data cards or metrics. The loop is seamless (`x: ["0%", "-100%"]`) at an effortless speed.
5. **Contextual UI (Focus Mode):** a document view that animates a staggered highlight across a text block, followed by a float-in action toolbar with micro-icons.
