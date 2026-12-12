# Rèn trang bị protocol (equipment upgrades: cường hóa, khảm ngọc, tẩy luyện, thiên sinh, thăng cấp)

Read out of the original client, build `7c1bebf98598`. These systems all ride **one** packet family —
the equip family that `chunk-XO7GRDPU.js` defines — the same one the Đồ Đằng engrave (op 14) already
uses (`docs/PROTOCOL-DO-DANG.md`, `server/src/gameplay/equipment/tuteng.cjs`). `server/src/gameplay/equipment/equip-upgrade.cjs`
implements the rest of that family; `tuteng.cjs` keeps op 14. All integers are big-endian
(`network/codec.cjs`).

## Where each piece lives (all in build `7c1bebf98598`)

| piece | chunk | notes |
|---|---|---|
| packet ids `e`, op numbers `r`, material ids `x` | `chunk-XO7GRDPU.js` | integer const objects (decode confirms them byte-for-byte against `docs/PROTOCOL-DO-DANG.md`) |
| wire bodies (the store send/read methods) | `main.js` | the equip store class |
| item instance reader `I` (stars/opts/gems/…) | `chunk-LTSCT4IL.js` | see below |
| Cường hóa / Tẩy luyện / Thiên sinh / Thăng cấp panel | `m-cuong-hoa-IWGSUUYO.js` | tabs `EquipStrengthenCanvas`, `EquipAttributeResetPanel`, `EquipInnateAttributeStrengCanvas`, `升阶` |
| Khảm ngọc panel | `m-da-quy-NUSCC4GW.js` | `store.gemRemove(slot, itemId, socket)`; inlay delegates `inlay(gem)` to the equip store |
| Repair / Synth / Thần Binh panels | `m-sua-do`, `m-hop-vat-pham`, `m-than-binh` / `chunk-WPLZL73I` | out of scope here (see §Skipped) |

`decode-chunk.cjs <chunk> [count]` recovers each panel's string table (`docs/CLIENT-CHUNKS.md`). The
panels confirm the mirrored client really sends this family; the newer build's separate **m-forge**
(C `0xc26/0xc27`, S `0xc2b–0xc2d`) is a *different* system and is explicitly not ported
(`docs/BUILD-29ee050459b0.md §8`).

## The equip packet family (chunk-XO7GRDPU)

Packet ids `e` (C→S / S→C):

```
C: Info 700, Strengthen 701, Restar 702, Reroll 703, Innate 704, Rows 705, Values 706,
   Engrave 707, Agree 708, GemMerge 709, GemInlay 710, GemRemove 711, GemAdvance 712,
   Synth 713, RepairInfo 714, Repair 715, AscendInfo 716, Ascend 717, OrangeMake 1360, OrangeReset 1361
S: Info 720, Bar 721, Result 722, Confirm 723, GemMerge 724, RepairInfo 725, RepairDone 726,
   AscendInfo 727, AscendResult 728, Panel 1370, AscendTip 1371
```

op numbers `r` (the `u8 op` carried by Info/Agree):

```
Strengthen 1, Restar 2, Reroll 3, Synth 5, GemMerge 8, GemInlay 11, Rows 12, Values 13,
Engrave 14, Innate 15, GemMergeAll 16, GemAdvance 18, OrangeMake 27, OrangeReset 28
```

material item ids `x`:

```
Diamond 1001, Wash 1002, Refine 1003, Upgrade 1004, StarCharm 1005, SoulCharm 1006,
Lucky 1011, Innate 1021, Totem 9108, Mystic 9109, Jade 9119, AncientIron 9354, DivineIron 9356,
OrangeMake 9168, OrangeReset 9169
```

Bodies (from the store class in `main.js`; every member is a fixed size `codec.validate()` enforces):

- **C 700 Info**: `u8 op · i16 slot · i32 extra` (7 bytes)
- **C 701/703/711** (`start()` / `gemRemove()`): `i16 slot · i32 material|equipId · u8 extra` (7 bytes)
- **C 704 Innate** (`innate()`): `i16 slot · i32 itemId` (6 bytes)
- **C 710 GemInlay** (`gemInlay()`): `i16 slot · i32 equipItemId · i16 gemBagSlot · i32 gemItemId` (12 bytes)
- **C 717 Ascend** (`ascend()`): `i32 itemId · i16 slot · i32 material` (10 bytes; the slot comes second)

