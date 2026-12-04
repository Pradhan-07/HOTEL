# Cleanup, Performance & Interactive Sections — CHANGES.md

## 1. What Changed
- **Removed Stats Band:** Deleted the `6 Room types / 1.2 acre / 2.6 km / 2.0 km` band below the beige ticker as requested.
- **Built `<ThingsToDo />` (`src/components/ThingsToDo.tsx`):**
  - Replaced the static text-heavy skydiving poster (`skydiving.webp`) with clean, text-free hotel photos from `/images/`.
  - Left 4:3 image stage with `600ms` opacity crossfade + `700ms` `1.04 -> 1` scale, caption chip + distance badge, and mobile touch swipe support.
  - Right interactive list with `3px` maroon left bar, `5s` CSS `scaleX` auto-advance progress bar, keyboard arrow navigation, and automatic pause on hover, focus, touch, off-screen (`IntersectionObserver`), and hidden tab (`visibilitychange`).
- **Built `<LawnCompare />` (`src/components/LawnCompare.tsx`):**
  - Left text with `text-wrap: balance` heading, 4 icon chips (Weddings, Family functions, Corporate meetings, Rajasthani catering), and inline Event Quote modal saving directly to `/api/leads`.
  - Right 4:3 (1:1.1 mobile) comparison card with `900ms` clip-path reveal, one-time 3s teaser glide (`50% -> 78% -> 22% -> 50%`), 2-pulse maroon ring on the handle, `rAF` pointer-capture drag with `touch-action: pan-y`, accessible `role="slider"` + arrow/Home/End keys, auto-fading corner chips (`< 18%` proximity), and a brightened evening bonfire photo with a `4s` breathing warm radial-gradient glow.
  - Dispatches `aravi:event-hint` after first drag to show a one-time 6s speech tooltip on the Aravi button.
- **Renamed Assistant to `Aravi` (`src/lib/assistant-config.ts`, `src/components/AraviWidget.tsx`, `src/app/api/assistant/route.ts`):**
  - Replaced all "Mitra" / "AI Concierge" references in UI, API, admin screens, and docs.
  - Renamed `/public/mitra-logo.png` to `/public/assistant-logo.png` and `/api/mitra` to `/api/assistant`.

## 2. Images Replaced & Photos Still Needed from the Owner
- **Replaced:** Removed `skydiving.webp` (which had baked-in `"SKYDIVING IN MOUNT ABU"` poster text) from the homepage `ThingsToDo` showcase.
- **TODO — Clean Photos Needed from Owner:**
  1. **Skydiving nearby:** Currently using `/images/19-1024x768.webp` (resort garden) as a clean placeholder. Ask the owner for a clean, text-free skydiving photo (with permission for commercial use).
  2. **Nakki Lake (2.6 km):** Currently using `/images/hero-lawn-1.webp` as a clean placeholder. Ask the owner for an owned or licensed photo of Nakki Lake.
  3. **Third-Party Photo Note:** Ensure any third-party stock or activity photos (e.g., skydiving or campfire) have written permission/licensing before final production launch.

## 3. Performance & Bundle Impact
- `/` First Load JS: **114 kB** (down from 221 kB before the performance cleanup), zero GSAP/Lenis/backdrop-filter overhead, and all timers pause when off-screen or when the browser tab is hidden.
