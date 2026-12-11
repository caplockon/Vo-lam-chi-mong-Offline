# Binh khí protocol (Ám khí, Cung, Ống Tiêu)

Read out of the original client, build `7c1bebf98598`. Outbound opcodes come from the store methods
in `main.js`; inbound layouts from the reader functions it imports out of `chunk-X7RXBXQZ.js`
(`xe`, `be`, `ve`, `Te`, `ke`, `ye`, `Oe`, `Be`, `Ae`, `Se`, `Nt`, `Et`). Recover both with
`node server/scripts/client/decode-chunk.cjs <chunk.js>`; see `docs/CLIENT-CHUNKS.md` for the method.

Balance data for all three lives in `resolved-data/client-data/weapon.json`
(`hidden` 28 grades, `bow` 8 grades, `arrows` 18, `bowSkills` 7, `dongxiao` 28, `xiaoSkills` 7,
`buffs` 6, `items` 10, `props`).

Every request is `u8 op` first. `op 100` is the original server's dev grant; the local server should
refuse it. All integers are big-endian, like the rest of the protocol (`network/codec.cjs`).

## Ám khí — C 780, S 781 / 782 / 783 / 792

| op | body after op | meaning |
|---|---|---|
| 1 | — | request state |
| 2 | `u8 on` | equip / unequip |
| 3 | `u8 count` | tăng tốc tu luyện, spends `count` × Đá Tăng Tốc |
| 4 | `u8 0` | upgrade a grade |
| 6 | — | unseal (mở phong ấn) |
| 7 | `i32 roleId` | inspect another player |

- **S781 state** (30 bytes, reader `xe`): `u8 have` · `i32 id` · `i32 progress` · `i32 level` ·
  `i32 levelMax` · `i32 luck` · `u8 use` · `u8 attr` · `u8 unsealed` · `u8 nowKf` · `i32 skill` ·
  `u8 needUpgrade`. `level` is the current row id and `levelMax` the last row id of the current grade
  (see "Progression" below); `progress` counts toward the row's `mastery`.
- **S782 result**: `u8 op` · `u8 status` · `u8 next` · `i32 value`
- **S783 view**: `u32 roleId` · `str name` · `i32 id` · `i32 progress` · `i32 level` · `i32 levelMax` ·
  `u8 use` · `u8 attr` · `u8 unsealed` · `i32 atk`
- **S792 fire**: `i32 level` · `u32 owner` · `u8 n` · n × `u32 target`

## Cung — C 784, S 785 / 786 / 787 / 793

| op | body after op | meaning |
|---|---|---|
| 1 | — | request state |
| 2 | `u8 lucky` | upgrade, `lucky` extra luck stones |
| 3 | `u8 on` | equip / unequip |
| 4 | `u8 slot` · `i32 arrowId` | load arrows into a quiver slot |
| 5 | `u8 slot` | unload a quiver slot |
| 6 | `i32 skillId` | learn a tiễn thuật from its bí kíp |

- **S785 state**: `i32 id` · `u8 use` · `u8 visible` · `i32 lucky` · books: `u8 n` + n × `i32` ·
  slots: exactly two × (`i32 item`, `i32 count`)
- **S786 result**: `u8 op` · `u8 status` · `i32 value`
- **S787 view**: `u32 roleId` · `str name` · `i32 id` · `u8 use` · books · slots (as above)
- **S793 fire**: `u8 kind` · `i32 skill` · `u32 owner` · then `kind === 3` ? `u32 target` :
  (`i16 x`, `i16 y`)

## Ống Tiêu — C 788, S 789 / 790 / 791

| op | body after op | meaning |
|---|---|---|
| 1 | — | request state |
| 2 | `i32 count` | tu luyện, spends `count` × Thăng Đoạn Thạch |
| 3 | `u8 0` | upgrade a grade |
| 4 | `u8 on` | equip / unequip |

- **S789 state**: `u8 id` · `i32 progress` · `i32 luck` · `u8 use` · `u8 visible` · `u8 state` · `u8 next`
- **S790 result**: `u8 op` · `u8 status` · `i32 value` (same reader as the bow result)
- **S791 view**: `u32 roleId` · `str name` · `u8 id` · `i32 progress` · `u8 use`

