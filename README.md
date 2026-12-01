# SalfaNet RADIUS — Modern Admin Panel

A modern, shadcn-inspired redesign of [mikrotikscript/salfanet_radius](https://github.com/mikrotikscript/salfanet_radius) — a MikroTik RADIUS / Hotspot / PPPoE billing & ISP management system — rebuilt as a fast, zero-build single-page application.

> Original project: PHP / CodeIgniter + MySQL. This redesign keeps the same domain model and workflows but ships a completely modern UI: clean sidebar navigation, card-based dashboards, dark/light theme, toast notifications and a responsive mobile layout.

## Features

| Area | Modules |
| --- | --- |
| **Main** | Dashboard (KPIs, sales chart, live activity) |
| **PPPoE** | Customers (Pelanggan), Bandwidth Profiles, Online Sessions (live disconnect) |
| **Hotspot** | Vouchers (bulk generation, print-ready), Agents & Resellers |
| **Billing** | Invoices (Tagihan), Manual Payments, Payment Gateways |
| **Finance** | Finance module, Reports & Export |
| **Network** | Routers & NAS, FTTH Devices (ODP/ONT) |
| **System** | WhatsApp Gateway, System Users (staff & roles), Settings |

- Dark / light theme toggle
- Demo mode: seeded data (customers, vouchers, invoices, sessions) stored in your browser — no backend needed
- Fully client-side: plain HTML + CSS + vanilla JS, no build step, no dependencies

## Run it

Open `index.html` directly in a browser, or serve the folder (recommended):

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then log in with **any username and password** (demo mode — authentication is simulated client-side and data persists in `localStorage`).

## Project structure

```
index.html          # App shell + login screen (markup)
styles.css          # Design system & all component styles
js/
  01-icons.js       # Inline SVG icon set (lucide-style)
  02-seed-data.js   # Demo database seed (customers, vouchers, invoices…)
  03-toast.js       # Toast notification system
  04-navigation.js  # Router, sidebar, topbar, page meta
  05-hotspot.js     # Hotspot, PPPoE & billing page renderers
  06-reports.js     # Reports, finance, system pages & app boot
```

## Credits

Based on the feature set of [salfanet_radius](https://github.com/mikrotikscript/salfanet_radius) by mikrotikscript. UI redesigned from scratch with a shadcn/ui-inspired design language.
