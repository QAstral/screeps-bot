# Screeps bot: incremental development plan

## Principles

- **Full chain from day one**: Every file from [structure.md](structure.md) exists and is **invoked** each tick (stubs do nothing). You see the full pipeline in code; you fill bodies slowly.
- **Bare minimum code**: No heavy try/catch; add logic only when a milestone needs it.
- **You implement**: Plan defines wiring and "when to fill"; you write the code.
- **Versioning**: **Major** = when you decide a phase is complete; **Minor** = feature increments.
- **Documentation**: Each file gets a top-of-file comment: `Called by: X. Filled in: Y.`

---

## 1. Call chain (exact wiring)

**Order each tick:**

1. **main.ts** – `Game.loop` calls `kernel.tick()` (or `kernel.run()`).
2. **kernel** – Runs empire first, then each room's colony (usual Screeps pattern: global decisions, then per-room).
   - `kernel.tick()` → `empire.run()` → then for each `room` in your owned/claimed rooms → `colony.run(room)`.
3. **empire.run()** – Stub at start. When filled: runs `intel.tick()` (or similar), `directives.tick()`, then returns so kernel can run colonies.
4. **colony.run(room)** – Room-level orchestrator. Order:
   - Ensure **roomMemory** for `room` is inited/updated (read/write typed room memory).
   - Run manager modules in this order (suggested; you can change later):
     - **spawnManager.run(room)**
     - **economyManager.run(room)**
     - **logisticsManager.run(room)**
     - **defenseManager.run(room)**
     - **combatManager.run(room)**
   - Then **runCreeps(room)**: for each creep in `room.find(FIND_MY_CREEPS)`, read `creep.memory.role` and call the matching role (e.g. `miner.run(creep)`, `hauler.run(creep)`). Colony owns role dispatch; manager sets memory/state, role reads and acts.

**Not in the main chain (used by others):**

- **Combat folder** (`squad`, `squadPlanner`, `squadMicro`, `targetSelector`, `movement`): used **inside** `combatManager.run(room)` when combat is implemented.
- **Service** (`pathing`, `cache`, `utils`, `constants`): used by role/manager as needed; no central "run" – just import and call.

**Suggested tick order:** Empire first (expansion, directives, intel), then colonies. Manager order: Spawn → Economy → Logistics → Defense → Combat; then colony runs all creeps (roles).

---

## 2. Call-flow diagram

```mermaid
flowchart TB
  main[main.ts]
  kernel[kernel.ts]
  empire[empire.ts]
  intel[intel.ts]
  directives[directives.ts]
  colony[colony.ts]
  roomMem[roomMemory.ts]
  spawnMgr[spawnManager.ts]
  economyMgr[economyManager.ts]
  logisticsMgr[logisticsManager.ts]
  defenseMgr[defenseManager.ts]
  combatMgr[combatManager.ts]
  roles[roles runCreeps]
  miner[miner]
  hauler[hauler]
  upgrader[upgrader]
  builder[builder]
  scout[scout]
  soldier[soldier]

  main --> kernel
  kernel --> empire
  empire --> intel
  empire --> directives
  kernel --> colony
  colony --> roomMem
  colony --> spawnMgr
  colony --> economyMgr
  colony --> logisticsMgr
  colony --> defenseMgr
  colony --> combatMgr
  colony --> roles
  roles --> miner
  roles --> hauler
  roles --> upgrader
  roles --> builder
  roles --> scout
  roles --> soldier
```

Combat sub-modules (squad, squadPlanner, squadMicro, targetSelector, movement) are used inside `combatManager`; pathing/cache/utils/constants are used by role and manager as needed.

---

## 3. File table: Called by | First filled

Use this to wire stubs and to know when to add real logic. Add the "Called by / Filled in" as a short comment at the top of each file.

