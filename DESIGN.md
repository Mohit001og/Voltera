# Voltera Kinetic System — Design Tokens

> Extracted from Stitch project **"Voltera EV Mobility Platform"** (`projects/18195261034778712548`)
> Design system name: **Voltera Kinetic System** · Colour mode: **DARK** · Roundness: `ROUND_EIGHT`

---

## Brand & Visual Philosophy

**"Intelligence in Motion"** — a premium Indian EV ecosystem interface.

Visual pillars:
- **Technological Minimalism** + **Glassmorphism** — rugged yet ethereal
- **Precision Engineering** — strict grid alignment, automotive excellence
- **Luminous Depth** — refraction over occlusion; light through glass, not drop-shadows
- **High-Velocity Accents** — vibrant cyan/lime used sparingly on critical EV data

**Functional colour semantics:**
- Electric Blue / Cyan (`#00f0ff`) — active states, charging progress, live connectivity
- Cyber Lime (`#c3f400`) — "Go" states, efficient range, high-energy call-outs
- Success → Cyber Lime
- Warning → Amber
- Alert → Crimson / error-container

---

## Colour Palette

### Surface layers (dark to light)

| Token | Hex | Usage |
|---|---|---|
| `surface-lowest` | `#0e0e0f` | Deepest background, OLED black |
| `surface` / `background` | `#131314` | Page background |
| `surface-container-low` | `#1c1b1c` | Subtle container |
| `surface-container` | `#201f20` | Default card background |
| `surface-container-high` | `#2a2a2b` | Elevated card |
| `surface-container-highest` | `#353436` | Top-most container |
| `surface-bright` | `#3a393a` | Highlighted surface |
| `surface-variant` | `#353436` | Chips, tags, inputs |

### Foreground / On-Surface

| Token | Hex | Usage |
|---|---|---|
| `on-surface` | `#e5e2e3` | Primary text |
| `on-surface-variant` | `#b9cacb` | Secondary text, captions |
| `outline` | `#849495` | Dividers, inactive borders |
| `outline-variant` | `#3b494b` | Subtle dividers |

### Primary (Electric Cyan)

| Token | Hex |
|---|---|
| `primary` | `#dbfcff` |
| `primary-container` | `#00f0ff` (Brand accent) |
| `primary-fixed` | `#7df4ff` |
| `primary-fixed-dim` | `#00dbe9` |
| `on-primary` | `#00363a` |
| `on-primary-container` | `#006970` |
| `surface-tint` | `#00dbe9` |

### Secondary (Cyber Lime)

| Token | Hex |
|---|---|
| `secondary-container` | `#c3f400` (Lime accent) |
| `secondary-fixed` | `#c3f400` |
| `secondary-fixed-dim` | `#abd600` |
| `on-secondary` | `#283500` |
| `on-secondary-container` | `#556d00` |

### Error / Alert

| Token | Hex |
|---|---|
| `error` | `#ffb4ab` |
| `error-container` | `#93000a` |
| `on-error` | `#690005` |
| `on-error-container` | `#ffdad6` |

---

## Typography

| Font | Role |
|---|---|
| **Inter** | Headlines, body text |
| **Geist** | Labels (caps), data/mono |

### Type Scale

| Role | Family | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `display-lg` | Inter | 48px | 700 | 1.1 | -0.04em |
| `headline-lg` | Inter | 32px | 600 | 1.2 | -0.02em |
| `headline-sm` | Inter | 20px | 600 | 1.4 | +0.02em |
| `body-md` | Inter | 16px | 400 | 1.6 | 0 |
| `label-caps` | Geist | 12px | 600 | 1.0 | +0.15em |
| `data-mono` | Geist | 14px | 500 | 1.0 | -0.02em |

Rules:
- Headlines: tight tracking, semi-bold
- Section labels: ALWAYS `label-caps` (Geist, uppercase, 0.15em tracking)
- Live data values: ALWAYS `data-mono` (Geist, prevents character jumping)