## Notes for the server module

- The client opens the panel by sending op 1 on all three; answer with the state packet or the panel
  closes itself.
- `levelMax` for Ám khí is the last row id of the current grade, not `mastery` (corrected below under
  "Progression"); `props.xiaoStonePoints` (50) is how much one stone adds.
- Upgrade costs are per-row in the table: Ám khí uses `upCopper`, `upZhenqi`, `upGoodsId`,
  `upGoodsCount`, `upRate`, `upMinCnt`, `upMaxCnt`; the bow uses `copper`, `goodsId`, `goodsCount`,
  `rate`, `upMin`, `upMax`; Ống Tiêu uses `copper`, `goodsId`, `goodsCount`, `successRate`,
  `realRate`, `minLucky`, `maxLucky`.
- Success rates are per ten-thousand in the captured rows (`upRate: 3000` = 30%).
- `validate()` in `network/codec.cjs` must learn the fixed inbound sizes, or a mismatch closes the
  socket.

## Corrections and additions (from writing `gameplay/equipment/weapon.cjs`)

Everything below was read out of the same build, 7c1bebf98598: the op tables from the store class in
`main.js` (its method names decode to `requestHidden` / `hiddenUse` / `hiddenTrain` /
`hiddenUpgrade` / `hiddenAttr` / `hiddenUnseal` / `hiddenGrant` / `viewHidden`, plus the matching
`bow*` and `xiao*` sets), the readers and constants from `chunk-X7RXBXQZ.js`.

### Two more server packets

`me` in `chunk-X7RXBXQZ.js` maps sixteen ids, not fourteen:

- **S794 `S.WeaponBag`** (reader `_e`): `u8 n` · n × (`i32 itemId`, `i32 count`). This is what the
  panel's `store.count(id)` reads, so every cost it displays stays greyed out until this arrives.
- **S795 `S.WeaponFeatures`** (reader `Ie`): `u8 anqi` · `u8 bow` · `u8 xiao`. `features[tab] !== false`
  is the panel's per-tab enable flag.

### Complete op tables, with body sizes

Sizes are the whole body including the leading `u8 op`.

| C 780 Ám khí | body | size |
|---|---|---|
| 1 request | — | 1 |
| 2 use | `u8 on` | 2 |
| 3 train | `u8 mode` | 2 |
| 4 upgrade | `u8 0` | 2 |
| 5 attr | — | 1 |
| 6 unseal | — | 1 |
| 7 view | `i32 roleId` | 5 |
| 100 grant | — | 1 |

| C 784 Cung | body | size |
|---|---|---|
| 1 request | — | 1 |
| 2 upgrade | `u8 lucky` | 2 |
| 3 use | `u8 on` | 2 |
| 4 install | `u8 slot` · `i32 arrowId` | 6 |
| 5 uninstall | `u8 slot` | 2 |
| 6 learn | `i32 bookItemId` | 5 |
| 7 view | `i32 roleId` | 5 |
| 100 grant | — | 1 |

| C 788 Ống Tiêu | body | size |
|---|---|---|
| 1 request | — | 1 |
| 2 train | `i32 count` | 5 |
| 3 upgrade | `u8 0` | 2 |
| 4 use | `u8 on` | 2 |
| 5 show | `u8 on` | 2 |
| 6 view | `i32 roleId` | 5 |
| 100 grant | — | 1 |

- Ám khí **op 5** (`hiddenAttr`) and **op 6** (`hiddenUnseal`) are not wired to any button in this
  build's panel; only the store exposes them. Op 5 takes no argument; the module treats it as the
  one-way activation of the `attr` flag the state packet reports (the client's `attrOk`: "+1000"
  hidden attack). Its original condition was not captured, so it has none here; a second op 5 is
  refused with status 2.
- Ám khí **op 3** is a *mode*, not a count: the "tu luyện" button sends 1 and the "dùng hết" button
  sends 2. (The Ống Tiêu equivalent really is a count — its button sends
  `Math.max(1, store.count(xiaoStone))`.)
