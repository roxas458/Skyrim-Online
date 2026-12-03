# Modular architecture (0.7.5 candidate)

The public entry points `src/game.js`, `public/app.js`, `public/catalog.js` and `public/style.css` remain stable. No database or save format changes.

- `src/game/core.js`: errors and journal.
- `src/game/hero.js`: character creation.
- `src/game/travel.js`: movement and arrival.
- `src/game/personal.js`: personal actions, inventory, resources and spells.
- `src/game/exploration.js`: location actions.
- `src/game/services.js`: housing, rest, training.
- `src/game/quests.js`: quests, contracts, gathering.
- `src/game/court.js`: thane reputation.
- `src/game/commerce.js`: trade and crafting.
- `src/game/factions.js`: faction membership.
- `public/data/items/`: item catalog by category.
- `public/ui/`: inventory, shop, and character renderers; no DOM state in renderer modules.
- `public/styles/`: styles in original cascade order.

## Release procedure

1. Branch from main. Do not mix feature changes with structural moves.
2. Run `npm ci`, `npm run check`, `npm test`, `npm run build`.
3. Start locally with a copy of the database; check registration/login, map and movement, inventory, trade, settings, and two browser sessions.
4. Review the diff, merge only when checks pass, then bump version for the release.
5. Keep the existing save file and public API contracts. Back up the database before any future schema migration.

Remaining stages: extract map and networking controllers from app.js, split dialog rendering, then split shared world rules. Do not change all systems at once.

## Stage 2

Networking is isolated in public/net/client.js; map zoom, pan and pointer input in public/ui/map-controller.js; dialog rendering in public/ui/dialogs.js. The first CI run caught missing handler returns and invalid null prices in 12 previously added armor items. These are corrected, and title keyboard navigation uses the multi-element DOM selector. No changes to database format. The main branch remains untouched until validation.

## Stage 3

Map markers and atlas views, live player rendering and profile/journal presentation are separate modules. Title-screen list selection uses querySelectorAll. The previous CI run passed; re-run checks after this change. Client entry point remains responsible for application state, event dispatch and startup.

## Living NPC (0.8.0)

Shared NPC rules in public/npcs.js; village residents in public/data/npcs/villages.js; authoritative actions in src/game/npcs.js; NPC dialogs and journal in public/ui/npc-view.js; styles in public/styles/npc.css. No database migration. Tests cover data, schedules, presence, memory, reward validation and rendering.

## NPC Movement (0.8.1)

public/npc-movement.js computes deterministic local anchors and continuous paths from shared server time. src/game/npcs.js validates availability using this same function. public/ui/npc-map.js owns its marker nodes and refreshes at 10 Hz; no per-NPC requests or database writes. The layer is separate from pins/player-layer; cluster and detail selection reuse existing dispatch and dialog boundaries. Tests cover continuity, speed, world-time synchronization, bounds, marker groups and interaction checks.

## Advanced Dialogue (0.8.2)

public/data/npcs/dialogue.js holds content, public/dialogue.js defines pure graph transitions and gates, src/game/npcs.js validates and persists decisions; public/ui/dialogue-view.js renders options and journal clues. Old saves default to root. No schema migration.

## Living Settlements (0.8.3)

public/data/settlement-economy.js defines profiles; public/economy.js is shared pricing, daily stock and service rules; src/game/market-store.js persists market changes using an optimistic version check and atomic batch. Local SQLite implements the D1-compatible batch interface. New migration adds only market_stock. Existing hero state remains compatible. UI uses local settlement stock from world snapshots, not client-supplied prices.

## Travelling NPC (0.8.4)

public/data/npcs/travellers.js contains original resident profiles and map waypoint routes. public/npc-travel.js computes continuous segment interpolation, visit periods and a deterministic four-day round trip. npc-movement.js combines stationary and travelling residents; npcsAt remains the permanent home roster, npcsPresent is the current settlement roster. NPC actions use current presence, not the home id. Economy dashboards count guests and absences. Journal and map use shared server clock and stable NPC ids. No database migration or per-NPC writes.

## Trade Caravans (0.8.5)

public/data/caravans.js defines routes and manifests. public/caravans.js computes path interpolation and an immutable arrival time per cycle; deliveryStock only includes arrivals on the current game day. economy.js adds these deliveries to the baseline before the persisted player-trade delta; market-store includes a delivery revision so open market views refresh. No separate delivery write, no duplicated arrivals, no new migration. public/ui/caravan-map.js owns its marker layer; caravan-view.js renders route details, directory and settlement supply summaries. The simulation treats production reserves and retail stocks as separate; carryover and finite wholesale inventory are future work.

## Living Economy & Survival (0.8.6)

public/warehouse.js advances persistent city stocks deterministically, using public/data/production.js for stock-limited recipes. Today's deterministic deliveries remain separate from the stored closing balance and enter the balance at rollover. market-store uses a warehouse revision CAS and atomic user/warehouse updates; no new API-supplied prices. The old market_stock table is retained for migration. public/survival.js projects optional game needs, src/game/survival.js handles authoritative mode and camp actions; personal and service domains integrate food/rest. The API checkpoints active survival state once per minute and on arrival, with bounded offline accrual. Separate economy and survival UI modules. New movement rates require longer NPC and caravan cycles; old player journeys remain intact.

## Character Creation (0.8.7)

public/appearance.js contains validated cosmetic option indices; public/art/avatar.js draws original layered SVGs; public/ui/creator.js owns creation state and renders full-screen tabs; styles/creator.css and art/creator-courtyard.svg implement the visual scene. The existing registration endpoint accepts optional appearance, normalizes it on hero creation, and preserves account and skill rules. No schema migration.

## Character Studio (0.8.8)

