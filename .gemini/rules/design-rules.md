---
description: Filmove Impeccable Design System & Anti-AI-Slop Rules
globs: src/**/*.{tsx,ts,jsx,js,css}
---

# Filmove Impeccable Design Guidelines

Always consult and strictly adhere to `DESIGN.md` in the project root whenever writing or modifying UI components, pages, styles, and layouts.

### Key Enforcements:
1. **Palette:** Pure OLED Black (`#050505`) canvas, dark elevated surfaces (`#0c0c0c`, `#121212`), single focal amber accent (`#f59e0b` / `#d97706`). Never use generic AI purple/cyan gradients.
2. **Borders:** Borderless aesthetic (`border: none`). Use background elevation and drop shadows instead of white/gray border outlines.
3. **Spacing:** Strict 8-point grid (all spacing, padding, gap, margins must be multiples of 4 or 8px).
4. **Anti-Clipping:** Any horizontal scroll container with scaling items (such as `.carousel-scroll-track`) must have at least 20px+ vertical padding to avoid cutting off scaled active cards.
5. **Fluid Typography:** Use `clamp()` for headings and responsive typography.
