# PrepPilot Design System (`DESIGN.md`)

Extracted from `Design/preppilot_design_system.md` and the Stitch design screens. Reuse these tokens, fonts, and shared components across all phases.

## 1. Colors
- **Navy Ground (`navy-ground` / `background` / `surface`):** `#0B1020`
- **Surface Dim / Lowest (`surface-dim` / `surface-container-lowest`):** `#080D1D`
- **Surface Container Low:** `#11172B`
- **Surface Container:** `#161D35`
- **Surface Container High:** `#1E2642`
- **Surface Container Highest / Variant:** `#283254`
- **Surface Bright:** `#252B42`
- **Primary (`primary`):** `#D2BBFF` (`on-primary`: `#3F008E`)
- **Primary Container / Violet Accent (`primary-container` / `violet-accent`):** `#7C3AED` (`on-primary-container`: `#F7EDFF`)
- **Secondary (`secondary`):** `#4CD7F6` (`on-secondary`: `#003640`)
- **Secondary Container (`secondary-container`):** `#00687A` (`on-secondary-container`: `#D8F6FF`)
- **Cyan Accent (`cyan-accent`):** `#06B6D4`
- **Tertiary (`tertiary`):** `#FFB784` (`on-tertiary`: `#4F2500`)
- **Success (`success`):** `#34D399` (`on-success`: `#022C22`)
- **Warning (`warning`):** `#FBBF24` (`on-warning`: `#451A03`)
- **Error (`error`):** `#FFB4AB` (`on-error`: `#690005`)
- **On Surface / On Background:** `#F1F5F9`
- **On Surface Variant:** `#CBD5E1`
- **Outline:** `#94A3B8`
- **Outline Variant:** `#334155`

## 2. Typography
- **UI / Display / Body / Label Font:** `Inter` (`400`, `500`, `600`, `700`) via Google Fonts
- **Monospace Font:** `JetBrains Mono` (`500`) for timers, scores, counters (`tabular-nums`)
- **Icons:** `Material Symbols Outlined` (`wght 100..700`)

### Type Scale
- `display-lg`: 56px / 64px, `-1.2px`, 700 (`display-lg-mobile`: 32px / 40px, `-0.6px`, 700)
- `headline-lg`: 36px / 44px, `-0.7px`, 700 (`headline-lg-mobile`: 28px / 34px, `-0.4px`, 700)
- `headline-md`: 24px / 32px, `-0.3px`, 600
- `title-lg`: 20px / 28px, `-0.2px`, 600
- `title-md`: 16px / 24px, 0px, 600
- `body-lg`: 18px / 28px, 400
- `body-md`: 16px / 24px, 400
- `body-sm`: 14px / 20px, 400
- `label-lg`: 15px / 20px, 600
- `label-md`: 13px / 18px, `0.1px`, 500
- `label-sm`: 12px / 16px, `0.2px`, 500
- `mono-sm`: 13px / 18px, 500

## 3. Spacing, Radius & Motion
- **Radius:** `sm` 6px, `DEFAULT` 10px, `md` 12px, `lg` 16px, `xl` 24px, `full` 9999px
- **Spacing:** `gutter-xs` 4px, `gutter-sm` 8px, `gutter-md` 16px, `gutter-lg` 24px, `gutter-xl` 32px, `section-sm` 48px, `section-lg` 80px, `page-margin` 24px
- **Motion:** `state-change` `150ms ease-out`, `surface-enter` `250ms cubic-bezier(0.2, 0, 0, 1)`

## 4. Shared Components
- **BrandLogo:** 36x36 `rounded-md` gradient icon (`from-primary to-secondary`, `flight_takeoff`) + `PrepPilot` wordmark (`font-headline text-title-lg text-on-surface`).
- **GlassCard (`card-elevated`):** `rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl`.
- **PrimaryButton (`button-primary` / `button-with-icon`):** `rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-secondary`.
- **SecondaryButton (`button-secondary`):** `rounded-md bg-surface-container/70 backdrop-blur-md border border-outline-variant/60 text-on-surface font-label text-label-lg hover:bg-surface-container-high hover:border-outline`.
- **StatusBadge (`badge-status` / `badge-success` / `badge-numeric`):** Pill badge with `rounded-full` and semantic border/background (`bg-surface-container/80 border-outline-variant/60 text-secondary`, or `bg-success/15 border-success/40 text-success`).
- **AppHeader:** Sticky `bg-navy-ground/80 backdrop-blur-md border-b border-outline-variant/40` header with desktop nav + mobile menu drawer.
- **FormInput:** `bg-surface-dim/90 border border-outline-variant/70 rounded-md text-on-surface placeholder:text-outline focus:border-secondary focus:ring-1 focus:ring-secondary`, with `border-error/70` and inline error icon + text on invalid state.
