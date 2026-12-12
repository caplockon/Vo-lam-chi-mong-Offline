# Hộ Phù / Bùa protocol (Hộ Thân Phù + Xá Lợi)

Read out of the original client, build `7c1bebf98598`. The `{name:"amulet"}` store in `src/main.js`
drives the "Bùa hộ thân" panel (opened from the Thiên Trúc Tăng NPC — `npc:function` **20** opens the
make/upgrade window, **21** the Thần Long window). Every request rides **one packet id, 1090
(`0x442`)**, with a leading `u8` op. The four reply readers are in `src/chunk-JTNDPBHK.js`
(`n`/`_`/`s`/`c`, exported `a`/`b`/`c`/`d`). Panels: `src/m-xa-loi-XHYEF4UJ.js` (Xá Lợi),
`src/m-tay-luyen-than-long-EYVYVKUX.js` (Thần Long). All integers big-endian; `str` is `u16 len` +
UTF-8. Server module: `server/src/gameplay/equipment/amulet.cjs`. Balance table:
`resolved-data/client-data/amulet.json`.

## Client → server — 1090 (`0x442`), `u8 op`

| op | body (after the op byte) | meaning |
|---|---|---|
| **1** QUERY | `i32 itemId` · `i16 slot` | open/refresh the Xá Lợi inlay of an amulet |
| **2** EMBED | `i32 amuletId` · `i16 amuletSlot` · `i32 relicId` · `i16 relicSlot` | khảm a Xá Lợi into the amulet |
| **3** REMOVE | `i32 amuletId` · `i16 amuletSlot` · `u8 relicIndex` | take a Xá Lợi back out |
| **4** PLACE | `u8 kind` · `i32 itemId` · `i16 slot` | put an item in the frame → a cost/rate **preview** |
| **5** PERFORM | `u8 kind` · `i32 itemId` · `i16 slot` · `i16 luckStones` | run the operation |

`kind` (ops 4/5): **1** Hộ Thân Phù thăng cấp, **2** Xá Lợi thăng cấp, **3** Xá Lợi tái tạo võ công
(reset), **4** Thần Long đúc (Thánh Long Phù → Thần Long Phù). `luckStones` is the Đá May Mắn
count, only read for the reset (kind 3). The write sites: `alA` (op 4), `alD` (op 5),
`alE`/`alG` (ops 1/2), the inlay window's remove button (op 3), and the Thần Long window (`alK` op 4
kind 4, `alj.start` op 5 kind 4).

## Server → client

| id | hex | reader | body |
|---|---|---|---|
| **1091** | `0x443` | `n` | `i16 slot` · `u8 max` · `u8 n` · n × (`i32 id`, `i32 skill`, `u8 level`) — the inlay |
| **1092** | `0x444` | `_` | `u8 kind` · `u8 ok` · **then when `ok`**: `i32 id` · `i32 cost` · `i32 need` · `i32 rate` · `i32 next` · `i16 slot` |
| **1093** | `0x445` | `s` | `u8 kind` · `u8 ok` · `i16 slot` — the operation result |
| **1094** | `0x446` | `c` | `u8 kind` · `i32 ms` — the progress bar shown before the result |

- `1092.rate` is a percentage ×100 on the wire (`reader /100`); the panel then shows
  `min(100, rate + luckStones·luckStonePercent)`.
- After a `1093` result the client **re-sends op 4** to refresh the frame, so the server does not need
  to push `1092` itself.

## Balance table (`amulet.json`) vs LOCAL rules

The table carries **only**: `amulets` (grade 1-5, ids 113101-113501), `special` (grade 6-8,
113601-113801), `relics`/Xá Lợi (grade 1-10, 10001-10010), the 35 võ công `skills` a Xá Lợi may
grant, `luckStoneMax` (9), `luckStonePercent` (3), `thanLongAppend` (15) and `thanLongLegendAppend`
(20). The Xá Lợi capacity is not in the table but comes from the client: the item tooltip "Có thể
khảm Xá Lợi [$0]" fills in the amulet's grade (`main/065-inlay-view.js` `buildSlots`), and the panel
caps it at five ("tối đa là 5 Xá Lợi"), so a grade-g amulet holds `min(g, 5)`. The tooltip offers
that line only for the Ghép grades 1-5: a Thần Long-tier amulet holds no Xá Lợi, and the client lists
gems on 113601 and 113701 instead (`NUMBERS24`), so among Hộ Thân Phù only those two take gems
(`equip-upgrade/gems.cjs`). A Thần Long Phù made before this rule drops any Xá Lợi it carried. The table carries
**no** cost, success rate or stat number. Those are LOCAL rules in
`server/data/equipment/amulet-rules.json`, flagged like the EXP/respawn curves:

- **Advance costs/rates** (`amuletAdvance`, `relicAdvance`): Tụ Linh Châu (9106) + copper per grade,
  a base % plus a luck bar that grows on a miss (like Binh khí). LOCAL.
- **Reset** (`relicReset`): Đá Tinh Luyện (1003) + copper; each Đá May Mắn (1011) adds
  `luckStonePercent` (3 %) up to `luckStoneMax` (9). The % step is captured, the base rate is LOCAL.
