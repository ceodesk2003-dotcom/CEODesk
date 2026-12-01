---
name: linear-design-system
description: "Reference guide and architectural specification for the Linear Obsidian UI design system in CEODesk. Use when designing, creating, or modifying any UI component or view to ensure pixel-perfect fidelity with Linear's dark obsidian interface."
---

# Linear Obsidian UI Design System

This skill defines the visual architecture, component hierarchy, colors, and layout rules based on Linear's desktop interface (screenshot reference `media_1795775966196_7281866c.png`).

## 1. Core Principles
- **Obsidian Dark Palette**: `#08090a` outer frame and main canvas, `#0f1011` sidebar/panel/drawer surface, hairline borders (`rgba(255, 255, 255, 0.08)`), rounded `10px`.
- **No Grey Filled Cards or Borders (`cardSurface: 'transparent'`)**: All list rows, section lists, Kanban cards, and empty states MUST sit framelessly on the `#08090a` obsidian canvas (`bgcolor: 'transparent'`) with **no borders at all** (no outer box borders and no row divider borders) — rely on clean spacing, aligned columns, and subtle `hover` (`rgba(255, 255, 255, 0.04)`). Reserve `#151618` (`subtle`) only for form inputs, selects, and interactive controls.
- **No Heavy Borders or Cards**: All UI components use frameless floating surfaces, subtle hover shifts (`rgba(255, 255, 255, 0.04)` to `0.08)`), and minimal divider lines.
- **Micro-typography**: Clear hierarchy, 11px to 13px for sidebar items, 14px for headers, 24px bold for primary team headers.
- **Color Accents**:
  - Coral/Orange (`#f56538`): Team branding, active indicators.
  - Teal/Cyan (`#0fb5ae`): Workspace avatar badges.
  - Indigo/Violet (`#5e6ad2`): Primary buttons and active states.
  - Muted Silver (`#8a8f98`) & Dimmed Slate (`#62666d`): Text secondary and tertiary.

## 2. Layout Structure
- **Top macOS Window Chrome**: Traffic lights (`🔴 🟡 🟢`), navigation history (`‹ ›`), and tabs (`🟠 CEODesk +`).
- **Sidebar (Width: 240px)**:
  - Top workspace dropdown with avatar badge, search and compose icons.
  - Global navigation (`Inbox`, `My issues`, `Reviews`, `Documents`, `Agent`).
  - Section `Workspace ▾` (`Projects`, `Views`, `Loops`, `... More`).
  - Section `Your teams ▾` with team folder (`🟠 Team ▾` -> `Home`, `Issues`, `Projects`, `Views`).
  - Section `Try ▾` (`Import issues`, `+ Invite people`, `Connect GitHub`, `Linear Code`).
  - Footer with settings and agent actions.
- **Main Floating Canvas**:
  - Floating card inset by 8px margin from window edges.
  - Top breadcrumb bar with team name, star favorite (`☆`), and options (`···`).
  - Horizontal pill tab bar (`Overview`, `Documents`, `Loops`, `Members`).
  - Two-column interior: Main dynamic content area on the left, right rail info panel with `Members` and `Go to` shortcuts on the right.