| File | Called by | First filled |
|------|-----------|--------------|
| main.ts | Game loop | 0.0 |
| kernel/kernel.ts | main | 0.0 |
| kernel/profiler.ts | kernel (optional) | Optional / later |
| empire/empire.ts | kernel | 0.0 stub, real when empire layer |
| empire/intel.ts | empire | 0.0 stub, real when scout/intel |
| empire/directives.ts | empire | 0.0 stub, real when empire layer |
| colony/colony.ts | kernel (per room) | 0.1.0 |
| colony/roomMemory.ts | colony | 0.1.0 minimal |
| manager/spawnManager.ts | colony | 0.1.0 |
| manager/economyManager.ts | colony | 0.2.x |
| manager/logisticsManager.ts | colony | 0.3.x |
| manager/defenseManager.ts | colony | 0.x defense milestone |
| manager/combatManager.ts | colony | Combat milestone |
| combat/squad.ts | combatManager | Combat |
| combat/squadPlanner.ts | combatManager | Combat |
| combat/squadMicro.ts | combatManager | Combat |
| combat/targetSelector.ts | combatManager | Combat |
| combat/movement.ts | combatManager | Combat |
| role/miner.ts | colony (runCreeps) | 0.1.0 as noob |
| role/hauler.ts | colony | 0.2.x |
| role/upgrader.ts | colony | 0.2.x |
| role/builder.ts | colony | 0.3.x |
| role/scout.ts | colony | Scout milestone |
| role/soldier.ts | colony | Combat |
| service/pathing.ts | role/manager (import) | When path cache needed |
| service/cache.ts | various (import) | When needed |
| service/utils.ts | various (import) | 0.1.0 if needed |
| service/constants.ts | various (import) | 0.1.0 |
| type/memory.d.ts | global types | 0.1.0 minimal |
| type/screeps.d.ts | global types | When needed |

---

## 4. Header comments per file

When you scaffold (or when you open a file to fill), add at the top:

- **main.ts**: `// Called by: Game.loop. Filled in: 0.0`
- **kernel/kernel.ts**: `// Called by: main. Filled in: 0.0`
- **kernel/profiler.ts**: `// Called by: kernel (optional). Filled in: optional`
- **empire/empire.ts**: `// Called by: kernel. Filled in: 0.0 stub, real at empire milestone`
- **empire/intel.ts**: `// Called by: empire. Filled in: 0.0 stub, real at scout/intel`
- **empire/directives.ts**: `// Called by: empire. Filled in: 0.0 stub, real at empire milestone`
- **colony/colony.ts**: `// Called by: kernel (per room). Filled in: 0.1.0`
- **colony/roomMemory.ts**: `// Called by: colony. Filled in: 0.1.0 minimal`
- **manager/spawnManager.ts**: `// Called by: colony. Filled in: 0.1.0`
- **manager/economyManager.ts**: `// Called by: colony. Filled in: 0.2.x`
- **manager/logisticsManager.ts**: `// Called by: colony. Filled in: 0.3.x`
- **manager/defenseManager.ts**: `// Called by: colony. Filled in: defense milestone`
- **manager/combatManager.ts**: `// Called by: colony. Filled in: combat milestone`
- **combat/squad.ts**: `// Used by: combatManager. Filled in: combat`
- **combat/squadPlanner.ts**: `// Used by: combatManager. Filled in: combat`
- **combat/squadMicro.ts**: `// Used by: combatManager. Filled in: combat`
- **combat/targetSelector.ts**: `// Used by: combatManager. Filled in: combat`
- **combat/movement.ts**: `// Used by: combatManager. Filled in: combat`
- **role/miner.ts**: `// Called by: colony (runCreeps). Filled in: 0.1.0 as noob`
- **role/hauler.ts**: `// Called by: colony. Filled in: 0.2.x`
- **role/upgrader.ts**: `// Called by: colony. Filled in: 0.2.x`
- **role/builder.ts**: `// Called by: colony. Filled in: 0.3.x`
- **role/scout.ts**: `// Called by: colony. Filled in: scout milestone`
- **role/soldier.ts**: `// Called by: colony. Filled in: combat`
- **service/pathing.ts**: `// Used by: role/manager. Filled in: when path cache needed`
- **service/cache.ts**: `// Used by: various. Filled in: when needed`
- **service/utils.ts**: `// Used by: various. Filled in: 0.1.0 if needed`
- **service/constants.ts**: `// Used by: various. Filled in: 0.1.0`
- **type/memory.d.ts**: (no "called by"; types only)
- **type/screeps.d.ts**: (no "called by"; types only)

