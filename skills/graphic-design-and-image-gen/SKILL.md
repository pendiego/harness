---
name: graphic-design-and-image-gen
description: "Graphic design and AI image generation with Gemini 3.1 Flash: one-off visuals, custom sizes, exact-size exports, HTML overlays. Use for 'design a graphic' or 'generate an image' requests."
license: MIT
---

# Routing

This skill has two layers. **Part A** is the design layer: composition, color, typography, exact-size output, and HTML/CSS overlays. **Part B** is the generation layer: the Gemini API and CLI (`scripts/`), editing, multi-turn refinement, and exports. Part A cites Part B for the generation pipeline.

- Trigger phrases (design): "design a graphic", "create a visual", "make a graphic", "design an image", "create artwork", "generate a graphic", "visual design".
- Trigger phrases (generation): "generate an image", "create an image", "AI image", "Gemini image", "generate with Gemini", "image generation", "product image to graphic".
- Platform formats (social, poster, thumbnail, ad, banner, product mockup, infographic): prefer the matching sibling skill (social-media-graphic, poster-design, thumbnail-design, ad-creative-design, banner-design, product-mockup, infographic). Use this skill for general or custom-size graphics that don't fit a specific format.

# Part A: Graphic Design


## Graphic Design

The primary skill for generating stunning visual graphics. Supports two output modes:

1. **AI Image Generation** (default) — Uses Gemini 3.1 Flash Image Preview to generate pixel-perfect graphics from prompts and reference images
2. **Code Generation** — Produces production-ready HTML/CSS/SVG for web-native graphics

Choose AI generation for social posts, posters, ads, and rich visuals. Choose code for interactive web graphics, animated elements, or when the output must be editable HTML.

---

## Step 1: Load Design Context

Before any design work:

1. Read `.agents/design-context.md` first. Extract primary, secondary, and accent colors (hex), heading and body fonts, and style archetype
2. If the file doesn't exist, use the Default Fallbacks from `design-context` and tell the user the output uses defaults. Suggest running `design-context` for on-brand results

---

## Step 2: Analyze the Brief

Determine the graphic's purpose:

| Intent | Approach | Key Elements |
|--------|----------|--------------|
| **Promotional** | Bold, attention-grabbing | Large headline, CTA, product image |
| **Informational** | Clear hierarchy, readable | Structured content, icons, data |
| **Emotional** | Mood-driven, atmospheric | Photography, color mood, minimal text |
| **Celebratory** | Energetic, festive | Dynamic shapes, bright colors, confetti/particles |
| **Announcement** | Clean, authoritative | Date/details prominent, professional |
| **Brand Awareness** | On-brand, memorable | Logo prominent, brand colors dominant |

Identify required elements:
- Headline text
- Subheadline or supporting text
- Product image or visual focal point
- CTA or action text
- Brand elements (logo, colors)
- Dimensions / aspect ratio

---

## Step 2b: Analyze Product Image (If Provided)

1. **Identify dominant colors** -- extract 3-5 key colors from the image
2. **Assess composition** -- where is the subject, where is negative space
3. **Determine mood** -- warm/cool, energetic/calm, luxurious/casual
4. **Choose complement strategy:** harmonious (reuse image colors), contrasting (complementary colors make it pop), or monochromatic (desaturate + brand-color overlay)

---

## Step 3: Gemini Image Generation Path (Default)

Use this path unless the output must be editable HTML, animated, or carry long/exact copy (then use Step 7). API and CLI details live in Part B below; this is the design layer. Fold in the composition, color, and typography decisions from Steps 4-6.

### Craft the Prompt

**Describe the scene narratively -- don't just list keywords.** Put exact copy in double quotes, use hex codes, describe spatial layout, name the style, and state exclusions (full checklist: Part B, Step 2).

```
Create a [style] [format] for [purpose].
Scene: [foreground, background, how elements are arranged]
Colors: ["navy blue #1a2b4a background with coral #ff6b6b accents"]
Typography: [large bold sans-serif headline "[TEXT]" in white, upper third]
Mood: [energetic, calm, professional, playful]
Exclude: [no borders, no clip art, no extra text]
```

