# Nexora Logistics Design System

A concise, authoritative reference for the Nexora Logistics frontend (React 19, Tailwind CSS v4, Lucide React). Every public and internal route follows these rules.

## 1. Visual Direction

- **Character:** Precise, operationally intelligent, dependable, modern.
- **Public surfaces:** Deep navy (`#020617`) hero anchors paired with crisp white editorial bands, real logistics photography integrated into layouts, clear primary actions (`Track a Shipment`, `Contact Us`).
- **Internal workspace:** Calm light-slate canvas (`#F8FAFC`), flat hairline-bordered white surfaces (`1px solid #E2E8F0`), compact operational headers, `tabular-nums` on every figure/date/weight, minimal shadows, zero decorative gradients or glowing orbs.

### Anti-Patterns Rejected
- No `gray-*` palette mixing (use `slate-*` everywhere).
- No nested card boxes, decorative rings, blur orbs, or gratuitous gradients.
- No redundant eyebrows repeating the headline, no decorative section numbering inside operational dashboards, no emoji icons.
- No fake statistics, trend charts, or unimplemented product claims (no live GPS, route optimization, reassignment, telematics, or payments).

## 2. Color Roles

| Role | Token / Tailwind | Usage |
|---|---|---|
| Primary Brand | `blue-700` (`#1D4ED8`, hover `blue-800`) | Primary actions, active navigation, links, focus anchors |
| Dark Anchor | `slate-950` (`#020617`) / `slate-900` | Public hero anchors, dark narrative bands |
| Dark Highlight | `blue-400` / `blue-300` | Subtle accents on dark backgrounds only |
| Canvas | `slate-50` (`#F8FAFC`) | Internal workspace background, alternating public sections |
| Surface | `white` (`#FFFFFF`) | Tables, panels, forms, dialogs, drawers |
| Muted Surface | `slate-100` (`#F1F5F9`) | Table headers, neutral hover fills, muted pills |
| Borders | `slate-200` (default) / `slate-300` (inputs) | Single-pixel structural separators |
| Text Primary | `slate-900` | Headings, key row identifiers |
| Text Secondary | `slate-600` | Body copy, secondary table values |
| Text Muted | `slate-500` | Helper text, metadata, timestamps |

### Semantic Status Map (`StatusBadge.jsx`)
| Status | Style | Meaning |
|---|---|---|
| `delivered`, `available`, `active`, `replied`, `sent` | `emerald-700` / `emerald-50` | Complete, ready, or verified |
| `assigned`, `picked_up`, `new` | `blue-700` / `blue-50` | Committed or unread incoming |
| `in_transit`, `in_use`, `busy` | `sky-700` / `sky-50` | Actively in motion or occupied |
| `pending` | `amber-800` / `amber-50` | Waiting for operational action |
| `cancelled`, `failed` | `red-700` / `red-50` | Terminal error or cancellation |
| `inactive`, `unavailable`, `read` | `slate-600` / `slate-100` | Out of rotation or neutral state |

## 3. Typography (`Inter`)

- **Public H1:** `text-4xl lg:text-[3.35rem]`, `font-extrabold`, `tracking-tight`, `leading-[1.08]`
- **Public H2:** `text-3xl sm:text-4xl`, `font-bold`, `tracking-tight`, `leading-[1.16]`
- **Internal Page Title (H1):** `text-2xl`, `font-bold`, `tracking-tight`, `text-slate-900`
- **Panel / Dialog Title (H2):** `text-base`–`text-lg`, `font-semibold`, `text-slate-900`
- **Body:** `text-sm` internal / `text-base` public
- **Table Headers:** `text-[11px] font-semibold uppercase tracking-wider text-slate-500`
- **Data Figures / Dates / IDs:** `tabular-nums` on counts, weights, capacities, and timestamps; `tracking-wide` clean sans/mono only for literal codes (`NX-…`, license plates).

## 4. Spacing, Radius & Elevation

- **Internal shell:** `px-4 sm:px-6 lg:px-8 py-6` (`max-w-[1440px] mx-auto`).
- **Outer/inner radius discipline:** `rounded-xl` modals & drawers; `rounded-lg` panels & tables; `rounded-md` buttons, inputs & chips; `rounded-full` status pills.
- **Elevation:** Flat borders for resting workspace surfaces; `shadow-lg` reserved for dropdowns, dialogs, and drawers.

## 5. Shared UI Primitives

- `client/src/components/ui/Button.jsx` — `primary`, `secondary`, `ghost`, `danger`; `sm`, `md`, `lg`; built-in loading state.
- `client/src/components/ui/Overlay.jsx` — `Modal`, `SlideOver`, `ConfirmDialog` (`role="dialog"`, `aria-modal="true"`, Escape close, backdrop dismiss, scroll lock).
- `client/src/components/ui/Feedback.jsx` — `PageHeader`, `InlineAlert`, `EmptyState`, `LoadingRows`.
- `client/src/components/ui/FormField.jsx` — `FormField` with guaranteed `htmlFor`/`id` association and consistent `inputClass`/`selectClass`/`textareaClass`.
- `client/src/components/common/StatusBadge.jsx` — single source of truth for every status pill in the app.
- `client/src/components/common/ServiceReveal.jsx` — reduced-motion-safe scroll reveal for public storytelling pages only.
- `client/src/hooks/useDocumentTitle.js` — route-specific `<title>`.

## 6. Motion & Accessibility

- **Internal UI:** Crisp `150ms–200ms` transitions for hover, focus, modals, and drawers. No scroll-reveal animations on data screens.
- **Public pages:** Subtle enter/hover transitions respecting `@media (prefers-reduced-motion: reduce)`.
- **Accessibility:** Semantic HTML, linked labels, visible `focus-visible` rings, Escape-key closing, high-contrast status pills, keyboard-navigable controls, meaningful `alt` text.
