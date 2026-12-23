# Gel-Only Nail Specialist Website

A refined, dark-luxury single-page website built with clean **HTML**, **Vanilla CSS**, and **Vanilla JavaScript** — designed exclusively for a gel nail specialist.

## Quick Customization

### 1. Update business details & booking links
Open [`script.js`](script.js) and edit the `STUDIO_CONFIG` object at the top:
- `studioName` — Coffin Nails
- `specialistName` — Kristin Tackett
- `city` / `addressLine2` — 3616 Netherland Inn Rd, Kingsport, Tennessee
- `bookingUrl` — Square Appointments booking link (`https://book.squareup.com/appointments/xodmbn3dr0j5xn/location/LEVC0820J9NPJ/services`)
- `facebookUrl` — Facebook page link (`https://www.facebook.com/share/1FpADkuexw/`)
- `instagramHandle` / `instagramUrl` — `@coffin.nails84`
- `email` — `coffinnails84@yahoo.com`
- `hoursLine1`–`hoursLine3` — Tuesday–Saturday, 10:00 AM–6:00 PM (Closed Sun & Mon)

### 2. Updating photos
All photos live inside the [`assets/`](assets/) folder (see [`assets/README.md`](assets/README.md)). Visitor photo uploading and drag-and-drop replacement are disabled for production security.

### 3. Edit services
Open [`index.html`](index.html) and look for `#service-menu` to tweak service titles or descriptions.

### 4. Deploy for free
Because this is a pure static site with zero build step, you can deploy the `gel-nail-studio` folder directly to **Netlify Drop**, **Vercel**, or **GitHub Pages** in under a minute.
