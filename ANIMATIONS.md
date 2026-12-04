# Animation & Scroll-Experience Guide — Hotel Toppers Corner

All reusable motion primitives live in `src/components/motion/`. Every animation honors `prefers-reduced-motion`, cleans up GSAP `ScrollTrigger` instances on unmount, and uses GPU-composited `transform` and `opacity` properties.

## 1. Signature Editorial Marquee (`src/components/motion/Marquee.tsx`)
- **Visual Style:** `#E8DFD3` warm beige band, `1.5px` `#2B2623` top & bottom borders, `JetBrains Mono` uppercase `12-13px` (`tracking-[0.08em]`), `#D9432B` `✦` separator, and `#F3EFE8` dotted-grid paper page background (`src/app/globals.css`).
- **Behavior:** Seamless infinite loop (`translate3d`), pauses on hover, `aria-hidden` on duplicated tracks, and **scroll-velocity reactive** (speeds up and subtly reverses on fast upward scroll via `useScroll` + `useVelocity` + `useSpring`).
- **Tweaking:** Pass `speed={48}` (px/sec), `direction="left" | "right"`, `separator="✦"`, or `variant="paper" | "forest"`.
- **Used in:** Bottom of Hero (`src/components/HomeClient.tsx`) and above Footer (`src/components/Footer.tsx`).

## 2. Smooth Scroll, Progress Bar & Scroll-to-Top (`src/components/motion/SmoothScroll.tsx`)
- **Behavior:** Lenis smooth wheel scrolling (`lerp: 0.08`) synced with `gsap.ticker` and `ScrollTrigger.update`. Includes top 3px forest-green scroll progress bar and floating scroll-to-top button after `560px`. Disabled on `/admin` routes.
- **Tweaking:** Adjust `lerp` in `new Lenis({ lerp: 0.08 })`.

## 3. Preloader & Page Transitions (`Preloader.tsx`, `PageTransition.tsx`)
- **Preloader:** SVG crest draw-in + `0→100%` counter + curtain wipe (`1.1s` fill + `0.65s` exit). Skipped automatically after first view in `sessionStorage` (`htc_preloaded`) and skipped on `/admin`.
- **PageTransition:** Framer Motion `AnimatePresence` soft fade + `10px` slide between routes (`0.3s`).

## 4. Custom Desktop Cursor (`src/components/motion/CustomCursor.tsx`)
- **Behavior:** Inner `#D9432B` dot + spring-lagged outer ring. Expands on links/images, displays `"VIEW"` on `[data-cursor="view"]` (room cards, gallery), and `"DRAG"` on `[data-cursor="drag"]` (testimonials, day/night slider). Automatically disabled on touch devices and `prefers-reduced-motion`.

## 5. Hero Parallax, SplitText & Dusk Fireflies (`HomeClient.tsx`, `SplitText.tsx`, `FirefliesCanvas.tsx`)
- **SplitText:** Masked word-by-word slide-up stagger (`0.055s` per word).
- **Parallax:** Background moves at `18%` scroll offset + subtle desktop mouse parallax (`mouseX`/`mouseY` springs).
- **Day / Dusk Bonfire Toggle:** Switches hero to evening campfire ambiance with a lightweight `<canvas>` particle layer (`26` firefly/ember particles, pauses when tab is hidden).

## 6. Section Animations
- **Rooms Pinned Horizontal Gallery (`src/components/motion/RoomsPinnedGallery.tsx`):** GSAP `ScrollTrigger` pins the section on desktop (`>= 1024px`) and scrubs all 6 room cards horizontally (`ctx.revert()` cleanup on unmount). Falls back to snap-swipe carousel on mobile. Cards tilt up to `6deg` in 3D on hover.
- **Experiences Sticky Split (`src/components/motion/ExperiencesStickySplit.tsx`):** Left list stays pinned while right image crossfades via `IntersectionObserver`.
- **Stats Count-Up (`HomeClient.tsx`):** Cubic-eased count-up triggered once on view (`6` suites, `1.2` acres, `2.6` km, `5.0`★).
- **Weddings Scroll-Fill & Day/Night Slider (`ScrollFillParagraph.tsx`, `LawnDayNightSlider.tsx`):** Words transition from `0.28` to `1.0` opacity with scroll; interactive drag divider compares day lawn vs bonfire night.
- **Reviews Carousel (`HomeClient.tsx`):** Auto-sliding (`5.2s`), pauses on hover, draggable horizontally, with progress dots.
- **FAQ Accordion (`HomeClient.tsx`):** Smooth height animation + `45deg` rotating `+` icon.
- **Gallery Lightbox (`src/app/gallery/page.tsx`):** Staggered masonry fade-up, Framer Motion `layoutId` shared-element zoom, keyboard (`ArrowLeft`/`ArrowRight`/`Escape`) and drag-swipe navigation.
- **Magnetic Buttons & WhatsApp Pulse (`MagneticButton.tsx`, `globals.css`):** Subtle spring magnetic pull on CTAs and `8s` pulse on the floating WhatsApp button.
