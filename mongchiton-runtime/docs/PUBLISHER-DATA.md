# Publisher data: an optional authoritative item layer

The game's publisher supplied authoritative data files. When the directory `resolved-data/publisher/`
is present they are loaded at startup and take **priority over the project's own local/authored data**.
When the directory is absent (a fresh clone) the server runs exactly as before — the layer is optional
and fully guarded. The loader is `server/src/catalog/publisher.cjs`.

## Files

All live in `resolved-data/publisher/` (not required for the server to run):

| File | Shape | What it is |
| --- | --- | --- |
| `goods.json` | `[ {id, name, desc, kind, icon, iconBig, stack, limitGrade, party, position, model, durability, attack, defence, crit, dodge, hp, mp, sp, attackSpeed, moveSpeed, buyPrice, salePrice, coolingTime, publicType, publicTime, drugType, drugValue, shopType} ]` | The full item catalog — 4492 S240 definitions. |
| `task-items.json` | `{ source, capturedAt, items:[ <goods shape> PLUS `optMax[7]`, `presetStars[]`, `presetOpts[{type,val}]`, `presetInnate` ] }` | 21 highest-fidelity defs (weapons/armour/skill-books/drugs). The richest layer. |
| `shop-items.json` | `{ "<sceneId>": [itemId, ...] }` | Which item ids each scene's shop sells (scenes 20001, 20002, 20030). |
| `quest-drops.json` | `[ {sceneId, cfgId, item, name} ]` | A monster (`cfgId`) on a scene drops a quest `item`. |
| `client-item-ids.json` | `[ itemId, ... ]` | 174 ids the client recognises — a whitelist of a *subset* (mostly 2xxxx quest/collection items), **not** the full catalog. |

The loader guards every file: a missing or malformed file is skipped with one `[publisher]` warning and
the rest of the layer still loads; if `goods.json` itself is absent or invalid the whole layer is
disabled. It exports `{ present, catalog, taskItemIds, shops, questDrops, clientItemIds }` and a
re-entrant `load(dir)` used by the tests to exercise the absent/malformed paths.

## Catalog precedence

The catalog is rebuilt in `server/src/gameplay/items/inventory.cjs` (`layerCatalog`). Merge order, highest wins:

0. **captured definitions** (`resolved-data/captured/item-defs.json`, the operator's read-only S240
   capture of the original server; see `docs/ITEM-STATS-CAPTURE.md`). Empty until a capture is imported.
1. **`task-items.json`** (richest — carries preset forge state)
2. **`goods.json`**
3. **the project's existing defs** (`original-mall.json`, `original-items.json`, the module catalogs,
   `item-assets.json` visuals)

A publisher definition overrides the project's fields for that id (`{...existing, ...publisher}`), and
the 4299 ids the project never had are added. **Zeros are not values:** `goods.json` has 0 in every stat
column and no `optMax` for all of its rows, and 0/`''` in some icons, models and descriptions. A 0, `''`
or missing value in `attack`, `defence`, `crit`, `dodge`, `hp`, `mp`, `sp`, `attackSpeed`, `moveSpeed`,
`icon`, `iconBig`, `model`, `desc` or `optMax` therefore never overwrites a real value the project
holds. (Before this rule the merge zeroed 51 definitions — bows 114101-114801, Động Tiêu
118101-118701, wedding jades 60100-60802 and the 12 Danh vọng pieces — and the icons of the 15
bows/flutes.) The publisher's other fields, such as `kind`/`position` (bows and flutes are kind 2,
position 19 there), still win. `item-assets.json` then fills the visual fields the
publisher does not carry (`quality`, `look`, `ground`) as the lowest layer. Currency pseudo-items
(`id ≤ 0`: Đồng/Vàng/Vàng khóa) are not real items and are left out.

Before: **230** definitions. After (layer present): **4526**.

### One deliberate exception: project-authored local items win

