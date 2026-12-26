---
name: "PrepPilot Design System"
description: "High-contrast dark-navy glassmorphic design system with violet-to-cyan gradient accents and Inter typography for PrepPilot, an AI mock interview coach."
---

## Overview

PrepPilot is an AI mock interview coach built for students and job seekers preparing for technical, behavioral, and case interviews. The interface pairs a focused, distraction-free dark navy canvas with crisp high-contrast typography and translucent glassmorphic surfaces that keep attention on the conversation, real-time feedback, and progress metrics.

The visual language blends **Modern Dark SaaS** precision with **Soft Glassmorphism**: deep navy grounds (`#0B1020`), subtle translucent card layers, rounded corners, and energetic violet-to-cyan gradient accents reserved for primary calls to action, active states, and key highlights.

## Colors

The color system is built around a deep navy canvas (`#0B1020`) paired with cool slate-tinted off-white text for high contrast without harsh halation. Violet (`#7C3AED`) and cyan (`#06B6D4`) serve as the signature brand gradient accents for primary actions and active interview indicators, while semantic roles ensure accessible contrast across every surface tier.

- **Navy Ground (`navy-ground`):** `#0B1020` — the primary full-bleed dark navy canvas background.
- **Primary & Secondary Accents:** Violet (`#7C3AED` / `#D2BBFF`) and Cyan (`#06B6D4` / `#4CD7F6`) form the brand gradient and interactive highlights.
- **Glass Surfaces:** Elevated containers (`surface-container-low`, `surface-container`, `surface-container-high`) use translucent dark-navy fills with subtle `outline-variant` borders.

```yaml
colors:
  navy-ground: "#0B1020"
  violet-accent: "#7C3AED"
  cyan-accent: "#06B6D4"
  success: "#34D399"
  on-success: "#022C22"
  warning: "#FBBF24"
  on-warning: "#451A03"
  primary: "#D2BBFF"
  on-primary: "#3F008E"
  primary-container: "#7C3AED"
  on-primary-container: "#F7EDFF"
  secondary: "#4CD7F6"
  on-secondary: "#003640"
  secondary-container: "#00687A"
  on-secondary-container: "#D8F6FF"
  tertiary: "#FFB784"
  on-tertiary: "#4F2500"
  error: "#FFB4AB"
  on-error: "#690005"
  background: "#0B1020"
  on-background: "#F1F5F9"
  surface: "#0B1020"
  surface-dim: "#080D1D"
  surface-bright: "#252B42"
  surface-container-lowest: "#080D1D"
  surface-container-low: "#11172B"
  surface-container: "#161D35"
  surface-container-high: "#1E2642"
  surface-container-highest: "#283254"
  on-surface: "#F1F5F9"
  surface-variant: "#283254"
  on-surface-variant: "#CBD5E1"
  outline: "#94A3B8"
  outline-variant: "#334155"
  inverse-surface: "#F1F5F9"
  inverse-on-surface: "#0B1020"
  shadow: "#000000"
  scrim: "#000000"
```

## Typography

PrepPilot uses **Inter** across all display, headline, title, body, and label roles for crisp legibility, clean geometric proportions, and reliable `tabular-nums` alignment on interview timers and scores. **JetBrains Mono** is available for technical code snippets or telemetry readouts.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 64px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.7px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a responsive **12-column Fluid-to-Max-Width Grid** (`max-w-7xl` / `1280px` container) with generous vertical section breathing room (`80px`–`96px` on desktop, `48px`–`64px` on mobile) and a strict `4px`/`8px` spacing rhythm. Multi-column desktop grids collapse cleanly to single-column stacks below `md` (`768px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
  page-margin: 24px
```

## Elevation & Depth

Depth is communicated through **Soft Glassmorphism** and **Tonal Surface Layering** rather than heavy drop shadows:

- **Glass Cards:** Semi-transparent `surface-container` or `surface-container-low` fills (`bg-surface-container/60 backdrop-blur-xl`) paired with a crisp `1px` `border-outline-variant/50` hairline border and subtle inner top-edge highlight.
- **Interactive Preview Frame:** The interview preview window sits on `surface-container-low` with a soft ambient violet-cyan glow behind it and a crisp `outline-variant` border.
- **Sticky Navigation:** Uses `bg-navy-ground/80 backdrop-blur-md` with a subtle bottom `outline-variant/40` divider.

## Shapes

Rounded corners give the interface an approachable, modern feel for students and job seekers while keeping interactive controls crisp and tactile. Nested elements step down their corner radius (`outer - padding`) so inner badges and inputs sit harmoniously inside glass cards.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and purposeful. Buttons and glass cards respond immediately on hover (`150ms`) with subtle opacity, border-brightness, or `translateY(-2px)` lift. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Encouraging, direct, and practical—like a sharp career coach, never robotic or overly hyped. Avoid empty buzzwords.
- **Capitalization:** Sentence case for headlines, feature titles, step descriptions, and buttons (e.g., "Start free interview", "How it works").
- **Button and action labels:** Action-oriented verb phrases naming the outcome ("Start free interview", "Watch 2-min demo", "Choose role").
- **Numbers:** Use `tabular-nums` for timers, match percentages, and step indices.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
