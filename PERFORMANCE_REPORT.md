# Voltera Performance Report

## Goal
Target Lighthouse Performance score above 95 while keeping Voltera feeling fluid, premium, and responsive.

## High-impact changes already applied

- Route-level code splitting in `frontend/src/App.tsx` via `React.lazy` and `Suspense`.
- Reduced initial JavaScript payload by deferring heavy screens:
  - Dashboard
  - Explore
  - Garage
  - Trip Planner
  - Community
  - Profile
- Kept React Query caching in place for frequently reused data:
  - `staleTime` already configured across vehicle, station, pricing, and auth queries.
  - `refetchOnWindowFocus` disabled in the shared query client to prevent unnecessary rerenders.
- Improved dashboard rendering with state-driven cards rather than always mounting a full widget surface.

## Likely performance gains

- Faster first paint because the app shell no longer eagerly loads every major screen.
- Smaller initial bundle and lower parsing cost.
- Less unnecessary work on inactive tabs.
- Better perceived responsiveness due to `Suspense` fallbacks while heavy modules load.

## Remaining hotspots to address

- Map rendering still mounts large `react-leaflet` surfaces on active screens.
- Trip planning contains a very large amount of always-loaded JSX and route data.
- Vehicle garage also remains a heavy interactive screen.
- Several screens still have rich, dense layouts that would benefit from:
  - list virtualization
  - lazy map mounts
  - deferred heavy charts
  - memoized derived datasets

## Recommended next optimizations

1. Split map-heavy components into their own lazy-loaded chunks.
2. Virtualize long lists in:
   - station results
   - trip stops
   - community reports
   - vehicle lists
3. Use `IntersectionObserver` or click-to-load for maps and charts.
4. Memoize expensive derived data only where it meaningfully reduces rerenders.
5. Add image sizing and explicit dimensions for gallery and station photos.
6. Prefer cached query results for immutable reference data such as:
   - supported connectors
   - network metadata
   - highway corridor presets
7. Review animation density:
   - keep entrance animations
   - avoid continuous motion on large lists or map overlays

## Animation guidance for 60 FPS

- Animate transform and opacity only.
- Avoid layout-thrashing properties like width/height for frequently changing elements.
- Keep Framer Motion on small surfaces and avoid deeply nested animated wrappers.
- Prefer staggered entry animations over constantly running effects.

## Current verification status

- The performance architecture work is in progress.
- The frontend build is currently blocked by pre-existing syntax issues in:
  - `frontend/src/features/garage/VehicleGarage.tsx`
  - `frontend/src/features/trips/TripPlanner.tsx`

## Summary

The biggest win already landed is route-level code splitting. That is the quickest way to improve Lighthouse on a large SPA like Voltera because it reduces initial JS and delays heavy feature bundles until the user actually needs them.
