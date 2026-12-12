# Ghép NL & bí kíp: fragment combining at Lôi Đại Thiết

Decoded from client build `7c1bebf98598`, readable copy: the window tab `CanvasView` in
`main/075-canvas-view.js`, the gems store `vk` and the tab wiring in `main/076-build-flag-marks.js`,
packet ids and constants in `equipment/compose-labels.js`, and the function routing in
`main/074-card-view.js`. Server: `server/src/gameplay/items/fragment-merge.cjs`, balance in
`server/data/items/fragment-merge.json`.

## How it opens

**Lôi Đại Thiết** (NPC 1708, nickname "Ghép", Tương Dương at 26,97) has an S 320 menu row with
function `5`, the client's `Synth` function (`equipment/equipment-packets.js`). `merchants.cjs` writes
the row, and its name "Ghép nguyên liệu & bí kíp" is LOCAL. The client opens its "Vật phẩm ghép"
window, and the **"Ghép NL&bí kíp"** tab is the fragment combiner. The window's other tabs (equipment
advance, the experience-box tab) are not served yet.

## Packets

| id | packet | body |
|---|---|---|
| C 2202 | MergeInfo | `u8 op`, `i16 slot`, `i32 itemId` (7 B) |
| C 2203 | Merge | `i16 slot`, `i32 itemId`, `u8 lucky` (7 B) |
| S 2213 | MergeInfo | `u8 op`, `i16 slot`, `i32 itemId`, `i32 price`, `i32 rate`, `u8 merge`, `u8 failed`, `i32 reward` |
| S 721 | Bar | `u8 op`, `i32 ms` (the equipment store's progress bar) |
| S 722 | Result | `u8 op`, `u8 ok`, `i16 slot` (the equipment store's shared result) |

- The tab sends C 2202 when an item is placed. It sends op `6` (`MergeBook`) for a kind-9 item and op
  `17` (`MergeArrow`) for a kind-28 item. Any other item gets the client's own notice and no packet.
- The client keeps S 2213 only when `op`, `slot` and `itemId` match what it placed. It shows `price`
  as the chân khí cost and `rate` as a percent, plus 3 per Đá May Mắn, capped at 100. `reward` is the
  item it shows as the result. `failed` is the number of sub pieces: the start button needs
  `failed + 1` of the item in the bag. The client does not read `merge`; the server sends 1.
- The client checks its own chân khí (S 751) against `price` before it sends C 2203. It then covers
  the window until S 722 arrives with op 6. Unpatched, it sends C 2202 again for the same slot after a
  success, which is how "Ghép SL lớn" (batch) keeps going, and it stops the batch at a failure.
- **Loading animation:** when an attempt can start, the server first sends S 721 with op 6 and
  `waitMs` (LOCAL, 1500 ms). The client shows its "Đang ghép nguyên liệu…" bar filling for that long,
  and treats the window as busy until the result, or until `ms` + 3 s. The server rolls and sends
  S 722 only when the bar ends. Nothing is decided or spent before then: leaving mid-bar costs
  nothing, the bag is checked again at the end, and another C 2203 during the bar is ignored. The
  bar logic is `gameplay/equipment/progress-bar.cjs`, shared with the forge (PROTOCOL-REN-TRANG-BI).
- The server answers every C 2203 with S 722. A refused attempt (nothing rolled, nothing spent) gets
  `ok = 0` and `slot = -1` at once, without the bar. A failed roll gets `ok = 0` and the real slot.
  The unpatched client ignores the slot; the batch patch below reads it.

## Rules

- **Which fragments, and what they make, is original data.** Every kind-9 item whose publisher
  description names Lôi Đại Thiết (`resolved-data/publisher/goods.json`) makes the item with its id
  minus 100. Example: 52101 Mảnh Hấp Tinh Đại Pháp makes 52001 Hấp Tinh Đại Pháp. There are 77
  recipes, and every result exists in the catalog as kind 5.
- LOCAL, the operator's rules (`server/data/items/fragment-merge.json`):
  - Every recipe takes **3 pieces**. The fragment descriptions in the client still say 2, 3, 5, 7 or
    8 ("Thu thập đủ N mảnh"); the server ignores that count.
  - **Success** spends the 3 pieces and gives one result item. **Failure** loses **2 pieces** and
    keeps the third. This replaces the tab's help text ("Ghép thất bại sẽ chỉ nhận lại nguyên liệu
    phụ"). Chân khí and Đá May Mắn are spent either way.
  - Rate and chân khí depend on the result's group, its id / 1000. Tâm pháp books succeed less often
    than mount skill books:

    | group | ids | rate | chân khí |
    |---|---|---|---|
    | Sách kỹ năng thú cưỡi | 54xxx, 55xxx (34) | 50 % | 200 |
    | Bí kíp võ công | 52xxx (9) | 40 % | 300 |
    | Trận pháp | 56xxx (8) | 35 % | 400 |
    | Tâm pháp | 53xxx (26) | 30 % | 400 |

- Đá May Mắn (1011) adds 3 percentage points each, at most 9, and never more than the bag holds (the
  client picker offers 1-9).
- A refused attempt spends nothing and sends a notice. The reasons: the slot doesn't hold the item,
  the item is not a fragment, fewer than 3 pieces, too little chân khí, or no bag room for the result.
- S 2213 sends `failed = 2`, so the start button asks for 3 pieces. The tab's sub slot shows 2.
- **Client patch `merge-piece-count`** (LOCAL, `client-files/client-patches.cjs`): the material slot
  drew its piece with a fixed count of 1. It now shows `failed + 1`, the 3 pieces an attempt needs.
  The patch applies to the readable client, which is served by default. With `CLIENT_READABLE=0` the
  slot shows the client's original count, because the obfuscated chunk encodes those property names.
- **Client patches `merge-batch-slot` and `merge-batch-continue`** (LOCAL, the operator's rule,
  readable only): "Ghép SL lớn" keeps combining after a failure and stops at the first success. The
  tab's result listener passes the S 722 slot to `onResult`. `onResult` ends the batch on a success
  or on a refusal (slot −1), so a refused attempt can never loop. After any roll it places the piece
  again, which asks for fresh info. During a batch that starts the next attempt; the client's own
  checks end it when fewer than 3 pieces or too little chân khí remain. The server sends the new bag
  and chân khí (S 751) before S 722, so those checks see the spent amounts.
- Not served: op 17 (arrow materials, kind 28). Placing one gets the "not a material" notice.

## Tests

`server/tests/items/fragment-merge.test.cjs` covers the recipe table and groups, S 2213, the progress
bar and its delayed result, success, failure, Đá May Mắn, every refusal, the codec sizes, the NPC row, the client patches (the batch rule run against a stand-in tab), and one full combine
over the wire.