- Cung **op 2** `lucky` is 0 from the normal upgrade button and 2 from the "dùng Thần" button, which
  is gated behind a one-time `godAsk` confirmation.
- Cung **op 6** receives the *item id of the bí kíp*, not the skill id (`bowLearn(I.id)` where
  `I = {id, bookName: data.itemName(id)}`). The captured table has no book item ids at all, only
  `bookName` / `bookIcon`, so `weapon.cjs` treats the bí kíp item id as equal to the skill id
  (57001–57007) until real ids turn up.

### Material item ids

`chunk-X7RXBXQZ.js` freezes them:

    A = Object.freeze({ hiddenStone: 0x2391, advanced: 0x2452, godTendon: 0x24b1, xiaoStone: 0x23b5 })
    //                               9105                 9298               9393               9141

That corrects the note above: **Ám khí op 3 spends Đá Ám Khí (9105)**, and it is **Ống Tiêu op 2**
that spends Đá Tăng Tốc-Tiêu (9141). `props.xiaoStonePoints` (50) is the progress one stone adds and
applies to both. Thăng Đoạn Thạch (9142) is not a training stone — it is the Ống Tiêu rows' own
`goodsId`, i.e. the *upgrade* material.

**Nguyên liệu cao cấp (9298) substitutes for the upgrade material in all three systems**: every
panel checks `count(goodsId) + count(advanced) >= goodsCount`. The bow drops the substitute from
step 7 on (`jt` in the chunk and `Tn` in the panel are both 7), and that is also where it stops
showing a success rate, because `bow[7].rate` is 10000.

### Level gates

`se = Object.freeze({ anqi: 0xe, bow: 0x3c })` and, for the flute, `data.props.xiaoLevel || 0x44`.
So **Ám khí 14, Cung 60, Ống Tiêu 68**. The panel also refuses the Ám khí tab until `hidden.have`
and the Cung tab until `bow.id > 0`.

### What the panel does with luck, rate, status and next

- Rate bar: Ám khí `upRate / 10000`, Cung `rate / 10000`, Ống Tiêu `successRate * 100 / 10000`.
  `successRate` is therefore only the *displayed* percentage; `realRate` is the per-ten-thousand
  figure and the one a server should roll against (they differ — grade 1 shows 20% with
  `realRate: 5000`).
- Luck bar maximum: Ám khí `upMaxCnt * 5`, Ống Tiêu `maxLucky`. The Cung panel prints `lucky` as a
  bare number with no bar, so it exposes no cap.
- The panel's own hint is "Nâng cấp thất bại sẽ tăng điểm may mắn", and on closing it reminds the
  player that the luck is kept (`luckKept`). Luck therefore accumulates on failure and persists.
- `status`: 1 success, 0 failure; the module uses 2 for "refused". The auto-upgrade loops retry every
  500 ms (`$t = 0x1f4` in `chunk-X7RXBXQZ.js`; the module's throttle is 400 ms, under it) while Ám khí reports `next === 2`, the Cung reports `status === 0`, and the Ống Tiêu reports
  `state === 2 && next === 2` on its *state* packet. A failed upgrade must therefore leave the
  mastery and `needUpgrade` flags untouched, or the auto loop stops.
- Ống Tiêu `state`: 0 none, 1 training, 2 mastery full (only 2 opens the upgrade window).

### Local formulas in `weapon.cjs` (not original data)

The table gives the numbers, not the rules, so these are this server's own balance, flagged in the
code the same way the EXP and respawn formulas are:

1. **Cung / Ống Tiêu luck**: `chance = min(10000, rate + min(luck, cap))`; a failure adds
   `max(1, gain)` luck, capped at `cap`; success resets it. Columns used — Cung `rate` / `upMin` /
   `upMax`, Ống Tiêu `realRate` / `minLucky` / `maxLucky`.
2. **Ám khí luck is count-based (INFERRED, 2026-12-11)**. The upgrade window draws
   `luckBar.set(min(luck, upMaxCnt*5), upMaxCnt*5)`, so the bar's unit is one failed attempt = 5 luck.
   The module reads `upMinCnt` / `upMaxCnt` as failure counts: no attempt succeeds before `upMinCnt`
   failures, the attempt after `upMaxCnt` failures (a full bar) always succeeds, and the attempts in
   between roll `upRate / 10000`. A failure adds 5 luck; a success resets it. The bow page says the
   same of its own bar ("May mắn đạt 2500 sẽ thành công"). Nothing from the original server confirms
   the rule; it is the reading that fits the client's bar. Example: grade 3 (`upMinCnt` 50,
   `upMaxCnt` 70) never succeeds in the first 50 tries and always by the 71st.
