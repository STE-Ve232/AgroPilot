# AgroPilot Upgrade TODO (enterprise-grade, safe-first)

## Phase 0 — Stabilize & mapping audit (NO breaking changes)
- [ ] Inspect all existing Express routes under `agropilot/backend/src/routes/*`.
- [ ] Compare each route’s Prisma calls/fields vs `agropilot/backend/prisma/schema.prisma`.
- [ ] Produce a mismatch report (field name mismatches, wrong model usage, wrong timestamps).
- [ ] Propose minimal, non-breaking fixes per file (prefer mapping corrections over schema changes).

## Phase 1 — Modular backend architecture groundwork
- [ ] Create module/service scaffolding in `agropilot/backend/src/modules/*`.
- [ ] Move route logic incrementally to services (routes become thin controllers).
- [ ] Add a simple domain event dispatcher (internal).

## Phase 2 — Socket.IO realtime events
- [ ] Define realtime event types (task updated, notification created, low-stock, service due).
- [ ] Emit events from service layer to Socket.IO room `farmId`.
- [ ] Add server-side join protocol validation.

## Phase 3 — Frontend data integration + offline-first
- [ ] Implement `lib/api/*` typed client to call existing endpoints.
- [ ] Implement offline queue + IndexedDB entity cache.
- [ ] Update Dashboard to use real API + listen for realtime updates.

## Phase 4 — GIS & precision agriculture UI
- [ ] Add Leaflet map UI that renders `GISLayer.layerData` GeoJSON.
- [ ] Add multi-layer selector.

## Phase 5 — Security & performance hardening
- [ ] Enforce farm-scoped authorization in middleware.
- [ ] Add request validation layer (Zod or equivalent).
- [ ] Add caching for heavy analytics endpoints.