Correction 2026-12-11: an earlier version of this page (and of the server) gave 704/710/717 the 7-byte
`start()` layout, so opening Thiên sinh, Khảm ngọc or Thăng cấp closed the socket. The three writers
above were re-read from the store class in both the readable and the obfuscated `main.js` of build
7c1bebf98598 (decoded with `server/scripts/client/decode-chunk.cjs`).
- **C 708 Agree**: `u8 op · i16 slot · u8 yes` (4 bytes)
- **S 720 Info**: `u8 op · i16 slot · i32 itemId · i32 rate · i32 cost · i32 material · i32 count · i32 reward · i32 extra`
- **S 721 Bar**: `u8 op · i32 ms`
- **S 722 Result**: `u8 op · u8 ok · i16 slot`
- **S 723 Confirm**: `u8 op · i16 slot · old · fresh`, where each list is `u8 n · n × (u8 type · i32 val · i32 max)`

For gem removal the panel passes a socket in the `u8 extra` byte: `m-da-quy` calls
`store.gemRemove(slot, itemId, socketIndex)` over a loop of six socket cells, so **C711 GemRemove** =
`i16 slot · i32 equipItemId · u8 socket`. Inlay is `store.gemInlay(this.slot, this.itemId, bagSlot,
gem.id)` (main.js `inlay()`): the bag slot the gem was dragged from and the gem's item id.

`codec.cjs` already lists 700/707/708 (Đồ Đằng). This change adds 701/703/711 (7), 704 (6), 710 (12)
and 717 (10) as `equipUpgradeSizes` (`equip-upgrade.cjs` `module.exports.packets.sizes`).

## Item instance record — the `I` reader (chunk-LTSCT4IL)

Decoded field-for-field from `function I(am){…}`:

```
i16 slot
i32 id
i32 count
u8  quality
u8  flags            (bit 0x01 = bind; bit 0x80 = "gem slots full")
i32 dur
u8  innate
u8  nStars ; nStars × u8
u8  nOpts  ; nOpts  × (u8 type, i32 val)
i32 durMax
u8  nGems  ; nGems  × (i32 id, u8 type, i32 val)
u8  cvFlags          (cvType = cvFlags & 0x3f ; 0x80 chiến hồn, 0x40 gem lock)
u8  cvVal
u8  ascend
[flags & 0x02] amulet block (i32 skill · u8 level · u8 n · n×(…))   -- a separate system
```

`opts`/`gems` carry a 1-byte attribute `type`; the client's codes are 1 atk, 2 def, 3 crit,
4 dodge, 5 attack speed (not modelled here), 7 hp, 8 mp, 9 pp (chunk-QG56HPWB; the tooltip skips a row whose
type it does not know). Until inventory version 3 this server wrote 5-7 for hp, mp, pp; `init` converts
old saves. The code and the maximum per row are in `server/src/catalog/gear-options.cjs`. `inventory.cjs` previously wrote the three count bytes as `0`
(so stars/opts/gems never reached the client). It now emits the variable-length blocks through the
shared helper `writeInstanceTail(w, it)`, used by `snapshot` (S241 bag), `body` (S241 worn) and
`writeItem` (trade/mail/stall/ranking). For an item with no upgrades the bytes are **identical** to
the old fixed tail, so nothing else on the wire changes. The amulet block (`flags & 0x02`) is left to
its own system.

## What is implemented here vs skipped

