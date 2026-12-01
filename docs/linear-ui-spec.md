# Linear Obsidian Design System Specification

## 1. Visual Hierarchy & Theme Tokens

### Canvas & Surfaces
- **App Outer Canvas (Behind Sidebar & Window)**: `#08090a` (Deep obsidian black)
- **Floating Main Canvas (App Viewport)**: `#0d0e11` (Elevated obsidian container with `border: 1px solid rgba(255, 255, 255, 0.08)`, `borderRadius: 10px`, `overflow: hidden`)
- **Active Navigation Pill / Highlight**: `rgba(255, 255, 255, 0.08)` or `#1c1d22`
- **Hover Surface**: `rgba(255, 255, 255, 0.04)`
- **Pill Tab Active**: `rgba(255, 255, 255, 0.12)` or `#23252b`
- **Pill Tab Inactive**: `transparent`

### Typography & Colors
- **Font Family**: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
- **Code / Monospace**: "SF Mono", "Fira Code", monospace
- **Text Primary**: `#f7f8f8` (High-contrast pure off-white)
- **Text Secondary**: `#8a8f98` (Muted silver gray)
- **Text Tertiary / Placeholder**: `#62666d` (Dimmed slate gray)
- **Accents**:
  - Linear Orange / Coral: `#f56538` / `#e25324`
  - Linear Violet / Indigo: `#5e6ad2`
  - Linear Cyan / Teal: `#0fb5ae` (Used for Workspace avatar badge)
  - Success: `#27ae60`
  - Warning: `#f2994a`
  - Danger: `#eb5757`

---

## 2. Layout Anatomy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🔴 🟡 🟢   🕒  ‹ ›  [ 🟠 CEODesk + ]                                         │
├──────────────┬──────────────────────────────────────────────────────────────┤
│              │ 🟠 CEODesk  ☆  ···                                         🔗│
│  [CE] CEODesk│ Overview  Documents  Loops  Members                          │
│  🔍  ✏️      ├──────────────────────────────────────────────┬───────────────┤
│              │                                              │ Members       │
│  Inbox     1 │  [🟠] CEODesk                                │  (CE)         │
│  My issues   │  Add a description...                        │               │
│  Reviews   • │                                              │ Go to         │
│  Documents   │  Team resources                   +  📑      │  💬 Connect   │
│  Agent       │  Add documents and links. Organize by...     │  ⚙️ Settings   │
│              │                                              │  📋 Issues    │
│  WORKSPACE ▾ │  [Active View Content Area:                  │  📦 Projects  │
│  Projects    │   Pulse / Channels / Tasks / GodsEye]        │  🗂️ Views     │
│  Views       │                                              │               │
│  Loops       │                                              │               │
│  ... More    │                                              │               │
│              │                                              │               │
│  YOUR TEAMS ▾│                                              │               │
│  🟠 CEODesk ▾│                                              │               │
│    🏠 Home   │                                              │               │
│    Issues    │                                              │               │
│    Projects  │                                              │               │
│    Views     │                                              │               │
│              │                                              │               │
│  TRY ▾       │                                              │               │
│  Import      │                                              │               │
│  + Invite    │                                              │               │
│  GitHub      │                                              │               │
│              │                                              │               │
│ ⚙️           │                                              │ ✈️ Agent  🕒  │
└──────────────┴──────────────────────────────────────────────┴───────────────┘
```

---

## 3. Sidebar Specification

1. **Top Bar**:
   - Workspace Badge: Circular avatar (e.g. Cyan `#0fb5ae`) with white initials + Workspace Name + subtle chevron `▾`.
   - Actions on right: Search icon (`🔍`) and Compose / New item icon (`✏️`).
2. **Global Navigation**:
   - `Inbox` (with badge `1` or unread count)
   - `My issues`
   - `Reviews` (with unread dot `•`)
   - `Documents`
   - `Agent` (AI Agent shortcut)
3. **Collapsible Workspace Section**:
   - Header: `Workspace ▾`
   - `Projects`
   - `Views`
   - `Loops`
   - `... More`
4. **Collapsible Your Teams Section**:
   - Header: `Your teams ▾`
   - Team Title: `🟠 <Workspace/Team Name> ▾`
   - Child Items:
     - `Home` (Selected default view: rounded capsule highlight `#1c1d22`, text `#f7f8f8`)
     - `Issues`
     - `Projects`
     - `Views`
5. **Collapsible Try / Integration Section**:
   - `Import issues`
   - `+ Invite people`
   - `Connect GitHub`
   - `Linear Code`
6. **Sidebar Footer**:
   - Bottom-left: Settings gear icon.
   - Bottom-right: Agent shortcut (`✈️ Agent`) and recent history (`🕒`).

---

## 4. Main Floating Canvas Specification

- **Shell**: Separated from window edges by `8px` margin (`my: 1, mr: 1, ml: 0`).
- **Surface**: `#0d0e11`, with subtle hairline border `1px solid rgba(255, 255, 255, 0.07)` and `borderRadius: 10px`.
- **Top Header Bar**:
   - Left: Team icon (Coral/Orange), Team Name, Star favorite icon (`☆`), Overflow options (`···`).
   - Right: Share/Copy link icon (`🔗`).
- **Tab Bar (Pills)**:
   - Horizontal list: `Overview`, `Documents`, `Loops`, `Members`.
   - Selected tab: Pill with background `rgba(255, 255, 255, 0.1)`, rounded `16px`, height `28px`, font size `12px`, font weight `500`.
   - Inactive tab: Transparent background, muted text `#8a8f98`, hover `#d0d3d8`.

---

## 5. Main Canvas Body & Right Rail Specification

- **Two-Column Split**:
   - **Left / Center Main Column**:
     - Large Team Title: 36px rounded-square coral icon + 24px bold title (`#f7f8f8`).
     - Subtitle / Description: Clickable "Add a description..." (`#62666d`).
     - Section: "Team resources" + inline `+` and document icon buttons.
     - Dynamic view container for the active tab (Overview / Issues / Channels / Pulse / GodsEye).
   - **Right Rail (Meta & Quick Navigation)**:
     - Width: `240px`, borderLeft: `1px solid rgba(255, 255, 255, 0.05)`.
     - Section `Members`: List of member avatar pills (Pink `#e8557e`, Teal `#0fb5ae`, etc.).
     - Section `Go to`:
       - `Connect channel` (Slack / chat icon)
       - `Team settings` (Gear icon)
       - `Issues` (Bug / Issue icon)
       - `Projects` (Cube icon)
       - `Views` (Layers icon)