3. **Ám khí proc** (`weapon.fire`, called by `gameplay.cjs` `anqiProc` after every attack that lands):
   needs the ám khí switched on (`use`), level 14 and the row's `coolMs` since the last throw; rolls
   `tribLv / 10000` (the row's own trigger chance, 10% at row 1, 44% at row 28). Targets: the attacked
   one first, then the nearest monsters or hostile players within `attackDis`, up to `attackTargets`.
   Guards (2456, 2457) and training dummies are never extra targets. Damage is the client's own
   display formula `At()`: `round(atk * coef / 10000)` with the character's attack, `+1000` attack once
   op 5 is active (the client's `attrOk` text), `× 1.1` once unsealed (LOCAL, see 6). In PvP the shot
   ignores defence (`pvp.hit(..., {pure: true})`), because it is a separate weapon hit with its own
   formula. Each throw adds 1 training progress (with carry-over) and counts kills for achievements
   childKind 61 / 62.
4. **Ám khí status effects** (`HIDDEN_BUFF_RULES`, LOCAL numbers; names, icons and texts are
   `weapon.json` `buffs`): 5001 Trì slows movement ×0.7 for 4 s, 5002 Ma Mộc slows attack speed ÷1.3
   for 4 s, 5003–5006 bleed 5 / 7 / 9 / 11 % of the shot's damage per second for 5 s (S109 with the
   DOT flag 64, which the client draws with `landDot`).
5. **Cung "dùng Thần"**: 1 × Long Thú Cân (Thần) (9393) plus the row's copper for a guaranteed step.
   The table carries no cost for that button.
6. **Ám khí unseal (op 6)**: 1 × Đá Mở Khóa Ám Khí (9654), only from grade 7 (Khổng Tước Linh), as the
   captured item text says. The size of its "Cuồng Phong" bonus was never captured: LOCAL +10% ám khí
   damage.
7. **Bia Thần Kỳ (9107)**: from grade 3 up, one piece replaces the whole Bia Ám Khí cost of one
   attempt when Bia Ám Khí + Nguyên liệu cao cấp are short (LOCAL reading of the captured item text).
   The panel only counts `upGoodsId + 9298` when it colours the cost, so it still shows red then.
8. **Arrows**: op 4 moves the whole bag stack of that arrow id into the quiver slot and op 5 returns
   it; the original per-shot consumption is not captured.

### Material sources

Every material and weapon item now exists in the catalog (`9104`, `9105`, `9107`, `9141`, `9142`,
`9298`, `9393`, `9654`, the arrows, bí kíp, bow and flute items). Where they come from is LOCAL:
`server/data/items/drop-rules.json` drops Đá Ám Khí (9105) from level-14 monsters, Bia Ám Khí (9104) from
level 30, and Bia Thần Kỳ (9107, level 40) and Đá Mở Khóa Ám Khí (9654, level 70) from bosses only.
No original drop table was captured.

## Progression (S781 `level` / `levelMax`, the "Nâng cấp" button)

The 28 ám khí rows are 7 grades × 4 rows; the name changes with the grade. Read from the panel
(`chunk-X7RXBXQZ.js`, class `Bt` `renderLevel`):

- The train window shows `level / levelMax` and `progress / mastery`.
- The upgrade button is enabled only when `level === levelMax && progress === mastery && level < 28`.
- The upgrade window's "next" is `hiddenNext`: the **first row of grade + 1**, not `id + 1`.

So the server reports `level` = current row id and `levelMax` = last row id of the grade. Training
(op 3, Đá Ám Khí, 50 points each) fills a row and carries the rest into the next row of the same
grade; at the grade's last row it stops at `mastery` (the bottleneck, notice [170]). `needUpgrade`
is 1 there. Op 4 then rolls the count-based luck above and on success moves to the first row of the
next grade with progress 0.

## Server texts (notices)

The client carries only three ám khí texts of its own: the level refusal (`chunk-TSEFZ7XH` 0x32c,
"Người chơi cấp 14 trở lên mới có thể nhận được Ám Khí"), `upOk` and `attrOk`, which it prints
itself. Everything else the server says comes from the closest original source, the Võ Lâm Chi Mệnh
notice table (`resolved-data/volamcm-licensed/raw/bdb3a6e6/assets/notice-table.json`), by id:
[62] top grade, [63] training full, [65] training done, [66] copper, [67] chân khí, [68] item,
[70] ám khí acquired, [71] failed upgrade, [72] not trained to the limit, [170] bottleneck reached,
[171] row up. Refusals with no original text (op 100, not owned, throttled) get S782 status 2 and no
message.

The bow page uses the same rules. The client prints its own `upOk` ("Thăng cấp cung tiễn thành
công!") for an upgrade's status 1, so the server sends no success notice. It does print `notArrow`
("Vật phẩm này không phải cung tiễn", also notice [1747]) for an item that is not an arrow. The other
bow texts come from the notice table: [1739] no bow, [1742] top step, [66]/[67]/[68] short of copper,
chân khí or an item (also used by the flute), [1738] bag full when taking arrows out, [1463] learning
a tiễn thuật with no bow, [1465] tiễn thuật already learned, [3785] the bow step allows no more tiễn
thuật, [1466] tiễn thuật learned, and [1746] "Bạn nhận được $0" when a cung or ống tiêu item is used.
Two quiver refusals (slot already loaded, that arrow already loaded) have no original text and are
marked LOCAL. A malformed slot, an unknown tiễn thuật id or an unknown op get S786 status 2 only. A
bow item never gives a first bow, because that comes only from quest 509. With no bow it is refused
with [1739] and stays in the bag, and below level 60 it is refused with the level text.

## Hits: S109 field order

Every attack result, the ám khí shot included, is S109 in the order the client's reader
(`rulh` chunk) takes it: `u32 attacker` · `u32 target` · `i32 skill` · `i32 dmg` · `u8 flags` ·
`i32 hp` (21 bytes). Flags: 1 crit, 2 miss, 4 dead, 8 jump, 16 pure, 32 silent, 64 damage-over-time.
`server/src/combat/attack-packet.cjs` is the one writer (`writeAttack`) every sender uses.

## Integration checklist

What the coordinator has to wire up for `server/src/gameplay/equipment/weapon.cjs`.

**1. Factory deps** — `require('./weapon.cjs')({ … })`:

| dep | required | what for |
|---|---|---|
| `send` | yes | the usual `send(ws, id, fn)` |
| `save` | yes | called after every mutation |
| `onChange` | no | post-change refresh; mirror the `meridian` one (`sheet`, `self`, `inventory.snapshot`, appearance 116) |
| `inventory` | no | needs `.snapshot(ws)` and `.grant(r, id, count)`; without it, unloading a quiver slot silently drops the arrows |
| `world` | no | only to broadcast 792/793 to `world.observers(ws.entity)` |
| `roleById` | no | `id => role` for the inspect ops (780/7, 784/7, 788/6); without it those are ignored |
| `random`, `now` | no | test seams, default `Math.random` / `Date.now` |

**2. Dispatch** — chain `weapon.handle(ws, id, b)` in `gameplay.handle` next to `mounts.handle` /
`meridian.handle`; it claims only 780, 784 and 788. Call `weapon.init(r)` in `gameplay.init` after
`meridian.init` (meridian owns `r.zhenqi`, which the Ám khí upgrade spends `upZhenqi` from) and
`weapon.login(ws)` alongside `mounts.login` / `meridian.login`.

**3. `validate()` in `network/codec.cjs`** — the body size depends on the op, so one entry in `sizes`
will not do. Add:

    const weaponSizes = {
      780: { 1:1, 2:2, 3:2, 4:2, 5:1, 6:1, 7:5, 100:1 },
      784: { 1:1, 2:2, 3:2, 4:6, 5:2, 6:5, 7:5, 100:1 },
      788: { 1:1, 2:5, 3:2, 4:2, 5:2, 6:5, 100:1 },
    };
    if (weaponSizes[id]) {
      if (!b.length) throw Error("weapon length");
      const want = weaponSizes[id][b[0]];
      if (want !== undefined && b.length !== want) throw Error("weapon length");
    }

Unknown ops are deliberately left alone — the module answers them with a refusal instead of dropping
the socket. `weapon.handle` re-checks every size itself, so the two have to stay in agreement.

**4. Optional hooks**

- `weapon.bonuses(r)` → `{atk, def, hp, mp, sp, crit, attackSpeed, atkScale, defScale}` straight from
  the equipped bow/flute rows; add it to `gameplay.stats()` the way `meridian.add(r)` is added.
  `atkScale` / `defScale` are percentages in the table and are left for the caller to apply.
- `weapon.use(ws, item)` claims the bow and flute items (`114x01`, `118x01`) and grants the weapon;
  chain it from the inventory item-use path like `useMount`.
- `weapon.grant(r, 'hidden'|'bow'|'xiao', id)` is the pure grant the admin panel uses;
  `weapon.questDone(ws, taskId)` (wired to `tasks.cjs` `onComplete`) is the quest 508 / 509 reward.
- `weapon.fire(ws, {atk, primary, others})` rolls the Ám khí proc, sends S792 and returns
  `{row, skill, damage, targets, buffs}` for the caller to apply (`gameplay.cjs` `anqiProc`);
  `weapon.bowFire(ws, {kind, skill, x, y, target})` just sends S793. Neither touches HP on its own.

**5. Admin panel fields** (`admin/actions.cjs`, each `{run, live}`, errors via `AdminError`)

- `role.weapon.hidden` — `id` (1–28, `weapon.json` `hidden`), `progress` (0–`mastery`), `luck`,
  `use`, `attr`, `unsealed`.
- `role.weapon.bow` — `id` (1–8), `lucky`, `use`, `visible`, `books` (subset of 57001–57007, at most
  `bow[id].maxSkill`), `slots` (exactly two `{item, count}`, `item` one of the 18 arrow ids or 0).
- `role.weapon.xiao` — `id` (1–28, `weapon.json` `dongxiao`), `progress` (0–`mastery`), `luck`,
  `use`, `visible`.

After an edit the `live` half should re-send the states: `weapon.state(ws)` sends S795, S794 and all
three state packets in one go.

## Quest gates (since 2026-12-11: as in the original)

The captured table says the first ám khí comes from a quest (`hidden[].method`:
"Nhiệm vụ ở [Trưởng Lão] nhận được"), and the panel's tips name a level-14 and a level-60 side quest.
The publisher catalog (`server/data/quests/tasks.json`) has both at Trưởng Lão (NPC 1724, Tương Dương):
**508 "Sát thủ bóng tối"** (level 14) and **509 "Thần Tiễn Xạ Nhật"** (level 60), each with an empty
reward list because the reward is the weapon. Handing 508 in grants ám khí 1 (Kim Tiền Tiêu),
switched on, with notice [70]; 509 grants bow 1 (Long Thiệt Cung). A completed quest found at login
is rewarded once. Until then S781 / S785 report "not owned" and the panel shows its original text.
The earlier level grant and the client text patches are gone (`docs/FEATURE-UNLOCKS.md`).

Characters who already own a weapon keep it, and the quest does not replace it. Each part records
`questDone` once handled, so an admin removal is not overruled at the next login. The admin panel's
`weapon` action grants, edits or removes ám khí and bow directly.

The **level gates stay**: ám khí 14, cung 60, ống tiêu 68. Op 100 (the page's GM-only "Thử nghiệm"
button) is refused on all three tabs; there is no GM session on the game socket.

Better bows and the flutes are still acquired by using their own items, as in the original.