| system | op / packets | status | stored on the instance |
|---|---|---|---|
| **Cường hóa** (strengthen) | op 1, C701 | **implemented** | `stars` (one byte per star: 1 full, 0 empty) |
| **Tái tạo thuộc tính** (Tẩy luyện, reroll opts) | op 3, C703 + Agree C708 | **implemented** | `opts` (array of `{type,val}`) and the colour byte `quality` |
| **Khảm ngọc** (gem inlay/remove) | C710 / C711 | **implemented** | `gems` (array of `{id,type,val}`) |
| **Thiên sinh** (innate) | op 15, C704 | **implemented** | `innate` (byte: percent of the base stats, 0-100) |
| **Thăng cấp** (ascend) | op 17, C717 | **implemented** | `ascend` (byte) |
| **Tái tạo cường hóa** (restar) | op 2, C702 | **implemented** | `stars` (removes the highest empty star) |
| **Hợp thành bảo thạch** (GemMerge) | ops 8/16, C709 → S724 | **implemented** (LOCAL rules, `gemMerge`) | — (bag gems only) |
| Synth / GemAdvance | op 5/18, C712/713 | skipped | no local reward/stat tables were captured |
| Repair | C714/715 | skipped | durability is already a no-op here (every instance ships `dur 0`, `durMax 0`) |
| Thần Binh (Hổ Dực 虎翼) wash | own packets 0x730-0x733 / 0x73a-0x73d (`m-than-binh`) | skipped | a separate packet family, not this one |
| Thần Long Hộ Thân Phù reroll (`m-tay-luyen-than-long`) | — | skipped | that panel rerolls an amulet (护身符), part of the amulet system |

All five implemented ops are driven by panels the **mirrored** client ships (`m-cuong-hoa`, `m-da-quy`),
so none of this is dormant-for-the-mirror code.

### How the panels open

- **Mobile**: `m-cuong-hoa` is in the mobile window list, so it opens from the client's own menu.
- **Desktop**: through the NPC **Phạm Xảo Tượng** (1709, nickname "Cường Hóa", Tương Dương 39,105). His
  S320 menu has one function row, id **6** (equipment-packets `Forge`). The client's `npc:function`
  listener opens window `eq-forge-one` with the tabs Cường hóa (op 1), Restar (op 2), Tẩy luyện (op 3)
  and Thiên sinh (op 15). `gameplay/items/merchants.cjs` (`NPC_FUNCTIONS`) writes the row. The row's
  name "Cường hóa trang bị" is LOCAL, because the original menu was not captured.
- **Thăng cấp** does not open from the NPC. It is the bag item menu entry "装备升阶" of a piece with
  `limitGrade 100`.
- Not offered: function 23 (`Refine`, window `eq-forge-two`: ops 12 Rows and 13 Values), because the
  server does not handle those ops. Function 19 (`Gem`) and 5 (`Synth`) belong
  to other NPCs.
- **Gem window**: through the NPC **Hòa Trác** (1731, nickname "Đá Quý", Tương Dương 21,100). His S320
  menu has one function row, id **19** (equipment-packets `Gem`), named "Công nghệ bảo thạch" (LOCAL).
  The `npc:function` listener opens window `eq-gem` (`main/071-gem-view.js`, title "宝石工艺") with two
  tabs. The first, "宝石合成" (gem merging), asks C700 info with op 8 (op 16 when "merge all" is
  ticked) and starts with C709, answered by S724 (`equip-upgrade/gem-merge.cjs`, flow 6 below). The
  second, "宝石镶嵌与摘除", only shows a help image. Inlay and removal run from the equipment tooltip
  through C710/C711.

## Flows `equip-upgrade.cjs` implements