**With a product image**, pass it via `--image product.png`:
> Place this product on a bold gradient background (#1a2b4a to #ff6b6b). Keep the product, its label and logo exactly as in the photo. Add a large headline "NEW ARRIVAL" in white bold sans-serif at the top. Add geometric accent shapes.

### Pick a Supported Aspect Ratio, Then Crop to Exact Pixels

Gemini only outputs `1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4, 4:1, 1:8, 8:1` -- never put pixel sizes in the prompt and expect them honored. For any other target (1200x628, 300x250, A4), generate at the nearest ratio and let `--resize` center-crop + resize:

```bash
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt-file prompt.txt --aspect-ratio 16:9 --size 2K \
  --resize 1200x628 --output graphic.png
```

- Tell Gemini to keep text and key subjects inside the area that survives the crop ("keep all text within the central 80%")
- `--size 2K` for screen, `4K` for print or large placements
- Several sizes from one master: generate once without `--resize`, then `python <graphic-design-and-image-gen>/scripts/export-sizes.py master.png --group social --out exports/` (presets for social, ads, video; `--focus x,y` keeps the subject in frame)

### Verify, Then Refine

Never deliver an image you haven't looked at:

1. **Read the output PNG.** Check: every word spelled exactly as briefed, text legible at the size it will be seen, brand colors correct, one clear focal point, nothing important in cropped or UI-overlaid zones, product/logo not distorted
2. **Fix one issue per turn** -- `--image graphic.png --prompt 'Change "EVERYTHNG" to "EVERYTHING". Change nothing else.'` -- and Read the result again
3. **After two failed text fixes**, regenerate with "no text, leave the upper third clear" and add the copy as a code overlay:

```html
<style>body{margin:0}</style>
<div class="canvas" style="width:1200px;height:628px;position:relative;background:url('visual.png') center/cover;">
  <h1 class="headline" style="position:absolute;left:64px;top:56px;max-width:60%;color:#fff;">NEW ARRIVAL</h1>
</div>
```
```bash
node <graphic-design-and-image-gen>/scripts/render.mjs overlay.html --size 1200x628 --out final.png   # add --scale 2 for retina
```

`<graphic-design-and-image-gen>` is this skill's directory. The script waits for web fonts, outputs exactly the requested size, and exits 3 with a warning if content overflows the canvas (clipped text). Then Read `final.png` to confirm.

---

## Step 4: Apply Composition Principles

### Rule of Thirds
Divide the canvas into a 3x3 grid. Center key elements on the four line intersections (33%/67%), not in the middle cell.

```css
/* Focal point centered on the upper-left power point */
.focal-point {
  position: absolute;
  left: 33.33%;
  top: 33.33%;
  transform: translate(-50%, -50%);
}
```

### Golden Ratio (1:1.618)
Use for sizing relationships between elements:
- If headline is 48px, subheadline should be ~30px (48 / 1.618)
- If main content area is 600px, sidebar/accent area should be ~370px

### Focal Point Hierarchy
Every graphic needs ONE clear focal point. Layer importance:

1. **Primary focal point** -- the thing the eye hits first (largest, most contrasted)
2. **Secondary elements** -- supporting info (medium size, moderate contrast)
3. **Tertiary details** -- fine print, logos, decorative (smallest, lowest contrast)

### Z-Pattern (for text-heavy graphics)
Eye moves: top-left -> top-right -> diagonal to bottom-left -> bottom-right

### F-Pattern (for information-dense layouts)
Eye scans horizontally across top, then drops down and scans shorter horizontal lines.

---

## Step 5: Color Scheme Selection

Start from the design-context colors, then apply these strategies:

### Complementary Enhancement
```
Primary + its complement for maximum contrast
Use 60-30-10 rule: 60% dominant, 30% secondary, 10% accent
```

### Gradient Techniques

```css
/* Smooth multi-stop gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Mesh-style gradient (multiple radials) */
background:
  radial-gradient(at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
  radial-gradient(at 80% 20%, rgba(255, 119, 115, 0.3) 0%, transparent 50%),
  radial-gradient(at 50% 50%, rgba(76, 29, 149, 1) 0%, rgba(15, 23, 42, 1) 100%);

/* Conic gradient for unique effects */
background: conic-gradient(from 45deg, #12c2e9, #c471ed, #f64f59, #12c2e9);

/* Animated gradient */
background: linear-gradient(270deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
background-size: 400% 400%;
animation: gradientShift 8s ease infinite;

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

### Color Overlay on Images
```css
.image-with-overlay {
  position: relative;
}
.image-with-overlay::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.7), rgba(124, 58, 237, 0.7));
  mix-blend-mode: multiply;
}
```

---

## Step 6: Typography Treatment

### Headline Hierarchy

```css
/* Display headline -- the main event */
.headline {
  font-family: var(--font-heading);
  font-size: clamp(2.5rem, 8cqw, 5rem); /* cqw = % of .canvas width, not the browser window */
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

/* Subheadline -- supporting context */
.subheadline {
  font-family: var(--font-body);
  font-size: clamp(1rem, 2vw, 1.5rem);
  font-weight: 400;
  line-height: 1.4;
  opacity: 0.85;
}

/* Detail text -- dates, fine print */
.detail {
  font-family: var(--font-body);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
```

### Text Effects

- **Gradient text**: `background: linear-gradient(...)` + `background-clip: text` + `-webkit-text-fill-color: transparent`
- **Outlined text**: `-webkit-text-stroke: 2px currentColor` + `-webkit-text-fill-color: transparent`
- **Glowing text**: Multi-layer `text-shadow` at increasing blur/spread with decreasing opacity
- **Embossed**: Transparent color + light text-shadow + dark bg-clip text
- **Depth/3D text**: Stacked 1px-offset text-shadows in progressively darker shades

---

## Step 7: Code Output Path

### Output Structure

When the code path is chosen (editable, animated, or text-heavy output), generate a self-contained HTML file with embedded CSS. Render it to PNG at exact size with headless Chromium (see Step 3) and Read the screenshot before delivering:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=[HeadingFont]:wght@700;800&family=[BodyFont]:wght@400;500&display=swap" rel="stylesheet">
  <style>
    /* Reset and canvas setup */
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    .canvas {
      width: [WIDTH]px;
      height: [HEIGHT]px;
      position: relative;
      overflow: hidden;
      container-type: inline-size; /* enables cqw units inside */
      /* Background, gradients, etc. */
    }

    /* Layer structure */
    .background-layer { /* gradients, patterns, images */ }
    .content-layer { /* text, CTAs, key elements */ }
    .decoration-layer { /* shapes, accents, overlays */ }
  </style>
</head>
<body>
  <div class="canvas">
    <div class="background-layer">...</div>
    <div class="content-layer">...</div>
    <div class="decoration-layer">...</div>
  </div>
</body>
</html>
```

### Advanced CSS Techniques

#### Creative Shapes with clip-path
```css
/* Diagonal section */
.diagonal { clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%); }

/* Blob shape */
.blob { clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%); }

/* Circle reveal */
.circle-reveal { clip-path: circle(40% at 50% 50%); }

/* Custom wave */
.wave-bottom {
  clip-path: path('M0,200 C150,250 350,150 500,200 L500,0 L0,0 Z');
}
```

#### Glassmorphism
```css
.glass {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
}
```

#### Blend Modes for Image Integration
```css
.image-overlay {
  background-image: url('product.jpg');
  background-size: cover;
  background-blend-mode: overlay; /* or multiply, screen, soft-light */
  background-color: rgba(37, 99, 235, 0.5);
}
```

#### SVG Filters
Use inline `<svg>` with `<filter>` for noise (`feTurbulence` + `feColorMatrix` + `feBlend multiply`) and glow (`feGaussianBlur` + `feMerge`).

#### Decorative Elements
- **Floating circles**: Absolute-positioned, radial gradient, `filter: blur(40px)`
- **Grid/dot patterns**: `background-image` with `linear-gradient` or `radial-gradient` at low opacity, small `background-size`

#### Subtle Animations
- **Float**: `translateY(0 -> -10px -> 0)` over 4s ease-in-out infinite
- **Pulse glow**: `box-shadow` alternating intensity over 2-3s
- **Shimmer**: Linear gradient at 200% background-size, animate `background-position` from -200% to 200%

---

## Step 8: Style-Specific Frameworks

Starting points for the code path; for Gemini, translate the same cues into the prompt (see Part B's style patterns).

```css
/* Minimalist: single accent, generous whitespace, thin rules, max 2 colors + neutrals */
.minimalist-canvas { background: #FAFAFA; padding: 60px; }
.minimalist-canvas .headline { font-size: 3rem; font-weight: 300; color: #171717; letter-spacing: -0.03em; }

/* Bold / Vibrant: saturated gradients, oversized type, geometric overlays */
.bold-canvas { background: linear-gradient(135deg, #FF6B6B, #FFE66D); }
.bold-canvas .headline { font-size: 5rem; font-weight: 900; text-transform: uppercase; letter-spacing: -0.04em; }

/* Luxurious: dark ground, gold accents, serif, refined spacing */
.luxury-canvas { background: #0A0A0A; color: #F5F0E8; }
.luxury-canvas .headline { font-family: 'Playfair Display', serif; font-size: 3.5rem; font-weight: 400; letter-spacing: 0.05em; }
.luxury-canvas .accent { color: #D4AF37; border: 1px solid rgba(212, 175, 55, 0.3); }

/* Playful: bright colors, rounded everything, organic shapes */
.playful-canvas { background: #FFF8F0; border-radius: 24px; }
.playful-canvas .headline { font-family: 'Fredoka', sans-serif; font-size: 3rem; color: #E03E3E; transform: rotate(-2deg); }

/* Corporate: blue/gray palette, structured 12-column grid, clean data */
.corporate-canvas { background: #FFFFFF; font-family: 'Inter', sans-serif; }
.corporate-canvas .headline { font-size: 2.5rem; font-weight: 700; color: #1E3A5F; }

/* Retro: warm palette #C84B31 #2D1B00 #F4E8C1 #ECDBBA, halftone (SVG), distressed texture */
.retro-canvas { background: #F4E8C1; color: #2D1B00; }
.retro-canvas .headline { font-family: 'Playfair Display', serif; font-size: 4rem; font-weight: 900; }

/* Brutalist: B&W, raw borders, monospace, visible grid, overlapping elements */
.brutalist-canvas { background: #FFFFFF; border: 4px solid #000000; }
.brutalist-canvas .headline {
  font-family: 'Space Mono', monospace; font-size: 4rem; font-weight: 700; text-transform: uppercase;
  color: #FFFFFF; mix-blend-mode: difference; /* white + difference = black on white, inverts over black blocks */
}
```

---

## Step 9: Quality Checklist

Before delivering any graphic, verify:

- [ ] Colors match the design-context palette
- [ ] Typography uses specified fonts (loaded via Google Fonts if needed)
- [ ] Clear visual hierarchy -- eye knows where to look first
- [ ] Text contrast meets WCAG 2.x: 4.5:1 for normal text, 3:1 for large text (>=24px, or >=18.66px bold) and for UI shapes like CTA buttons
- [ ] Proper spacing -- nothing feels cramped
- [ ] Dimensions match the requested size
- [ ] Generated images: output PNG was Read and every word checked; crop to exact pixels done
- [ ] Code output: self-contained (fonts excepted), rendered screenshot Read and checked
- [ ] Decorative elements enhance, not distract
- [ ] The design matches the intended style archetype
- [ ] All text content is accurate and spelled correctly

---

## Pro Tips

1. **Start with the background** -- get the mood right before adding content
2. **Use opacity** -- 0.05 to 0.15 opacity shapes create depth without distraction
3. **Layer gradients** -- multiple semi-transparent gradients create rich, unique backgrounds
4. **Constrain your palette** -- 3 colors maximum for most graphics, plus neutrals
5. **Size contrast** -- make the headline at least 3x larger than body text
6. **Whitespace is design** -- empty space is not wasted space, it is breathing room
7. **Test at actual size** -- open the HTML file and view at 100% to verify readability
8. **Use CSS custom properties** -- define colors once, reference everywhere for consistency

# Part B: Image Generation (Gemini 3.1 Flash)


## Image Generation with Gemini 3.1 Flash

Foundational skill for generating and editing images using Google's Gemini 3.1 Flash Image Preview model. Part A (graphic design) uses this as its generation pipeline.

---

## Prerequisites

```bash
pip install google-genai Pillow
export GEMINI_API_KEY="your-api-key"
```

---

## Step 0: Load Brand Context

Read `.agents/design-context.md` if it exists and pull the hex colors, style archetype, and typography description into the prompt. If it doesn't exist, use the `design-context` defaults and tell the user the output isn't brand-matched yet. If the user has a logo or product photo, pass it as an `--image` reference rather than describing it — the model reproduces references far more faithfully than descriptions.

---

## Step 1: Choose Generation Mode

| Mode | When to Use | Input |
|------|-------------|-------|
| **Text-to-Image** | Creating from scratch — posters, graphics, illustrations | Text prompt only |
| **Image Edit** | Product shots, mockups, style transfer, adding elements | Image + text prompt |
| **Multi-Turn** | Iterative refinement, exploring variations | Chat session |
| **Batch** | High-volume asset generation (social sets, ad variants) | Multiple prompts via Batch API |

---

## Step 2: Build the Prompt

### Prompt Structure

Every prompt should follow this hierarchy:

```
[FORMAT] + [SUBJECT] + [STYLE] + [COMPOSITION] + [COLOR] + [TYPOGRAPHY] + [MOOD] + [NEGATIVE]
```

**Example — product social post:**
> Create a square social media graphic for a premium headphone launch.
> The headphones are centered on a deep navy (#0d1b2a) to electric blue (#00b4d8) diagonal gradient background.
> Bold white sans-serif text "HEAR EVERYTHING" spans the top third.
> Small coral (#ff6b6b) subtext "Available March 20" below.
> Subtle geometric triangles in the background at 10% opacity.
> Clean, modern, premium feel. No borders, no clip art.

### Key Principles

1. **Describe scenes, not keywords** — "A sneaker floating above a reflective surface with dramatic side lighting" beats "sneaker, cool, modern"
2. **Be specific about colors** — Always include hex codes from design context
3. **Describe spatial layout** — "headline in upper third, product centered, CTA in lower right"
4. **Name the style** — "flat vector", "3D render", "watercolor", "photorealistic", "minimalist Swiss design"
5. **Include typography instructions** — font style, size relationship, color, position
6. **State what to exclude** — "no stock photo watermarks, no beveled effects, no clipart"

### Style-Specific Prompt Patterns

| Style | Prompt Additions |
|-------|-----------------|
| **Minimalist** | "generous whitespace, single accent color, clean sans-serif, no decorative elements" |
| **Bold/Vibrant** | "saturated colors, large impactful typography, geometric shapes, high contrast" |
| **Luxurious** | "dark background, gold or champagne accents, serif typography, subtle texture, elegant" |
| **Playful** | "bright palette, rounded shapes, hand-drawn feel, casual handwriting font" |
| **Corporate** | "structured grid, professional, blue tones, clean hierarchy, balanced composition" |
| **Retro** | "halftone dots, muted vintage palette, serif headlines, film grain texture" |
| **Brutalist** | "raw, high contrast black and white, unconventional layout, oversized type" |

---

## Step 3: Generate

### Text-to-Image

```python
from google import genai
from google.genai import types

client = genai.Client()

response = client.models.generate_content(
    model="gemini-3.1-flash-image-preview",
    contents="[your structured prompt]",
    config=types.GenerateContentConfig(
        response_modalities=["TEXT", "IMAGE"],
        image_config=types.ImageConfig(aspect_ratio="1:1", image_size="2K"),
    ),
)

# A response can contain text parts and image parts in any order —
# never assume parts[0] is the image.
def save_first_image(response, path):
    for part in response.parts or []:
        if part.inline_data is not None:
            part.as_image().save(path)
            return True
    print("No image returned:", response.text)  # usually a refusal or clarifying question
    return False

save_first_image(response, "output.png")
```

### Image Editing (Product Image → Graphic)

The core workflow: user provides a product photo, you generate a complete graphic around it.

```python
from PIL import Image

product = Image.open("product.png")

response = client.models.generate_content(
    model="gemini-3.1-flash-image-preview",
    contents=[
        product,
        "Transform this product photo into a premium social media graphic. "
        "Place the product on a gradient background (#1a1a2e to #16213e). "
        "Add bold white headline 'JUST DROPPED' above. "
        "Add price '$299' in coral (#e94560) below. "
        "Modern, clean, high-end feel. Square format."
    ],
    config=types.GenerateContentConfig(
        response_modalities=["TEXT", "IMAGE"],
    ),
)
```

### Multi-Turn Refinement

```python
chat = client.chats.create(
    model="gemini-3.1-flash-image-preview",
    config=types.GenerateContentConfig(response_modalities=["TEXT", "IMAGE"]),
)

# Generate
r1 = chat.send_message([product_image, "Create a launch graphic for this product..."])
save_first_image(r1, "v1.png")

# Refine colors — change ONE thing per turn and say what to keep
r2 = chat.send_message("Keep the layout and text exactly as is. Make the background warmer, shift to sunset tones")
save_first_image(r2, "v2.png")

# Refine text
r3 = chat.send_message("Keep everything else. Make the headline larger and add a subtle drop shadow")
save_first_image(r3, "v3.png")
```

### CLI Tool

The skill ships its scripts in `scripts/`. Below, `<graphic-design-and-image-gen>` means this skill's directory (the base directory shown when the skill loads; `skills/graphic-design-and-image-gen` in a clone of the repo). Run them from the user's project so outputs land there.

```bash
# Text-to-image
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt "..." --output graphic.png

# Product image + prompt
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --image product.png --prompt "..." --output graphic.png

# Multiple reference images (product + logo + style reference), up to 14
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --image product.png --image logo.png --prompt "..." --output graphic.png

# Aspect ratio and resolution
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt "..." --aspect-ratio 4:5 --size 2K --output feed.png

# Exact pixel size: generate at the nearest supported ratio, then center-crop + resize
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt "..." --aspect-ratio 8:1 --resize 728x90 --output leaderboard.png

# Long prompts: keep them in a file
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt-file prompt.txt --aspect-ratio 16:9 --output hero.png

# Multi-turn (--then is repeatable; outputs default to v1_2.png, v1_3.png ...)
python <graphic-design-and-image-gen>/scripts/gemini-generate.py --prompt "Create a poster..." --output v1.png \
    --then "Change to dark mode" --then "Make the date larger"
```

The script exits non-zero when no image comes back (refusal, safety block, or the model answered with text only) and prints the model's text — read it, adjust the prompt, and retry.

### Exporting Many Sizes From One Master

```bash
# Social set, ad set, or named presets; --focus keeps the subject in frame (x,y as 0-1)
python <graphic-design-and-image-gen>/scripts/export-sizes.py master.png --group social --out exports/
python <graphic-design-and-image-gen>/scripts/export-sizes.py master.png --presets og,youtube-thumbnail --focus 0.5,0.4 --out exports/
python <graphic-design-and-image-gen>/scripts/export-sizes.py master.png --size 300x250 --size 728x90 --out ads/
python <graphic-design-and-image-gen>/scripts/export-sizes.py --list   # all presets and groups
```

It warns when a crop keeps under half of the master or has to upscale -- generate extreme ratios (8:1, 1:4) separately with the matching `--aspect-ratio` instead. Read a few exports to confirm nothing important was cropped.

---

## Step 4: Aspect Ratios

Supported ratios: `1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4, 4:1, 1:8, 8:1`. Anything else (e.g. 300x250, 1200x628) must be generated at the nearest ratio and cropped with `--resize`.

| Use Case | Ratio | Final size | Notes |
|----------|-------|-----------|-------|
| Instagram feed (portrait) | 4:5 | 1080x1350 | Best feed real estate; grid preview crops to 3:4 center |
| Instagram feed (square) | 1:1 | 1080x1080 | Keep text ~100px from edges |
| Instagram / TikTok Story, Reels | 9:16 | 1080x1920 | Keep text out of top ~250px and bottom ~340px (UI overlays) |
| X / Twitter post | 16:9 | 1600x900 | Text readable at small preview size |
| LinkedIn post | 1:1 or 4:5 | 1200x1200 / 1080x1350 | Link previews are ~1.91:1 (1200x627) — generate 16:9 + `--resize` |
| Facebook / Open Graph link image | 16:9 → crop | 1200x630 | Generate 16:9, `--resize 1200x630` |
| Pinterest pin | 2:3 | 1000x1500 | Vertical, scroll-stopping |
| YouTube thumbnail | 16:9 | 1280x720 | High contrast, readable at 168x94px; avoid bottom-right (timestamp) |
| Web banner (leaderboard) | 8:1 | 728x90 | Minimal text, strong CTA |
| Medium rectangle ad | 5:4 → crop | 300x250 | `--resize 300x250` |
| Poster / flyer | 2:3 or 3:4 | print size | See `poster-design` for bleed and DPI; 4K for print |

---

## Step 5: Look at the Output, Then Check It

Never deliver an image you haven't viewed. Open every generated file (e.g. with the Read tool on the PNG) and inspect it at full size and at the size it will actually be seen (a thumbnail, a feed card).

### Getting text right

Text is the most common failure. To reduce errors:
- Put exact copy in double quotes in the prompt: `headline "HEAR EVERYTHING"`
- Keep rendered text short — a headline, a subline, a CTA. Move long copy (paragraphs, legal, prices that change) into an HTML/CSS overlay instead of the image.
- Spell out unusual words or brand names and say "spelled exactly as written".
- If a word comes back misspelled, fix it in a follow-up turn quoting only that word: `Change "EVERYTHNG" to "EVERYTHING". Change nothing else.`
- After two failed text fixes, generate the image without text and add the text as a code overlay (see the overlay path in Part A, Step 7).

Before delivering any generated image:

- [ ] Text is legible and spelled correctly (Gemini can render text — verify it)
- [ ] Colors match brand context (hex codes specified in prompt)
- [ ] Composition has clear visual hierarchy (one focal point)
- [ ] Sufficient contrast between text and background
- [ ] No unwanted artifacts or distortions
- [ ] Aspect ratio matches intended platform
- [ ] Product image (if used) is cleanly integrated, not distorted
- [ ] Overall aesthetic matches the requested style

If any check fails, use multi-turn refinement to fix specific issues — one change per turn, and say what must stay the same. Report to the user which checks you verified and any compromises (e.g. "text added as overlay because the model kept misspelling it").

Also mention that Gemini output carries an invisible SynthID watermark, so it can be identified as AI-generated.

---

## Reference: Model Capabilities

| Feature | Gemini 3.1 Flash |
|---------|-----------------|
| Max input images | 14 (10 objects + 4 characters) |
| Output resolutions | 512, 1K, 2K, 4K |
| Aspect ratios | 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4, 4:1, 1:8, 8:1 |
| Text rendering | Supported (specify explicitly in prompt) |
| Thinking mode | On by default, improves complex compositions |
| Batch API | Supported for high-volume generation |
| Watermark | SynthID automatically applied |

---

## Integration with Other Skills

Sibling skills that build on this pipeline:
- `social-media-graphic` → platform-specific generation
- `poster-design` → poster/flyer generation
- `thumbnail-design` → thumbnail generation
- `ad-creative-design` → ad variant generation
- `product-mockup` → product shot generation
- `banner-design` → banner generation
- `infographic` → infographic generation

Each skill adds domain-specific prompt patterns on top of this foundational generation workflow.
