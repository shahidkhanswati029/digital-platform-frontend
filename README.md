# Digital Platform Frontend

Next.js website for the PLGMEA / Leather Garments Association digital platform. This repository contains the frontend only. The Express API lives in the backend repository and must be running for live content, login, and portal pages.

## Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- Optional Firebase Cloud Messaging for member push notifications

## Requirements

- Node.js 20 or newer
- npm
- The backend API, usually at `http://localhost:4000`

## Setup

```bash
npm install
copy .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`.

Set `NEXT_PUBLIC_API_URL` to the backend API root, including `/api`.

Start the site:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production:

```bash
npm run build
npm start
```

## Environment

Copy `.env.example` to `.env.local`. Never commit `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API root. Default in code is `http://localhost:4000/api`. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Optional Firebase web API key. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Optional Firebase auth domain. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Optional Firebase project ID. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Optional Firebase storage bucket. |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Optional Firebase sender ID. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Optional Firebase app ID. |
| `NEXT_PUBLIC_FIREBASE_VAPID_KEY` | Optional web push VAPID key. |

Leave the Firebase values empty if browser push is not configured. The rest of the site still works.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Regions and offices

Application regions use stable codes:

- `NORTH_CENTRAL` — North & Central, Sialkot office
- `SOUTH` — South, Karachi office

Directory listings keep their own zone names, including Northern Zone and Southern Zone.

## Main areas

Public pages include home, about, offices, leadership, directory, services, events, R&D, membership information, contact, and Ask LGA.

Account pages include login, password reset, the member portal, and the secretariat admin dashboard.

Login uses the backend HTTP-only cookie. The frontend origin must match the backend `CLIENT_URL`.

## Project layout

```text
src/app/          Routes for public, member, and admin pages
src/modules/      Feature UI and API helpers
src/shared/       Layout, API client, theme, and feedback
public/           Logo, photos, and the Firebase messaging worker
```
