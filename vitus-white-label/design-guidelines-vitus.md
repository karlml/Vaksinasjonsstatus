# Vitusapotek Design Guidelines

## Purpose
This document captures the design system signals that can be verified from `https://www.vitusapotek.no/` and relevant subpages, with a focus on what is needed to build a white-label React application for Vitusapotek.

The guidance below is based on:
- Live HTML and CSS inspection of `vitusapotek.no`
- Extracted stylesheet bundles from `combined.css`
- Official logo assets referenced by the site itself
- Visual inspection of homepage, services pages, footer, and product detail patterns

Use this as the Vitusapotek brand profile inside a multi-tenant white-label system.

## Source Assets

### Brand assets discovered
- Main PNG logo: `https://www.vitusapotek.no/medias/Vitus-logo-web-test.png`
- Main SVG logo: `https://www.vitusapotek.no/_ui/responsive/theme-blue/images/svg/vitusapotek-logo.svg`
- Favicon: `https://www.vitusapotek.no/_ui/favicon.ico`
- PNG favicons:
  - `https://www.vitusapotek.no/_ui/favicon-16x16.png`
  - `https://www.vitusapotek.no/_ui/favicon-32x32.png`
  - `https://www.vitusapotek.no/_ui/favicon-96x96.png`
- Apple touch icons:
  - `https://www.vitusapotek.no/_ui/apple-icon-57x57.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-60x60.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-72x72.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-76x76.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-114x114.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-120x120.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-144x144.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-152x152.png`
  - `https://www.vitusapotek.no/_ui/apple-icon-180x180.png`
- Web app manifest: `https://www.vitusapotek.no/_ui/manifest.json`

### Logo anatomy
The official SVG uses two main brand colors:

| Logo part | Color |
| --- | --- |
| `vitus` | `#005B2D` |
| `apotek+` and plus icon | `#84BF41` |

### Logo usage guidance
- Prefer the official SVG wherever possible.
- Keep the logo on white or very light neutral backgrounds.
- Preserve the two-color treatment. Do not flatten it into one brand color unless there is a strict monochrome requirement.
- Avoid adding shadows, outlines, gradients, or recoloring the plus icon.
- Recommended minimum digital size:
  - Full logo: `120px` width
  - Header logo target: `160px` to `220px` width

## Brand Character
Vitusapotek presents as:
- Clinical, but not cold
- Trustworthy, but still retail-friendly
- Green-forward, with soft rounded UI
- Clean and legible over decorative
- Promotional when needed, but restrained

This means the React app should feel:
- Safe
- Informative
- Efficient
- Friendly
- Clearly healthcare-adjacent, not lifestyle-luxury

## Typography

### Verified font setup from site CSS
Primary text styles on the live site are built on Lato files aliased as custom font-family names:
- `lloyds_sanslight`
- `lloyds_sansbold`
- `lloyds_sansitalic`

The underlying font files point to Lato:
- `lato-regular`
- `lato-bold`
- `lato-light`
- `Lato-Italic`
- `Lato-LightItalic`

The site also references:
- `VAFont`, backed by `Inter-variable.ttf`
- `"Open Sans", sans-serif`

### Recommendation for React implementation
Use:
- `Lato` as the default product and content font
- `Inter` only if you want to mirror the newer navigation treatment

Suggested app stack:

```css
font-family: "Lato", "Inter", "Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

### Type scale

| Token | Size | Line height | Weight | Intended use |
| --- | --- | --- | --- | --- |
| `text-xs` | `12px` | `16px` | `400` | metadata, captions |
| `text-sm` | `14px` | `20px` | `400` | secondary body, helper text |
| `text-base` | `16px` | `24px` | `400` | default body |
| `text-lg` | `18px` | `24px` | `700` | strong labels, CTA text |
| `text-xl` | `20px` | `24px` | `700` | card titles, section labels |
| `text-2xl` | `24px` | `28px` | `700` | h3 |
| `text-3xl` | `32px` | `36px` | `700` | h2 |
| `text-4xl` | `40px` | `44px` | `700` | h1 desktop |

### Heading sizes verified from CSS

| Element | Desktop | Mobile |
| --- | --- | --- |
| `body` | `16px / 24px` | `16px / 24px` |
| `h1` | `40px / 44px` | `32px / 36px` |
| `h2` | `32px / 36px` | `28px / 32px` |
| `h3` | `24px / 28px` | `24px / 28px` |
| `h4` | `20px / 24px` | `20px / 24px` |

### Typography behavior
- Body text color should default to `#404040`.
- Headings should use bold weight and darker green or near-black only where emphasis is necessary.
- Avoid overly condensed or geometric fonts. The Vitusapotek experience is soft and practical.

## Color System

### Primary brand greens