- **Stats** (`amulet.add` → `[atk,def,crit,dodge,hp,mp,pp]`): a per-grade curve (LOCAL) + per-relic
  per-level (LOCAL) + the one **captured** figure, the Thần Long Phù line
  `ShenLongFuLianZiPanel#属性加成` (atk/def/crit/dodge +100, hp +200), added while a Thần Long-tier
  amulet (grade 6-8) is worn. It folds into
  the same `systems` vector as Dịch Cân Kinh / Độc Cô in `gameplay.cjs stats()`.

Materials (Tụ Linh Châu 9106, Đá Tinh Luyện 1003, Đá May Mắn 1011) resolve in the catalog via
`original-mall.json`; the amulet (113101-113801) and Xá Lợi (10001-10010) defs come from
`amulet.cjs items` (ids and grades real; the client capture ships no name string, so the name is
built from the grade and the table's own terms "Hộ Thân Phù" / "Xá Lợi Tử" and marked local).

## Modelling notes / what differs on this server

- **The amulet is the item.** A Hộ Thân Phù is ordinary equipment (kind 2, position 13), worn at
  slot 13 through C261 like any other piece. The frame (op 4/5, kinds 1 and 4) works on the item at
  the slot the client sends, worn or in the bag, and checks the id matches. Advance swaps that
  item's id for the next grade's in place, and the 1093 result carries the slot so the client
  re-places the upgraded item. The grade is never stored: `amulet.init` reads it from the worn
  item.
- **Ghép and Thần Long.** Ghép (kind 1) makes only the client's `amulets` grades and stops at Thánh
  Long Phù (113501, grade 5); the client's frame accepts nothing else. Thần Long (kind 4) follows the
  window's own recipe (`ShenLongFuLianZiPanel#炼制所需材料`, CAPTURED, `rules.thanLong`): a Thánh Long
  Phù holding 5 Xá Lợi loại 10, Tụ Linh Châu ×2888 and 100000 vạn (1,000,000,000) đồng, 100 %. It
  turns that item into Thần Long Phù (113601) in place and spends its five Xá Lợi with it; the 1092 preview sends
  the recipe and refuses an amulet that misses it, which makes the client show its "Thánh Long Phù
  khảm đủ 5 Xá Lợi (loại 10)…" notice. How 113701 and 113801 are made is not in this client.
- **The inlay is the amulet's own.** As in the original, each Hộ Thân Phù item holds its own
  embedded Xá Lợi, kept on the item as `amuletRelics: [{id,skill,level}]` (a LOCAL field, like a Xá
  Lợi's `amuletSkill`). Op 1 answers with the capacity and Xá Lợi of the amulet at the queried slot,
  worn or in the bag, and ops 2/3 embed into and take out of that amulet. The stones travel with the
  item through equipping, upgrades and the storage; only the worn amulet's count toward stats and the
  Thần Long refine. Older saves kept the inlay on `role.amulet.relics`; `amulet.init` moves it onto
  the worn amulet.
- **Xá Lợi per-instance type.** A Xá Lợi carries a võ công type per instance in the original; here
  that one field (`amuletSkill`) is kept locally on the item, picked at random the first time the
  bag is sent (and saved) and rerolled by the reset. Flagged as a local extension.
- **Item records carry the amulet block.** The client's item record (`items/item-store.js`
  `readRecord4`) reads, when the flags byte has bit **2**, `i32 skill · u8 level · u8 n · n × (i32
  id, i32 skill, u8 level)` after the tail. A Xá Lợi sends its `amuletSkill` and its grade as the
  level, which its tooltip shows as "võ công +level tầng"; a Hộ Thân Phù sends skill 0, level 0 and
  its embedded Xá Lợi. `item-rules.cjs` `itemFlags` and `writeInstanceTail` write both, for the bag,
  worn gear and trade/mail/stall records alike, so a reset or an inlay shows up on the next bag list.
- **Võ công levels.** The worn amulet raises the levels of learned võ công: each embedded Xá Lợi adds
  its level to its own võ công, and a Thần Long-tier amulet adds `thanLongAppend` (15) to all of them,
  plus `thanLongLegendAppend` (20) for Truyền Thuyết - Thần Long Phù (113701), as the client's tooltip
  computes it (`amulet skillLevels`). `combat/skill-stats.cjs` `level()` adds that on top of the learned level, so it counts
  in combat and passives. The client gets it as **S1406 Append** (`character/skill-tree/1-track-view.js`,
  `u8 n · n × (i32 skill, u16 levels)`), which the skill icons show as "200+10"; S211 keeps the
  learned level. `player-packets.cjs` sends it after every S211, and from `sheet()` when it changed,
  so equipping, unequipping or embedding updates it at once. It carries the Dịch Cân Kinh and Giáng
  Long bonuses too.
- What an admin may edit (action `amulet`): `grade` (0-8, wears a Hộ Thân Phù of that grade at slot
  13 in place of the worn one, keeping its Xá Lợi; 0 takes it off; 6-8 are the Thần Long tier),
  `relics` (count of top Xá Lợi to fill into the worn amulet). `admin/actions.cjs amuletSummary` reports them.
