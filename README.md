# TrackIt — Campus Service Request Tracker

> Unofficial student concept for Digiicampus, not affiliated with Digii.

TrackIt is a portfolio-grade, mobile-first UI/UX concept prototype that makes campus service requests (Certificates, Gate Passes, Grievances, Bonafide Letters, Hostel Requests, and No-Dues) trackable like a parcel—with live timelines, SLA countdowns, safe escalation, and an SLA-prioritized Admin Operations Queue.

## Quick Start

```bash
npm install
npm run dev
```

Run unit tests for the workflow & SLA engine:

```bash
npm test
```

Build for production:

```bash
npm run build
```

## Key Routes

- `/` — **Student Mobile App** (full-screen on mobile; centered in a 390×844 device frame on desktop)
- `/requests/:id` — **Request Detail** (parcel timeline, "Where it is now" SLA card, Remind 24h cooldown, post-SLA Escalate, owner chat, QR gate pass / PDF download)
- `/notifications` — **Notifications Centre** (Today/Earlier, pinned actionable items, collapsed reminders, mute low-priority)
- `/admin` — **Admin Queue Dashboard** (KPI strip, sortable/filterable SLA queue, side drawer with live hand-off to student timeline, bottleneck bar chart)
- `/case-study` — **UX Case Study** (Problem, Users, Flows, IA, Low-Fi Wireframes, Design System, and research placeholders)

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + CSS custom properties (Light & Dark themes, WCAG AA verified contrast)
- Framer Motion (`prefers-reduced-motion` respected via `MotionConfig`)
- Lucide React icons + Vitest