appearance-presets.js builds deterministic style presets; creator.js shares one UI between registration and authenticated cosmetic editing, maintains undo history and previews. personal.js handles change-appearance with race locked to the saved hero; no identity or gameplay changes. No DB migration.

## Character Visual Overhaul (0.8.9)

portrait-materials.js encapsulates SVG paint definitions, textures, and clipped decorative geometry. avatar.js keeps the existing cosmetic silhouette logic and unique per-instance SVG IDs. creator.js owns preview-only lighting/motion state; creator.css handles optional CSS animation and reduced-motion preferences. No change to appearance serialization or server game state.

## Dynamic Population (0.9.0)

public/data/npcs/population.js adds stable generated roster and profession data. npcs.js indexes by id and home; npc-travel.js shares the same route interpolation for seasonal migration with longer visits and work schedules. Warehouse uses actual presence at daily rollover. npc-appearance.js generates stable cosmetic portraits from resident IDs; population-view.js handles pagination and profession summaries. Map UI culls local offscreen markers. Existing persisted NPC memory stays keyed by immutable IDs, no new migration.

## Living Families (0.9.1)

households.js indexes immutable adult family membership and reciprocal friends. npc-movement.js shares home anchors and derives free-time gathering destinations with existing continuous interpolation; travelling residents retain the travel model. Dialogue graph adds family/friend nodes, preserving all prior states. household-view.js displays read-only family dossiers and actual member presence; npc-map renders home markers at detailed zoom. Warehouse daily demand includes bounded extra household consumption; existing flow records without the new statistic render zero. No extra DB writes or migrations.

## World Simulation (0.9.2)

world-calendar.js is pure arithmetic over the existing shared game clock. regional-weather.js derives local weather and seasonal economy modifiers; warehouse.js applies them to bounded supply/demand and survival.js reads regional climate. src/game/world-simulation.js advances all city warehouses via the existing revision CAS, coalescing daily processing per DB binding, with lazy catch-up and a Node interval. Worker exports an optional scheduled handler (Cron Trigger must be configured externally). GET /api/simulation returns compact per-city persisted flow summaries; ordinary snapshots carry calendar and local climate, not all warehouse inventories. Client world-simulation-view.js renders the overview and local regional weather. No schema migration.

## Dynamic Events (0.9.3)

world-events.js derives stable local event IDs and bounded modifiers from the shared clock, with an explicit activation epoch. npc-movement.js adds free-time celebration gathering anchors. warehouse.js applies daily demand and supply modifiers and economy.js applies bounded price pressure; caravan cycle plans include deterministic pauses and actual arrival time drives deliveryStock. src/game/events.js validates event ID, local presence, expiry, item availability, active task limits and one-time rewards; hero CAS persists task state without new schema. Dialogue news resolves the actual NPC location at the server timestamp. event-view.js renders news, task cards, route notices and the journal. Ordinary snapshots remain compact; no per-event database writes. Event task state is pruned only after expiry. No migration.

## Quest Journal & Statistics (0.9.4+1)

quest-journal.js builds read-only quest/objective projections from authoritative hero state and current world time; ui/journal-view.js renders the three-tab journal. Selection is client-side, reset on hero change. New counters are JSON fields; game/statistics.js records actual completed movement legs, trade and resource units, and bounded online observations via existing CAS state writes. Event completion totals survive pruning, and up to 80 expired/completed tasks are archived. No schema migration.

## Cross Menu (0.9.4+2)

cross-menu-view.js renders a directional overlay, level progress and calendar; app.js owns input routing, background inert state and screen navigation. magic-view.js presents the shared spells.js catalog; game/spells.js validates known spells, hand assignments and resource expenditure. Legacy heal/light action IDs are still supported. character-view.js exposes a selected skill and preserves existing attribute actions. No DB migration.

## Advanced NPC Conversations (0.9.5)

rumours.js projects source events through completed NPC and caravan journeys; ambient-dialogue.js selects bounded contextual scripts from the shared clock, personality and proximity. encounter-hud.js owns local speaker/topic cooldowns, range checks, greeting entry detection, optional local voice selection and a bounded session transcript. dialogue.js adds validated recognition and regional-news branches without changing reward rules. No schema migration.

## Settlement Development (0.9.6)

public/development.js defines bounded treasury/prosperity, project progress and merchant liquidity. Existing market_warehouse JSON records carry development state; villages use empty item counts. Shared daily simulation initializes all 18 locations. Market-store CAS batches atomically update a hero and the same settlement revision for trades and contributions. GET /api/development returns read-only summaries; game/development.js validates local presence, item and gold costs, skill and uniqueness of investment. Personal furnishing records extend existing properties without schema changes. The UI presents RPG-style assistance rather than city management.

## Roads & Navigation (0.9.7)

route-geometry.js is a pure arc-length interpolator; roads.js lazily constructs the undirected graph and caches shortest paths. New travel journeys persist path geometry and transport mode, old journeys retain linear interpolation. Travel and statistics use the same path length, including sprint splitting. NPC travel uses routeVia; caravan plans select geometry by cycle start to preserve historic deliveries. The road layer and signposts use the same graph as the server. Carriage quotes are deterministic, server validates location and payment and stores the path in the existing hero JSON. No database migration.

## Interior System (0.9.8)

interiors.js defines 41 named rooms, authored floor layouts, exterior anchors, grid routing and object-range validation. game/interiors.js persists room identity and timed local paths, blocks outdoor travel while indoors, and gates room-specific services. NPC motion projects the working/guest schedule into separate room coordinates; proximity checks room identity before distance. Public player projections include interior state, outdoor markers exclude inside players and public room rendering filters by building. Interior UI reuses the map viewport, updates actors without rebuilding the floor, and connects existing service dialogs. Legacy heroes have no interior field until entry; no schema migration.
