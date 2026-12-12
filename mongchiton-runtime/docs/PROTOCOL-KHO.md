# Kho đồ: item and money storage

Decoded from client build `7c1bebf98598`: ids and constants in `chunk-E7EFUOWM.js`, the store `sy`, the
window `oy` and the `depot` plugin in `main.js`. Server: `server/src/gameplay/items/depot.cjs`.

## How it opens

- **Thủ Khố** in Tương Dương (NPC 1080 Lý Thủ Tài and 1732): their S 320 menu has a row with function
  `8`, the client's own storage function. `merchants.cjs` writes the row.
- **"Tiền Trang Chi Mộng"** in the event bar (S 1190 feature 2221). LOCAL: this build has no panel
  behind the button, so `client-files/client-patches.cjs` makes it emit the client's `depot:open`. With
  `CLIENT_PATCHES=0` the click shows "Hệ thống chưa hỗ trợ tính năng này!"; the NPCs still work.

## Packets

| id | packet | body |
|---|---|---|
| C 1480 | Open | empty |
| C 1481 | Move | `i16 from`, `u8 to` (2 bag, 3 storage), `i16 slot` (0 = first free) |
| C 1482 | Sort | empty |
| C 1483 | Expand | empty |
| C 1484 | Copper | `u8 op` (1 save, 2 take), `f64 amount` |
| C 1485 | Mount | `i32 id`, `u8 op` (2 take, 3 save) |
| C 1486 / 1487 | MountExpand / MountList | empty |
| C 262 / 263 | the bag's destroy / split | with a storage slot |
| S 1470 | State | `u8 pages, u8 maxPages, f64 copper, i32 costItem, i32 costCount, u8 mountSlots, u8 mountMax, i32 mountCostItem, i32 mountCostCount` |
| S 1471 | List | `u8 flags` (1 = clear first), `u16 n × item record` (as in S 241) |
| S 1472 / 1473 | Update / Remove | `u16 n × item record` / `u16 n × i16 slot` (not sent; every change resends the list) |
| S 1474 | Mounts | `u8 n × mount`, `u8 n × { mount, u8 state }` |

Storage slots are `1000 + page × 30 + index`, 30 per page. The window opens when State arrives, so List
is sent first.

## Rules

- State is `role.depot = { pages, copper, slots }`, saved with the character. It belongs to one
  character, not to the account.
- Items move as whole instances. Plain stacks merge up to the stack limit; an item with its own state
  (stars, gems, durability) keeps its slot. A full storage or bag refuses and moves nothing.
- LOCAL: 1 page at the start, up to 10, like the bag. Each new page costs charms taken from the bag,
  per `server/data/items/page-expansion.json` (by default 1013 Bùa Mở Rương for pages 2-7, 9249
  Bùa Mở Rương-Cao for 8-10, more for each later page). State's `costItem`/`costCount` carry the next
  page's cost (0/0 once full); the bag's costs go in S 1441 at login. The old free local charm 900013
  no longer opens anything.
- Mount storage is not implemented: the list is empty and saving a mount is refused with a notice.
