### Visual Design System (Modeled on Official AWS Builder Center)
Do NOT generate generic AI template aesthetics (no blurry purple/pink radial blobs, no glowing neon card borders, no glassmorphism, no heavy drop shadows). Follow this exact architectural style:

1. **Surface & Background Rhythm:**
   - **Hero & Footer:** Matte Deep Navy `#161D26` with a subtle CSS repeating linear-gradient gridline pattern (`1px` lines at `rgba(255,255,255,0.04)`, `48px` grid size) for an authentic engineering blueprint texture.
   - **Middle Content Sections:** Alternate cleanly between Pure White `#FFFFFF` and Cool Slate `#F1F5F9` with Deep Squid Ink `#232F3E` text.
   - **Card Borders:** Strictly flat surfaces using `1px solid #E2E8F0` on light sections and `1px solid #2A3544` on dark sections. Maximum border radius: `8px` (`rounded-lg`). Zero `shadow-xl` or colored glow shadows.

2. **Color Discipline:**
   - **Primary Action Accent:** AWS Orange `#FF9900` (hover `#EC7211`) — used strictly for primary CTA buttons and active link underlines.
   - **Category/Track Accent:** Cloud Teal `#00A1C9` — used strictly for small compact pill/tag badges (`Workshop`, `Hackathon`, `Study Jam`).
   - **Body Copy:** `#CBD5E1` on dark backgrounds, `#475569` on light backgrounds (minimum 4.5:1 contrast).

3. **Typography:**
   - Load **Inter** (UI & Headings, tight letter-spacing `tracking-tight`, `font-bold` for `h1`–`h3`) and **JetBrains Mono** (small `11px–12px` uppercase category tags, role labels, location coordinates, and metadata).

4. **Hero Visual Anchor (Anti-Slop):**
   - On the right side of the asymmetric hero, build a **flat modular CSS geometric grid motif** (inspired by AWS Builder Center's pixelated square blocks arranged on a faint grid) OR a crisp, flat dark terminal status card showing upcoming chapter metadata (`LOCATION: IPOH, MY`, `CHAPTER: PUO`, `TRACKS: CLOUD / DEVOPS / AI`). Do NOT use stock photos or glowing 3D illustrations.

5. **Iconography & Copy Restraint:**
   - Use **Lucide Icons** consistently (`w-4 h-4` or `w-5 h-5`, uniform stroke width) for all team links (website, LinkedIn) and social channels (Meetup, Instagram, WhatsApp).
   - Zero emojis in headings, buttons, badges, or nav links.
   - Keep copy concise, direct, and technical—no marketing buzzwords or placeholder lorem ipsum.