**Loading bar (LOCAL).** C701 Cường hóa, C702 Tái tạo cường hóa, C703 Tái tạo thuộc tính and C704 Thiên
sinh first send
**S721 Bar** `op · waitMs` (1500 ms, `equip-upgrade.json` `waitMs`). The forge tab whose op it is
shows its own wait bar ("EquipStrengthen#装备强化中", "ResetStrengthenLevel#强化等级重置中",
"#附加属性重置中", "#天生属性强化中") and stays covered until S722. The flows below run only when the bar ends
(`progress-bar.cjs`, shared with Lôi Đại Thiết's fragment combining). Nothing is decided or spent
before that, leaving mid-bar costs nothing, and another start during the bar is ignored. If the bag
can no longer pay when the bar ends, the refusal notice goes out with an S722 `ok 0` to clear the
cover. A successful Tái tạo thuộc tính answers with its S723 confirm dialog, and the cover clears
with the S722 that follows the player's answer. Thăng cấp, khảm ngọc and the C708 answer have no bar.

1. **C700 Info** `u8 op · i16 slot · i32 extra` → **S720** with the op's `rate`, copper `cost`,
   `material`, `count`, `reward 0` and `extra` = the item's current level. Ops 1/2/3/15/17 and the gem
   op 11 are answered; op 14 belongs to `tuteng.cjs` (which runs first), every other op falls through.
2. **C701 Strengthen** `i16 slot · i32 material · u8 extra(lucky crystals)` → charge copper + Đá Kim
   Cương (1001), optionally spend up to 9 Đá May Mắn (1011) to raise the rate, roll, then:
   - success → append a full star (`1`), **S722** `ok 1`;
   - failure → append an empty star (`0`), **S722** `ok 0`. The attributes do not rise, and the
     empty star still uses one of the `maxLevel` places;
   - re-send the item records + S720 so the panel refreshes.
2b. **C702 Restar** (Tái tạo cường hóa) `i16 slot · i32 itemId · u8 lucky crystals` (the store's
   `start()`, same body as C701) → find the **highest empty star** (the last `0` in `stars`); none →
   refused with a notice. Charge copper + Đá Tẩy Luyện (1002, the tab's own `x.Wash`) by that star's
   position (`restar.materialCount` / `copper` / `rate`, index 0 = the first star), optionally spend up to
   9 Đá May Mắn (+3 percent each, the strengthen lucky fields), roll a percent, then:
   - success → remove that empty star, which frees one of the 10 places for another Cường hóa; full
     stars and their attributes stay, **S722** `op 2, ok 1`;
   - failure → nothing changes but the stones and copper are spent, **S722** `ok 0`.
   S720 for op 2 sends rate/cost/count 0 when the item has no empty star, and `extra` = its stars.
   LOCAL: the client's note says a restar can also destroy the item; this server never does.
3. **C703 Reroll** (Tái tạo thuộc tính) `i16 slot · i32 itemId · u8 lucky crystals` → white gear is
   refused. Charge copper + Đá Tinh Luyện (1003), optionally spend up to 9 Đá May Mắn (+3 percent each),
   roll a percent from `reroll.rateByQuality` (a higher quality has a lower rate), then:
   - success → rebuild every row. Below purple, `addRowChance` also wins one row and one quality step
     (blue → green → purple; purple and gold never gain). **S723 Confirm** shows old vs new. **C708
     Agree** `u8 3 · i16 slot · u8 yes`: yes writes the new `opts` and quality, no keeps the old
     (materials spent either way, like Đồ Đằng engrave), then **S722** + S720;
   - failure → applied at once, with no Confirm: above blue, the last row and one quality step are
     lost (gold → purple, purple → green, green → blue); blue keeps everything. **S722** `ok 0` + S720.
4. **C704 Innate** (Thiên sinh) `i16 slot · i32 itemId` → refused at 100%. Charge đồng + Đá Dưỡng Thiên
   (1021) by the band `floor(innate / 10)`, roll a percent, then:
   - success → `innate` += a random 1-10, capped at 100, **S722** `ok 1`;
   - failure → `innate` unchanged (đồng and stones spent), **S722** `ok 0`.
   S720 `extra` is the current percent, which the panel shows as "Tỷ lệ tăng thuộc tính thiên sinh".
   No Đá May Mắn: the tab has no lucky box.
4b. **C717 Ascend**: like the old strengthen, raises the `ascend` byte; a failure keeps the level.
5. **C710 GemInlay** `i16 slot · i32 equipId · i16 gemBagSlot · i32 gemId` → consume one gem from the bag, append
   `{id,type,val}` to `gems` (next free socket), **S722** `ok 1` (free, 100%, per the captured panel
   text "Khảm/ Tách đá quý không mất đồng và Chân khí"). **C711 GemRemove** `i16 slot · i32 equipId ·
   u8 socket` → drop that socket, return the gem to the bag. Any loại 1-6 gem (6N0x) inlays: it has
   the type of its loại-1 gem in `gems.catalog` and that val × `gems.tierScale[N-1]` (LOCAL,
   `equip-upgrade/gem-catalog.cjs`). Loại 7 (67xx) and Cấp 10 (68xx) gems are refused.
6. **Hợp thành bảo thạch** (`equip-upgrade/gem-merge.cjs`), the gem window's merge tab:
   - **C700** `u8 op · i16 slot · i32 itemId`, op 8 (op 16 with "merge all" ticked) → **S720** with
     `op 8` always (the window drops any other op), `itemId` the gem, `rate` in percent, `cost` the
     chân khí of every attempt this start makes, `count` the gems one attempt needs, `reward` the gem
     one loại up (id + 100). A loại-6 gem or a non-gem gets a notice and no S720, so the start button
     stays disabled.
   - **C709** `i16 slot · i32 itemId · u8 all` → refused at once (notice + S724 `ok 0`, nothing spent,
     no bar) without enough gems or chân khí, or for loại 6. Otherwise **S721** `op 8` plays
     "#新宝石合成中" for `waitMs`, then each attempt rolls: a success turns `pieces` gems into one of
     the next loại, a failure loses `failLoss` of them. A single merge makes one attempt from the
     chosen stack; merge all makes `floor(all stacks / pieces)` attempts, the chosen stack first. The
     chân khí is spent for every attempt; a full bag undoes the whole start.
   - **S724** `u8 ok · i32 reward · i16 made · i32 itemId · i16 back · i16 remain · i16 slot`: `ok` is
     at least one success, `back` the gems failed attempts returned, `remain` the source gems left in
     the bag, `slot` the stack the window keeps (the chosen one if it still holds the gem, else
     another stack of it, else the new gem's).

The stat bonuses reach combat through `equip-upgrade.cjs bonuses(role)`, which `gameplay.cjs stats()`
folds into the gear/passive sums the sheet (S380) and self-attr (S113) report, so the enhancement,
gems, opts, innate and ascend are real combat stats, not just tooltip text.

## Local balance (sampled, not captured) — `server/data/equipment/equip-upgrade.json`

None of the odds, costs or stat values were captured (the client carries only panel text and the
opcode tables). Every curve is this server's own, flagged LOCAL like the EXP, respawn and Đồ Đằng
engrave rules. Rates are per ten-thousand (the unit `weapon.json` upgrade rows use). Design intent:
**difficulty rises with level** (more material, more copper, lower success) and **the stat gain per
level rises too**.

**Cường hóa** (10 stars), indexed by the stars already on the item, **full or empty**:

| stars on the item | 0 | 3 | 6 | 9 |
|---|---|---|---|---|
| success | 95% | 70% | 40% | 12% |
| đồng | 2 000 | 18 000 | 74 000 | 230 000 |
| Đá Kim Cương (1001) | 1 | 2 | 5 | 10 |
| +atk this step (weapon) | 4 | 8 | 16 | 31 |

**Stat gain of Cường hóa follows the item's base stats.** When the definition has any base stat > 0,
each positive stat gains `trunc(base × full stars × 0.291)`: the client tooltip's own formula (chunk-JDZN5XQZ
`$t`), so what the tooltip shows is what combat uses. The `atkInc`/`defInc`/`hpInc` rows above apply only
to a definition whose base stats are all 0 (no capture yet), by slot: weapons (1-2) attack, clothing
(3-6) defence, every piece HP. Real base stats come from the captured layer, docs/ITEM-STATS-CAPTURE.md.

**Stars.** The client reads `stars` one byte per star (item-descriptions `At`, the tooltip star row):
a byte > 0 is a full star, 0 an empty star (`it-star-fail`). A failure never takes a star away: it adds
an empty one. So the item gets exactly 10 attempts (the client's "đầy sao" is 10, and Phạm Xảo Tượng's quest text says each piece can be strengthened 10 times), and its rate follows the attempts made, not the
successes. Only full stars count for the stat gain and for "đầy sao" (S1214 effect 2).

**Rate unit.** `rate` is a **percent**. The client shows `min(rate + lucky × 3, 100)` from S720, so a
rate in 1/10000 (as this server sent before) always showed 100%. **Đá May Mắn (1011)** adds
`luckyBoost` = 3 percent per crystal, the client's own figure, at most `luckyMax` = 9, the client
picker's limit (C701 `extra` = how many to spend). Thiên sinh is a percent too; Thăng cấp still uses 1/10000.

**Rows per quality**: white 0, blue 3, green 4, purple 5, gold 6. Green is original (`prestige.json`: "trang
bị Lục thêm 4 dòng"), and so is white having none; purple and gold are the operator's rule, blue is inferred.

**Tái tạo thuộc tính**: Đá Tinh Luyện (1003) + 50 000 đồng. A row and a quality step move together,
because the row count is the quality's (`ROWS_BY_QUALITY`). Values scale with the item's `limitGrade`.

| quality | blue (2) | green (3) | purple (4) | gold (5/6) |
|---|---|---|---|---|
| rows | 3 | 4 | 5 | 6 |
| success | 95% | 80% | 60% | 45% |
| on success | 50%: → green | 50%: → purple | stays | stays |
| on failure | stays | → blue, 3 rows | → green, 4 rows | → purple, 5 rows |

**Khảm ngọc**: free, 100%, up to 5 sockets. Gem → stat (LOCAL): 6101 Hồng Ngọc +30 atk, 6102 Mã Não
+200 hp, 6103 Lam Thủy Tinh +100 mp, 6104 Phỉ Thúy +25 def, 6105 Trân Châu +18 dodge, 6106 Hắc Noãn
+18 crit. A loại-N gem multiplies that by `tierScale` = 1, 2, 4, 7, 11, 16 (loại 6 Hồng Ngọc +480 atk).

**Hợp thành bảo thạch** (`gemMerge`): 3 gems of loại N → 1 of loại N+1, at most loại 6 (the window's
"六品宝石为最高品级宝石"). A failure loses 1 of the 3 and returns 2. Keyed by the source loại:

| source loại | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| success | 100% | 90% | 80% | 65% | 50% |
| chân khí per attempt | 100 | 300 | 800 | 2 000 | 5 000 |

Every instance is bound locally (`grant` has no bind flag), so "merge all" takes every stack of the
gem; the window's bound/unbound label only says which stack the chosen one is.

**Thiên sinh** (0-100%): `innate` is a percent of the base stats, as the client tooltip reads it
(item-descriptions `$t`): each base stat > 0 gains `ceil(base × innate / 100)`, so 100% doubles the base
(the panel's "tối đa tăng 100%"). Gear with no base stats gains nothing. Priced per band of 10 percent:

| current % | 0-9 | 30-39 | 60-69 | 90-99 |
|---|---|---|---|---|
| success | 95% | 72% | 46% | 20% |
| đồng | 5 000 | 36 000 | 115 000 | 300 000 |
| Đá Dưỡng Thiên (1021) | 1 | 2 | 4 | 8 |

A save from before this change holds a level of 1-10 in `innate`; it now reads as that many percent.

**Thăng cấp** (max 5):
Đá Huyền Tinh (9109); a large flat atk/def/hp per level.

### Material substitutions (catalog-honest)

The server consumes only **real catalog item ids**. These substitutions are named in the data file:

- reroll material **Tẩy Luyện Thạch (x.Wash 1002)** → **Đá Tinh Luyện (1003)**. 1002 (Đá Tẩy Luyện) is
  now in the catalog and is what Tái tạo cường hóa uses; reroll still uses 1003;
- ascend irons **Thượng Cổ Huyền Thiết (9354) / Thần Thiết (9356)** → **Đá Huyền Tinh (9109)**.

Everything else (Đá Kim Cương 1001, the client's own strengthen material `x.Diamond`; Đá May Mắn 1011, Đá Dưỡng Thiên 1021, gems
6101-6106) is a real catalog id.

## Trang bị tổ hợp — S1214 Sets (`gameplay/equipment/equip-sets.cjs`)

The character panel's star badge (chunk-E7IVD3HZ) lists "[Danh sách trang bị tổ hợp tự động kích hoạt]".
The client owns the five texts and their parameters; the server sends only the counts in **S1214**
(chunk-EPVNXJQC `Sets = 0x4be`, reader `O()`: `u8 n, n × u8 count`). An effect shows "[Đã mở rộng]" at
`g = 12`, otherwise "[Chưa mở rộng  Tiến độ $0/12]" (two spaces, verbatim).

| # | client text (verbatim) | params `[$0,$1,$2]` | counted as (INFERRED) | effect once 12 |
|---|---|---|---|---|
| 0 | Hiệu quả trang bị cùng cấp | 12, 5, 5 | largest group of worn pieces sharing one `limitGrade` | Né tránh +5%, thể lực tối đa +5% |
| 1 | Hiệu quả bộ trang bị Tím | 12, 5, 5 | pieces whose instance colour byte is ≥ 4 (tooltip scale: 4 = #9933fa purple, 5/6 gold) | Bạo kích +5%, Sinh lực +5% |
| 2 | Hiệu quả trang bị đầy sao | 12, 5, 5 | 10 full stars (strengthen `maxLevel`); an empty star breaks it | Tấn công +5%, Phòng thủ +5% |
| 3 | Hiệu quả trang bị khảm đầy　 | 12, 5, 5 | 5 gems named "(loại N)" with N ≥ 5 | nội lực tối đa +5% |
| 4 | Hiệu quả trang bị đầy thiên sinh | 12, 10, 5 | Thiên sinh = 100% (innate `maxLevel`) | every stat +5%, Sinh lực +10%; attack and move speed excluded |

Only pieces worn in their own slot among **positions 1-12** count (12 = the client's `g`); the original
computes the counts server-side and they were never captured, so the counting rules in the table are
inferred. The percentages apply to the final stats in `stats()`, additively when two effects raise the
same stat. S1214 is pushed at scene-ready and from `sheet()` (every equip, unequip or upgrade ends there),
only when the counts change; a character whose counts are all 0 never gets one, which keeps the pinned
login burst unchanged. Note: the server's gem catalog (`equip-upgrade.json gems`) only inlays loại 1
gems today, so effect 3 cannot be reached through play yet.

## Equip rule (C261)

`inventory.cjs` now mirrors the client's own `Ut()` (chunk-JDZN5XQZ): position 1-19 only (13 特殊, 14 神器,
15/16 玉佩, 17, 18 and 19 included; 0 and 20 are not equipment, 21-24 go through the mount panel);
`limitGrade ≤ level`, refused with notice-table 508 "Trang bị này chỉ dùng cho cấp $0 trở lên."
(volamcm-licensed, the closest original source); a sect-bound piece needs the same sect, or with no sect
the client's gender fallback (parties 1/2/6/7/8 for `sex !== 1`), refused silently (no original text).
Pieces already worn stay worn. A bow or Động Tiêu (kind 2, position 19 in the original S240) sent with
C261 goes to `weapon.use()` instead (docs/ITEM-STATS-CAPTURE.md).

## Admin

`actions.cjs` adds an **`equip-forge`** action: `{ slot, stars?, innate?, ascend?, gems?: [ids], opts?:
[{type,val}] }`. It writes through the module's pure setters (`setStars/setInnate/setAscend/setGems/
setOpts`), so an admin edit is clamped to the same LOCAL caps and can only use real gem ids. It is a
`live` action — `app.cjs refresh()` re-pushes the item records and the sheet, so the edit lands in a
running game.

## Integration notes

- **gameplay.cjs**: construct `equipUpgrade`, chain its `handle` right after `tuteng.handle` (so op 14
  stays with Đồ Đằng), fold `equipUpgrade.bonuses(r)` into `stats()`, export it.
- **codec.cjs**: `...equipUpgradeSizes` (701/703/711 = 7, 704 = 6, 710 = 12, 717 = 10) added to the per-module block.
- **inventory.cjs**: the shared `writeInstanceTail` helper (exported) emits the variable-length
  stars/opts/gems/innate/ascend record; `snapshot`, `body` and `writeItem` call it.
- Everything persists on `role.inventory.slots[]` (plain arrays/objects), so it round-trips through
  the JSON/MySQL checkpoint unchanged.