| Token | Value | Role |
| --- | --- | --- |
| `brand-primary` | `#166729` | main CTA, principal action color |
| `brand-primary-dark` | `#005B2D` | logo text, deep brand anchor |
| `brand-primary-deep` | `#01540A` | dark emphasis green |
| `brand-primary-hover` | `#29733A` | primary hover state |
| `brand-primary-active` | `#61986E` | primary active and focus tone |
| `brand-link-green` | `#00884F` | green link/action highlight |
| `brand-alt-green` | `#177424` | alternate strong green |

### Secondary greens and supportive tones

| Token | Value | Role |
| --- | --- | --- |
| `brand-lime` | `#84BF41` | logo accent, selected controls, highlight |
| `brand-mid-green` | `#58AE57` | icon accents, borders, search/button support |
| `brand-bright-lime` | `#97BE0D` | promotional accent |
| `brand-tint` | `rgba(132, 191, 65, 0.2)` | soft highlight backgrounds |

### Neutrals

| Token | Value | Role |
| --- | --- | --- |
| `white` | `#FFFFFF` | app background |
| `text-primary` | `#404040` | default body text |
| `text-secondary` | `#6B6B6A` | muted content and labels |
| `text-muted` | `#777777` | tertiary text |
| `text-subtle` | `#A4A4A4` | low-priority text |
| `border-default` | `#E0E0E0` | standard borders |
| `border-soft` | `#E5E5E5` | dividers |
| `border-alt` | `#DDDDDD` | table lines and legacy dividers |
| `surface-soft` | `#F5F8F9` | pale content panels |
| `surface-green-soft` | `#EEF4EF` | tinted separator backgrounds |
| `surface-green-soft-2` | `#F7FAF2` | lighter green wash |
| `surface-neutral-soft` | `#F9F9F9` | soft neutral cards |
| `surface-cool-soft` | `#F2F4F7` | cool background blocks |
| `surface-slate-soft` | `#F1F5F9` | sticky and utility surfaces |
| `text-dark` | `#1A1A1A` | stronger text |
| `black` | `#000000` | minimal use only |

### Semantic colors

| Token | Value | Role |
| --- | --- | --- |
| `error` | `#D71920` | destructive, validation, warnings requiring attention |
| `warning` | `#FAA732` | medium warning accent |
| `warning-border` | `#FFBB36` | warning container border |
| `warning-bg` | `#FFF7E9` | warning background |
| `promo-orange` | `#AF4303` | promotional callouts |
| `promo-bg` | `#F1E0D1` | promotional badge/container background |
| `info` | `#2B98CE` | info states |
| `info-alt` | `#0486E0` | bright info/action blue |

## Component Tokens

### Border radius
The site strongly favors rounded UI.

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | `4px` | badges, small containers |
| `radius-md` | `5px` | chips and alerts |
| `radius-lg` | `10px` | cards and larger containers |
| `radius-xl` | `20px` | soft rounded surfaces |
| `radius-pill` | `30px` | primary and secondary buttons |
| `radius-pill-lg` | `32px` | search and larger pills |
| `radius-full` | `100px` | full capsule treatment |
| `radius-circle` | `50%` | round icons and circular badges |

### Shadows

| Token | Value | Use |
| --- | --- | --- |
| `shadow-card` | `0 0 10px 0 rgba(0, 0, 0, 0.13)` | product hover, elevated surfaces |
| `shadow-dropdown` | `0 6px 12px rgba(0, 0, 0, 0.175)` | menus and overlays |
| `shadow-elevated` | `0 2px 6px rgba(0, 0, 0, 0.2)` | lightweight elevation |
| `shadow-modal` | `0 5px 15px rgba(0, 0, 0, 0.5)` | modal dialogs |

### Spacing
The live CSS is legacy and not tokenized, but visual and component patterns suggest this practical scale:

| Token | Value |
| --- | --- |
| `space-1` | `4px` |
| `space-2` | `8px` |
| `space-3` | `12px` |
| `space-4` | `16px` |
| `space-5` | `20px` |
| `space-6` | `24px` |
| `space-8` | `32px` |
| `space-10` | `40px` |
| `space-12` | `48px` |
| `space-16` | `64px` |

## Buttons

### Primary button
Verified from site CSS:

```css
.btn-primary {
  color: #fff;
  background-color: #166729;
  padding: 12px 24px;
  border-radius: 30px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 700;
}

.btn-primary:hover {
  background-color: #29733A;
}

.btn-primary:active,
.btn-primary:focus {
  background-color: #61986E;
}
```

### Secondary button
Verified from site CSS:

```css
.btn-secondary {
  color: #475569;
  background-color: #fff;
  padding: 12px 12px 12px 10px;
  border: 2px solid #475569;
  border-radius: 30px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 700;
}

.btn-secondary:hover {
  background-color: #F2F9F3;
  color: #0D5C1F;
  border-color: #0D5C1F;
}
```

### Default button
Verified from site CSS:

```css
.btn-default {
  background-color: transparent;
  border: 1px solid #CDD1D5;
  border-radius: 50px;
  font-family: "lloyds_sanslight";
}
```

### React usage guidance
- Use pill buttons as the default action shape.
- Keep primary CTAs green with white text.
- Avoid ultra-flat square buttons.
- Preserve bold button typography.
- Use a minimum height of `48px` for touch targets.

