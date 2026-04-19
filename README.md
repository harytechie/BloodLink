# BloodLink React App

Full-featured blood donor matching platform built with React + Vite + Tailwind CSS + Leaflet.js

## 🚀 Setup & Run

Open a terminal in the `bloodlink-react` folder and run:

```bash
# 1. Install all dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open `http://localhost:5173` in your browser.

## 📋 Pages

| Route | Page |
|-------|------|
| `/` | Home Page — Search donors, GPS, CTAs |
| `/map` | Live Donor Map — Leaflet map with filters |
| `/emergency` | Emergency Request — Form with donor matching |
| `/register` | Donor Registration — Full form with GPS map preview |
| `/login` | Login — Role tabs, demo credentials |

## 🔑 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Donor | donor@bloodlink.com | donor123 |
| Hospital | hospital@bloodlink.com | hosp123 |
| Admin | admin@bloodlink.com | admin123 |

## 🛠 Tech Stack

- **React 18** + **Vite** — Fast dev builds
- **React Router v6** — SPA routing
- **Tailwind CSS v3** — Utility-first styling
- **Leaflet.js 1.9.4** — Interactive maps
- **Material Symbols Outlined** — Icons
- **Inter font** — Typography