The project's own authored **local items** — the `localDefs` list: the `900xxx` ids plus the reused
ids **1209, 2011, 2012** — are the local economy/gameplay layer and are **not** overridden by the
publisher. This slightly extends the rule "local items the publisher does not define stay as fallback"
to the whole `localDefs` set, for a concrete reason: the publisher's `goods.json` gives the guild token
(`1209`, *Bang Chủ Lệnh*) `buyPrice: 0`, and it is in no publisher shop, so honouring it verbatim would
make a guild impossible to found on this server (the token's only source is the local general-store
sale at `buyPrice 100000`). Protecting `localDefs` keeps guild founding, starter gear, the local drugs
and the local shop economy intact. Everything else (captured originals and the 4299 new ids) takes the
publisher's values. `inventory.cjs` exports `coreDefinitions` (the catalog **before** this layer) so the
tests that guard the project's own capture pipeline keep verifying it regardless of the layer.

### Preset forge state on an instance

`task-items.json` carries `presetStars`, `presetOpts` and `presetInnate`. When a fresh item instance is
created (bought, granted or traded in) the catalog's presets are copied onto it, reusing the existing
instance `stars` / `opts` / `innate` fields, so a shop-bought weapon arrives already starred/opted/innate
and `writeInstanceTail` sends it unchanged. Stackable items never carry presets.

## The wire: lazy definitions

The WebSocket frame length is `u16`-capped (65 535 bytes, `app.cjs send`), so the full 4526-definition
catalog cannot ride a single S240 packet. The mirrored client (chunk-LTSCT4IL) merges S240 definitions
into its table **by id** (it never clears the table) and lazily asks for the ids it does not yet hold
with **C1663 (DefAsk)** — `u8 n` then `n × i32 id`. So:

- The single **login S240** carries only the project's core catalog (`loginDefs`, ~230 defs with any
  publisher overrides applied), which keeps the login packet order `protocol.test.cjs` pins.
- **C1663** is answered with the definitions of exactly the ids the client asked for (from the full
  catalog), plus their quality colours. Only some windows ask. The bag draws an empty cell and the shop
  drops the row for an id with no definition, and neither sends C1663.
- So `inventory.cjs` `defineItems()` sends the definitions a socket has not had yet **before** every bag
  or body list (S241) and shop list (S246). `itemDefinitions` remains the single full catalog the rest of the server
  reads.

## Shops

When the layer is present each scene's shop sells **exactly** the ids in `shop-items.json` for that
scene, wired into `inventory.cjs` through the `publisherShops` dependency (set by `gameplay.cjs`). The
publisher's `shopType` (4 drug / 99 equipment) does not map 1:1 to the five merchant NPC kinds, so items
are split among a scene's merchant NPCs by **position/kind** instead:

| Merchant | Sells |
| --- | --- |
| Thợ Rèn | weapons (position 1–2) |
| Gấm Vóc | armour (position 3–6) |
| Trang Sức | jewellery/other equipment (position 7–20) |
| Thuốc / Tạp Hóa | consumables (kind ≠ 2) |
| Luyện Ngựa / Thú Cưỡi | mount gear (position 21–31) |

A scene missing a category's dedicated merchant (e.g. 20002 has weapons but no Thợ Rèn) assigns those
items to a present merchant (orphan-category fallback), so the **union across a scene's merchants equals
the full publisher list**.

An item that belongs to one NPC is listed by NPC id in `NPC_SHOPS` (`server/src/gameplay/items/merchants.cjs`)
and no other merchant in the scene sells it. Giả Ý Bính (1090), the innkeeper of Tương Dương, is the only
entry: the scene data gives him NPC type 2, not 3, but quest 5400 has the player buy the Đùi Gà Thơm Phức
(20005) from him.