---

## Spacing System

| Token | Value |
|---|---|
| `unit` | 4px |
| `gutter` | 24px |
| `margin-mobile` | 20px |
| `margin-desktop` | 64px |
| `container-padding` | 32px |

Grid: Desktop 12-col (64px margin) / Mobile 4-col (20px margin). Base: 8px, micro: 4px.

---

## Border Radius

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 4px | Micro chips |
| `rounded` | 8px | Buttons |
| `rounded-md` | 12px | Cards |
| `rounded-lg` | 16px | Large panels |
| `rounded-xl` | 24px | Hero containers |
| `rounded-full` | 9999px | Progress bars, pills |

---

## Elevation & Depth

Depth through refraction, not drop-shadows.

| Level | Style |
|---|---|
| Level 0 (Base) | `#131314` + 2% grain noise overlay |
| Level 1 (Glass Card) | `backdrop-filter: blur(20px)`, `bg: rgba(26,28,30,0.4)` |
| Border default | `1px solid rgba(255,255,255,0.12)` |
| Active/hover border | `border-color: rgba(0,240,255,0.35)` + `box-shadow: 0 0 40px rgba(0,240,255,0.10)` |

---

## Component Patterns

### Glass Card
```css
background: rgba(26, 28, 30, 0.4);
backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.12);
border-radius: 12px;
```
Hover/active:
```css
border-color: rgba(0, 240, 255, 0.35);
box-shadow: 0 0 40px rgba(0, 240, 255, 0.10);
```

### Buttons
- Primary: solid `#00f0ff` bg, `#00363a` text, 8px radius, NO gradient
- Secondary (Ghost): transparent + `border: 1px solid rgba(255,255,255,0.12)`, white text
- Tertiary: text-only, Geist label, Cyber Lime chevron

### Inputs
- Minimalist underline style
- Focus: underline shifts to `#00f0ff`, "signal" dot at field end

### EV Data Visualisation
- Battery gauge: horizontal segmented bar
  - Active: gradient `#00f0ff` → `#c3f400`
  - Inactive: `rgba(255,255,255,0.05)`
- Charging state animation:
```css
@keyframes chargingPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 240, 255, 0.4); }
  50%       { box-shadow: 0 0 0 12px rgba(0, 240, 255, 0.0); }
}
```

### Aurora Background (landing/hero only)
```css
background:
  radial-gradient(circle at 20% 20%, rgba(0, 240, 255, 0.10), transparent 50%),
  radial-gradient(circle at 80% 80%, rgba(195, 244, 0, 0.05), transparent 50%),
  #131314;
```

---

## Tailwind Token Mapping (ev-* prefix)

| Tailwind class | Value |
|---|---|
| `ev-primary` | `#00f0ff` |
| `ev-lime` | `#c3f400` |
| `ev-surface` | `#131314` |
| `ev-surface-low` | `#1c1b1c` |
| `ev-surface-mid` | `#201f20` |
| `ev-surface-high` | `#2a2a2b` |
| `ev-surface-top` | `#353436` |
| `ev-text` | `#e5e2e3` |
| `ev-text-muted` | `#b9cacb` |
| `ev-outline` | `#849495` |
| `ev-outline-dim` | `#3b494b` |
| `ev-error` | `#ffb4ab` |

---

## Do / Don't

| Do | Don't |
|---|---|
| Solid dark `#131314` backgrounds on all non-hero pages | Background photos on inner pages |
| Glass cards with `backdrop-blur` | Heavy drop-shadows |
| Inter for headings, Geist for labels/data | Default browser fonts |
| `#00f0ff` solid for primary CTAs | Gradient primary buttons |
| `label-caps` for section headers | Lowercase section labels |
| Full pill radius on progress/range bars | Hard corners on progress indicators |
| Pulsed glow on charging-active states | Static borders on charging cards |