---

## 5. Phase 0: Scaffold and alpha

### 0.0 – Scaffold and wire

- Create **all** directories and files from structure.md. Each file exports a minimal stub (e.g. `export function run(room?: Room): void {}` or `export function tick(): void {}` so it can be called).
- Implement the **full call chain** in code:
  - main → kernel.tick()
  - kernel.tick() → empire.run() → then for each room → colony.run(room)
  - empire.run() → intel.tick(), directives.tick() (stubs; no-op)
  - colony.run(room) → roomMemory init → spawnManager.run(room) → economyManager.run(room) → logisticsManager.run(room) → defenseManager.run(room) → combatManager.run(room) → runCreeps(room)
  - runCreeps(room): for each creep, switch on memory.role and call miner.run(creep), hauler.run(creep), etc. (stubs no-op)
- Add the **header comment** to each file as in section 4.
- **Result**: Game runs; every module is invoked; nothing does work yet. No compile errors.

### 0.1.0 – Alpha (bare minimum)

- **Goal**: One room, one creep type ("noob"): find source → harvest → carry to spawn → repeat.
- **Fill only these** (rest stay stubs):
  - **kernel**: loop over your rooms, call empire.run(), then colony.run(room) for each.
  - **empire**: stub (can call intel/directives stubs).
  - **colony**: run roomMemory (minimal), then all five manager modules, then runCreeps. runCreeps only runs miner (as noob) if role is noob/miner.
  - **roomMemory**: minimal init so room has a structure (e.g. sources list); no heavy logic.
  - **spawnManager**: if no/noob creeps and enough energy, spawn one noob (body e.g. [WORK, CARRY, MOVE]); put role in creep memory.
  - **miner** (role): if no assignment, find source and store in memory; move to source, harvest; when full, move to spawn and transfer. Single combined harvest+haul for alpha.
  - **constants**: role names, noob body template.
  - **memory.d.ts**: minimal CreepMemory (role, maybe sourceId/targetId).
- **Result**: Spawn creates one noob; noob harvests and fills spawn; loop stable.

---

## 6. Beyond alpha: when to introduce each file (minor milestones)

Fill in this order (you can reorder slightly); each is a minor version step.

- **0.2.x – Upgrader + hauler**: Fill upgrader.ts, hauler.ts; spawnManager queues them; economyManager or spawnManager decides counts (minimal). Miner stays at source; hauler moves energy.
- **0.2.x / 0.3.x – Economy manager**: economyManager.run(room) plans harvest/upgrade/build; spawnManager reads from it.
- **0.3.x – Builder**: builder.ts; economy or colony decides when to build; spawnManager adds builder to queue.
- **0.3.x – Logistics manager**: logisticsManager.run(room) sets who carries what where; roles read from memory/state.
- **Pathing**: pathing.ts when you want cost matrix / path reuse; role and manager import it.
- **Defense**: defenseManager.run(room) with towers; room memory "under attack" if you want.
- **Scout / intel**: scout.ts, intel.ts; empire or colony uses intel.
- **Multi-room**: kernel already loops rooms; ensure colony and roomMemory work for multiple rooms.
- **Empire layer**: empire.run() real logic (expansion, market, directives); directives.ts, empire.ts filled.
- **Combat**: combatManager + squad, squadPlanner, squadMicro, targetSelector, movement; soldier role.

---

## 7. Major versions

- **1.0.0**: When you consider single-room economy "done" (harvest, upgrade, build, basic defense).
- **2.0.0**: When you consider multi-room / empire "done".
- **3.0.0**: When you consider combat "done".

You decide the exact moment to bump.

---

## Summary

1. **Scaffold (0.0)**: Full file tree + full invocation chain in code; every file has a stub and a header comment.
2. **Alpha (0.1.0)**: Fill kernel, colony, roomMemory (minimal), spawnManager, miner (as noob), constants, memory.d.ts; rest remain stubs.
3. **Later**: Use the "First filled" column and section 6 to add logic one file (or one role/manager) at a time.
4. **Majors**: When you feel a phase is complete.
