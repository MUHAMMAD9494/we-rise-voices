# WE RISE VOICES — Official Digital Platform

**Programme Identity:** WE RISE VOICES — *"From Local Voices to Global Impact."*  
**Advocacy Philosophy:** *"Amplify, Not Attack."*  
**Parent Organisation:** MBG Dynamic Production Limited  
**Initial Geographic Focus:** Borno State, Nigeria (all 27 Local Government Areas)

---

## Key Features

- **Brand-Derived Visual Design System**: Crafted directly from the official **WE RISE VOICES** logo (`#024A86` Royal Cobalt, `#F4C430` Sunrise Gold) and parent organisation **MBG Dynamic Production Limited** (`#0294B2` Teal), paired with local variable fonts (*Bricolage Grotesque*, *Instrument Serif*, *Plus Jakarta Sans*), smooth Framer Motion transitions (`prefers-reduced-motion` compliant), and an English / Hausa (`EN | HA`) interface toggle ready for full multilingual expansion.
- **Interactive Borno State 27-LGA Map (`/`, `/presence`, `/presence/[slug]`)**: Built from verified **GRID3 Nigeria / geoBoundaries (CC BY 4.0)** administrative boundaries — every one of the 27 LGAs is independently hoverable, clickable, searchable, and touch-friendly (including an enlarged callout for compact Maiduguri Metropolitan Council). Automatically updates when advocates are assigned or published in the dashboard.
- **Advocate Directory, Safeguarding & Per-Advocate QR Codes (`/advocates`, `/advocates/[slug]`)**:
  - Multi-facet search and filter by LGA, educational stage, and advocacy interest.
  - Strict safeguarding and consent controls enforced server-side: profiles cannot be published without recorded consent, advocates under 18 cannot be published without verified parental/guardian consent, and private contact details are never exposed publicly.
  - **Official QR Code Generation (`/api/advocates/[slug]/qr`)**: Generates scannable branded QR codes (PNG & SVG download, copyable verification link, and printable Official Advocate Credential Card) uniquely tied to each advocate's profile and `WRV-BO-XXXX` verification code.
- **Digital Media Centre (`/media`)**: Supports external video embedding from **YouTube** (privacy-enhanced `youtube-nocookie.com`), **Facebook**, **Instagram**, and **TikTok** with live search, category/language/format filters, and featured cinema player.
- **Programmes (`/programmes`, `/programmes/[slug]`)**: Database-driven advocacy programmes with objectives, target audience, activities, participating LGAs, related media, and partners.
- **Partners & Collaborations (`/partners`)**: Clearly separates *Current Partners*, *Previous Partners*, and *Institutional Collaborations*. Logos are only rendered publicly when explicit written logo permission is recorded.
- **Support Our Work (`/support`) & Contact (`/contact`)**: Highlights all 11 pathways to support (emphasising non-financial support alongside configurable verified financial instructions disabled by default), plus database-logged enquiry forms with honeypot protection and rate limiting.
- **Secure Administration Dashboard (`/admin`, `/admin/login`)**:
  - scrypt password hashing, HttpOnly SameSite=Strict signed sessions, CSRF origin validation, 4-tier RBAC (`super_admin`, `content_editor`, `advocate_manager`, `viewer`), secure image upload validation (magic bytes check), and immutable audit logging.
  - Full CRUD across Advocates & QR generation, Borno Map (27 LGAs), Media, Programmes, Partners, Enquiries Inbox, Editable Website Content & Impact Statistics, Users, and one-click removal of clearly labelled sample placeholders.

---

## Quick Start

```bash
pnpm install
pnpm run dev
```

Visit `http://localhost:3000`.

### Default Local Administration Account (`/admin/login`)
Configured via environment variables (see `.env.example`):

- **Email:** `admin@werisevoices.local`
- **Password:** `ChangeMe-WRV-2026!`

> **Important before production:** Copy `.env.example` to `.env.local`, set a strong random `WRV_SESSION_SECRET` (32+ chars), set your real `NEXT_PUBLIC_SITE_URL`, rotate the Super Administrator password in **Admin → Users & Audit Logs**, and remove demonstration placeholder records in **Admin → Content & Stats → Clear All Samples**.

---

## Scripts

| Script | Description |
|---|---|
| `pnpm run dev` | Run Next.js development server |
| `pnpm run build` | Production build |
| `pnpm run start` | Start production server |
| `pnpm run typecheck` | Strict TypeScript type-checking (`tsc --noEmit`) |
| `pnpm run map:build` | Rebuild `src/data/borno-map.json` from verified geoBoundaries ADM1/ADM2 GeoJSON |
| `pnpm run test:smoke` | Run automated end-to-end verification suite against a running server |
