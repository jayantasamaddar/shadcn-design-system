---
name: Bio-Grid Light
colors:
  surface: "#f7f9fb"
  surface-dim: "#d8dadc"
  surface-bright: "#f7f9fb"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f2f4f6"
  surface-container: "#eceef0"
  surface-container-high: "#e6e8ea"
  surface-container-highest: "#e0e3e5"
  on-surface: "#191c1e"
  on-surface-variant: "#3c4a40"
  inverse-surface: "#2d3133"
  inverse-on-surface: "#eff1f3"
  outline: "#6c7b6f"
  outline-variant: "#bacbbd"
  surface-tint: "#006d43"
  primary: "#006d43"
  on-primary: "#ffffff"
  primary-container: "#00d186"
  on-primary-container: "#005333"
  inverse-primary: "#2fe194"
  secondary: "#565e74"
  on-secondary: "#ffffff"
  secondary-container: "#dae2fd"
  on-secondary-container: "#5c647a"
  tertiary: "#515f77"
  on-tertiary: "#ffffff"
  tertiary-container: "#aab8d3"
  on-tertiary-container: "#3b4960"
  error: "#ba1a1a"
  on-error: "#ffffff"
  error-container: "#ffdad6"
  on-error-container: "#93000a"
  primary-fixed: "#58feae"
  primary-fixed-dim: "#2fe194"
  on-primary-fixed: "#002111"
  on-primary-fixed-variant: "#005232"
  secondary-fixed: "#dae2fd"
  secondary-fixed-dim: "#bec6e0"
  on-secondary-fixed: "#131b2e"
  on-secondary-fixed-variant: "#3f465c"
  tertiary-fixed: "#d5e3ff"
  tertiary-fixed-dim: "#b9c7e3"
  on-tertiary-fixed: "#0d1c31"
  on-tertiary-fixed-variant: "#39475e"
  background: "#f7f9fb"
  on-background: "#191c1e"
  surface-variant: "#e0e3e5"
typography:
  display-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: "700"
    lineHeight: "1.1"
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: "700"
    lineHeight: "1.2"
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: "600"
    lineHeight: "1.3"
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: "400"
    lineHeight: "1.6"
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.6"
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: "400"
    lineHeight: "1.5"
  label-bold:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: "700"
    lineHeight: "1"
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: "500"
    lineHeight: "1"
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  gutter: 20px
  margin: 32px
  container-max: 1440px
---

## Brand & Style

The design system is engineered for high-stakes enterprise environments where clarity, speed of data digestion, and biological precision are paramount. The aesthetic is **Corporate Modern** with a strong leaning toward **Minimalism**, utilizing a structured bento-box architecture to organize complex biological datasets into intuitive, digestible modules.

The brand personality is authoritative yet optimistic—conveyed through the vibrant "Bio-Green" primary color set against a clinical, pure white backdrop. The UI should evoke a sense of "digital sterility" and professional confidence, moving away from heavy gradients in favor of subtle depth, soft shadows, and precise linework.

## Colors

This design system utilizes a high-contrast light palette to ensure maximum legibility and an "enterprise-grade" feel.

- **Primary (#00D186):** Used for critical action buttons, progress indicators, and active states. It represents growth and biological vitality.
- **Surface (#F8FAFC):** The foundational color for bento-box containers, separating content from the pure white background.
- **Deep Slate (#0F172A):** Provides grounded, high-contrast legibility for primary headers and body text.
- **Muted Slate (#64728B):** Reserved for secondary information, meta-data, and placeholder text.
- **Success/Warning/Error:** Maintain a consistent saturation level with the Bio-Green for semantic states (e.g., #10B981 Success, #F59E0B Warning, #EF4444 Error).

## Typography

The design system exclusively uses **Plus Jakarta Sans** to balance professional rigidity with friendly, modern curves.

Headlines utilize tight letter spacing and heavier weights to command attention within bento modules. Body text is optimized for long-form data reading with generous line heights (1.6x). Labels and micro-copy use an uppercase, tracking-heavy style for taxonomic data classification, ensuring that technical terms are easily scannable.

## Layout & Spacing

The layout is governed by a **Fixed Grid Bento Architecture**. Elements are housed within discrete containers that snap to a 12-column grid.

- **Gutter Strategy:** A consistent 20px gutter ensures that bento boxes feel distinct but unified.
- **Rhythm:** An 8px soft-grid system dictates internal padding.
- **Module Sizing:** Bento boxes should span 3, 4, 6, or 12 columns. Avoid odd-numbered column spans to maintain mathematical harmony.
- **Padding:** Internal module padding is set to 24px (lg) to give data visualizations significant breathing room.

## Elevation & Depth

This design system avoids heavy shadows to maintain a clean "light-mode" aesthetic. Depth is communicated through a three-tier hierarchy:

1.  **Level 0 (Background):** #FFFFFF. The base canvas.
2.  **Level 1 (Bento Surface):** #F8FAFC. Elements use a subtle 1px border (#E2E8F0) and a soft, diffused shadow (0 4px 12px rgba(15, 23, 42, 0.03)).
3.  **Level 2 (Active/Floating):** Use for dropdowns and modals. These features utilize a more pronounced shadow (0 12px 24px rgba(15, 23, 42, 0.08)) to appear physically above the grid.

Backdrop blurs (10px) are used sparingly for modal overlays to keep the user focused on the active task while maintaining spatial context.

## Shapes

The shape language is "Softly Geometric." A standard corner radius of 0.5rem (8px) is applied to all standard bento modules and input fields. This provides a approachable feel without sacrificing the professional integrity of an enterprise tool.

Larger containers (Cards/Bento Boxes) can scale up to 1rem (16px) for a more modern, high-end look, while nested elements like status chips use a pill-shape for immediate visual differentiation.

## Components

- **Buttons:** Primary buttons use the Bio-Green (#00D186) background with white text. Hover states should darken slightly. Secondary buttons use a subtle Slate border with no fill.
- **Bento Cards:** The core component. Must include a title, optional icon, and the #F8FAFC background. Borders must be #E2E8F0.
- **Input Fields:** Pure white background (#FFFFFF) with a 1px Slate-200 border. Focus states transition the border to Bio-Green with a subtle 2px outer glow.
- **Status Chips:** Small, pill-shaped markers. Use a 10% opacity version of the semantic color for the background and 100% opacity for the text (e.g., Light Green BG with Dark Green Text).
- **Data Grids:** Rows should use alternating white and #F8FAFC backgrounds for readability. Column headers use the `label-bold` typographic style.
- **Progress Indicators:** Use thin, 4px Bio-Green bars to indicate completion of biological sequencing or data processing tasks.