## Forms and Inputs
Patterns from the site suggest:
- Rounded search and action surfaces
- Neutral borders with green emphasis on active states
- Green radios and checkboxes using `#84BF41`
- Soft green tinted helper and membership areas

### Recommended input styling
- Height: `48px`
- Border: `1px solid #E0E0E0`
- Border radius: `10px` for fields, `32px` for search bars
- Text color: `#404040`
- Placeholder: `#777777`
- Focus ring: `0 0 0 3px rgba(132, 191, 65, 0.25)`
- Focus border: `#84BF41`

## Product Commerce Patterns

### Product cards
Observed patterns across listing and PDP modules:
- White or near-white card base
- Subtle grey border and occasional hover shadow
- Moderate corner rounding
- Strong price hierarchy
- Large green add-to-cart CTA
- Orange or green promotional badges
- Member offer blocks using soft green tint

### Recommended product card spec
- Background: `#FFFFFF`
- Border: `1px solid #E0E0E0`
- Radius: `10px`
- Padding: `16px` to `20px`
- Gap between elements: `8px` to `16px`
- Hover shadow: `shadow-card`

### Promotional badges
Observed badge colors include:
- Orange promotional treatment
- Soft green membership treatment

Recommended mapping:
- Discount badge text: white
- Discount badge background: `#AF4303` or a controlled orange derived from the live promo treatment
- Member badge background: `rgba(132, 191, 65, 0.2)`
- Member badge text: `#166729`

## Navigation

### Structure
The site uses:
- A clean white header
- Left-aligned brand logo
- Prominent search
- Utility actions such as login, prescription, cart
- A product navigation system with icon support

### Navigation font
The newer navigation layer references `VAFont`, backed by Inter variable.

### Navigation treatment
- Background: white
- Border/divider: light grey
- Action accents: greens and occasional orange campaign iconography
- Maintain a clean healthcare-retail tone, not a heavy editorial look

### Recommended header spec
- Header background: `#FFFFFF`
- Bottom border: `1px solid #E5E5E5`
- Header height: `72px` to `96px` desktop, depending on whether search is embedded
- Search radius: `32px`

## Footer

Verified asset reference in CSS:
- Footer logo background image uses `vitusapotek-logo.svg`

Observed footer character:
- Light background
- Dense but structured informational links
- Utility/legal content
- Social and trust indicators

### Recommended footer spec
- Background: `#F9F9F9` or `#F5F8F9`
- Text: `#404040`
- Secondary text: `#777777`
- Link hover: green emphasis, underline allowed

## Iconography
The site references:
- `streamline`
- `Font Awesome 5`
- custom SVG assets in navigation

Guidance for the React app:
- Use a single icon set consistently
- Favor rounded or simple line icons
- Use green as the dominant functional accent
- Reserve orange only for campaigns, savings, or warnings

## Accessibility

### What to preserve
- Strong text readability
- Clear CTA prominence
- Distinct action hierarchy
- Sufficient contrast on white surfaces

### Implementation recommendations
- Minimum body text size: `16px`
- Maintain visible focus styles
- Do not use green-on-white combinations below WCAG AA contrast thresholds
- Keep interactive hit areas at least `44px` high
- Use both color and icon/text for warning or discount states

## White-Label Implementation Rules

### Tokens that should be tenant-configurable
- Logo asset path
- Brand greens
- Accent lime
- Semantic states
- Typography stack
- CTA shape
- Surface and border colors

### Tokens that should stay structurally stable across tenants
- Core spacing scale
- Basic type scale
- Accessibility minimums
- Interaction states
- Commerce card anatomy
- Search/header/footer layout rules

### Vitusapotek-specific defaults
- Primary color: `#166729`
- Logo dark green: `#005B2D`
- Accent lime: `#84BF41`
- Body text: `#404040`
- Border radius pill: `30px`
- Heading font weight: `700`
- Body font: `Lato`
- Navigation font: `Inter`

## React Build Recommendations

### Theme architecture
For a white-label app, represent Vitusapotek as:
- a typed theme object in TypeScript
- a CSS custom property layer for runtime theming
- a dedicated logo asset bundle

### Practical implementation split
- `src/themes/vitus.ts`: strongly typed design tokens
- `src/themes/vitus.css`: CSS custom properties
- `public/assets/logos/vitusapotek-logo.svg`: official logo asset

## Confidence and Caveats
- Colors, font families, button styles, and logo asset paths are verified from the live site code.
- Some page-level layout measurements are inferred from rendered patterns because the site CSS is bundled and legacy.
- The site mixes older and newer styling layers, so the React implementation should normalize these into one coherent token system rather than reproduce every legacy inconsistency.

## External References
- [Vitusapotek homepage](https://www.vitusapotek.no/)
- [Vitusapotek services page](https://www.vitusapotek.no/tjenester)
- [Vitusapotek about page](https://www.vitusapotek.no/om-oss)