**LOCAL extension: level 80/100/120 base gear.** The publisher lists sell the base gear (positions 1-12)
of levels 1-60 only, so the 84 pieces of levels 80, 100 and 120 could not be obtained at all.
`server/data/items/local-shop-items.json` (LOCAL, not original data) appends them to Tương Dương (20002), the
scene that already sells the level-60 tier, at each definition's own publisher `buyPrice` (15000 / 30000
/ 60000). `server/src/catalog/shops.cjs` merges these rows after the publisher's own and only when the
publisher layer is present; `resolved-data/publisher/shop-items.json` itself is unchanged. Buying charges the definition's own `buyPrice`; currency logic is unchanged.
Buy/sell price validation and the legacy pet shop (scenes without a publisher list) are untouched.

## Quest drops

`quest-drops.json` is fed into the **existing** drop pipeline (`drops.cjs`, `questDrops` dependency set
by `gameplay.cjs`): when a monster with a listed `cfgId` is killed on the listed `sceneId`, its quest
item is added to the rolled loot and spawns as an ordinary ground drop, picked up through the same C270
path — no parallel path is added. A `cfgId` with no spawn simply never fires; 33 of the 190 entries
match a monster with verified spawn data today. Items absent from the catalog are skipped.

## `client-item-ids.json`

Loaded as `clientItemIds` and used to confirm the publisher's quest/collection items are ids the client
recognises (every `quest-drops.json` item is in the whitelist). It is a whitelist of a *subset*, so it
is **not** used to drop catalog items — `goods.json` is the full catalog. Four ids in the whitelist
(`40243, 40564, 40601, 43962`) are not in `goods.json`; they are client-known but have no definition, so
no catalog entry is created for them.

## Icons

`server/scripts/assets/fetch-assets.cjs --catalog-icons` downloads every catalog item's small
`res/data/ico_jpg/icon_<icon>.jpg` and big `res/data/ico_big/ico<iconBig>.png`, politely (≤ 6
concurrent, resumable via `.part`), recording real 404s in `resolved-data/cdn-absent.json`. The
publisher layer added ~4427 missing icons; the run downloaded **4415 files (26.1 MB)** and recorded
**12 new CDN 404s**, 0 failures. The item's S240 `model` field is a definition field the mirrored client
does not render (it draws avatars only through a kind-5 `look`), so publisher model ids are **not**
fetched as avatars.

## Quest table

The publisher's full **507-quest table** was later supplied and is now the **base quest catalog**
(`server/data/quests/tasks.json`), overriding the original: `4010` (Tỉnh Mộng) stays first and is marked
`source:'publisher'`, and the earlier authored story chain + dailies are kept beneath it, still
`source:'local'`. `scripts/volamcm/volamcm-import-tasks.cjs` (`convert`/`unresolved`) is the resolver used to
classify them; `{link#…npc:-1}` is a coordinate-only map link, not an NPC reference.

Of the 507, **438 resolve to a field spawn** and run end to end as ordinary open-world quests. The other
**69 target elite/instance monsters** that neither the S13 training catalog nor volamcm place in the
open field. They are **still completable**: `quest-spawns.cjs` already spawns a quest's kill target
beside the player (private to them) when it is otherwise absent, and its `DEFAULT_VERIFY` now falls back
to the operator-supplied play.volamcm.com reference models
(`resolved-data/volamcm/monster-models.json`) for the monster's name/model/HP, with the **level taken
from the quest itself**. Only the spawn position is local — no monster stats are invented. So **all 507
are finishable**. `resolved-data/publisher/tasks-report.json` records the field-spawn split. (Identify
authored local quests by `source:'local'`, not id range — the publisher table also uses 5000+/6000+ ids.)

The **achievement catalog** (`resolved-data/publisher/achievements.json`, 157 rows — the client resource
`vlcm.achieve.catalog.v1`) and the richer **original-tasks capture** (`resolved-data/original-tasks.json`)
were supplied in the same batch. `quest-drops.json` and `client-data/mobs.json` the publisher sent are
byte-identical to what the repo already carried, so they are unchanged.
