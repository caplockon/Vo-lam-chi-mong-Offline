# Item stats: the read-only definition capture

## Why it exists

The publisher's `goods.json` (docs/PUBLISHER-DATA.md) has every item id, name, icon, level and sect,
but its dump was **zeroed**: all 4492 rows carry 0 in every stat column (attack, defence, crit, dodge,
hp, mp, sp, attack speed, move speed) and no `optMax`. Only the 8 level-1 pieces of `task-items.json`
and the project's own client-table items (bows, Động Tiêu, wedding jades, Danh vọng) have real base
stats. Base stats matter in three places:

- the client tooltip (chunk-JDZN5XQZ `$t`) only draws the 基本属性 / Cường hóa / Thiên sinh lines for a
  stat whose base is > 0;
- combat: `inventory.bonuses()` sums the worn pieces' base stats into `stats()`;
- Cường hóa: `equip-upgrade.cjs starBonus()` grants `trunc(base × stars × 0.291)` per stat, the
  tooltip's own formula, so a zero base gets nothing from that formula (see below).

The original server sends the real numbers in **S240 Defs** whenever the client asks for an item it
has no definition for (**C1663 DefAsk**). That is ordinary, read-only client traffic: the client sends it
every time a shop, bag, chat link or drop shows an unknown item. The tooling below lets the operator
collect those answers with their own account and feed them into this server.

**This repository never contacts the original game.** The operator runs the helper in their own
browser, in their own logged-in tab; the importer only reads the file the helper downloaded.

## Pieces

| File | What it does |
| --- | --- |
| `server/scripts/items/capture-item-defs.browser.js` | Pasted into the DevTools console of the operator's own tab of the original game. Sends only C1663 DefAsk, records S240/S1442 answers, downloads JSON. |
| `server/scripts/items/import-item-defs.cjs` | `ids` / `bundle` (fills the helper's id list) / `import` (validate + merge) / `report` (coverage). |
| `server/src/catalog/item-def-wire.cjs` | Strict S240 / S1442 readers and the C1663 writer (client build `7c1bebf98598` layout). |
| `server/src/catalog/captured-items.cjs` | Loads `resolved-data/captured/item-defs.json`; a missing or malformed file disables the layer. |
| `resolved-data/captured/item-defs.json` | The imported definitions (`items[]`, S240 fields + `optMax` + optional `grade`/`quality`/presets). Ships empty. |

## How the helper stays read-only and out of the game's way

- It uses the socket object the client publishes itself, `window.vlcm.socket`, and its own packet
  writer: `socket.send(0x67f, w => { w.u8(n); for (id) w.i32(id); })`, then `socket.flush()`. The packet
  id is a constant; the helper has no code path that sends anything else.
- C1663 layout (chunk-LTSCT4IL `scheduleDefAsk`): `u8 n, n × i32 id`. The client itself asks at most
  64 ids per packet (chunk-QG56HPWB `r = 0x40`), at least 150 ms apart (`g = 0x96`). The helper defaults
  to **16 ids every 1.5 s** and refuses to go faster than 2 requests per second or above 64 ids.
- Answers are read by **adding** a `message` listener to the WebSocket. Frames are `u16 length | i32 id |
  body`; it keeps every S240 (Defs, 0xf0) and S1442 (DefMore, 0x5a2) body as base64 and also parses them
  for its progress count.
- It does not wrap or replace any function, adds no key to `window.vlcm` and inserts nothing into the
  page (the download link is never attached). The client's own integrity checks (main.js `rz`/`nz`/`oz`:
  native `WebSocket`, `WebSocket.prototype.send`, timers, `Function.prototype.toString`, own `send`/
  `flush` properties on the socket, extra `window.vlcm` keys, foreign DOM nodes) look at exactly those
  things, so the helper leaves them untouched. It does define `window.__itemDefCapture` (the console API).
- An id the server does not answer is asked once more, then listed under `skipped`. Progress is saved
  in `localStorage` (`__itemDefCapture.v1`), so a reload can resume; `__itemDefCapture.clear()` wipes it.
- The downloaded file contains the client build id and the definitions, nothing about the host,
  account or character. The importer writes none of that either.

## Steps (English)

1. On your machine, in `mongchiton-runtime/`:
   `node server/scripts/items/import-item-defs.cjs bundle --out capture-paste.js`
   (default list: the 2036 equipment ids of the publisher catalog; `--zero-only` limits it to the ids
   that still have no stats here, `--all-kinds` asks for every publisher id, ~4500).
   `capture-paste.js` and the downloaded `item-def-capture-*.json` are gitignored scratch files; only
   `resolved-data/captured/item-defs.json` is meant to be committed.
2. Log in to the original game in your browser as usual and wait until your character is in the world.
3. Open DevTools (F12) → Console, paste the whole of `capture-paste.js`, press Enter, then run
   `__itemDefCapture.start()`. Leave the tab open (a background tab is fine). ~2000 ids take 3–4 minutes.
   `__itemDefCapture.status()` shows progress; `__itemDefCapture.stop()` pauses; `start()` resumes.
4. When it logs `done`, a file `item-def-capture-<date>.json` downloads (or call
   `__itemDefCapture.download()` at any time).
5. Import it: `node server/scripts/items/import-item-defs.cjs import ~/Downloads/item-def-capture-<date>.json`
   The raw frames are re-parsed strictly; if the original runs a client build whose S240 layout differs,
   every frame is refused and nothing is written. New rows win per id; `--replace` starts from empty.
6. `node server/scripts/items/import-item-defs.cjs report` shows how many equipment rows now have stats and
   from which layer. Restart the server; commit `resolved-data/captured/item-defs.json` if you want it
   in the repository.

## Catalog precedence

`inventory.cjs layerCatalog()` builds the served catalog in three layers, highest first:

1. **captured** (`resolved-data/captured/item-defs.json`): the original server's own S240 rows. They win
   field by field, zeros included (a captured 0 is real). Two guards: an `icon`/`iconBig`/`model` of 0
   keeps a known one (0 would draw nothing), and the project's LOCAL drug behaviour (`drugType`) stays.
2. **publisher** (`goods.json` + `task-items.json`): wins over the project's own fields, **except** that a
   0 / `''` / missing value in a stat, `icon`, `iconBig`, `model`, `desc` or `optMax` field never
   overwrites a real value the project holds. Before this rule the merge wiped 51 definitions
   (bows 114101-114801, Động Tiêu 118101-118701, wedding jades 60100-60802, the 12 Danh vọng pieces) and
   the icons of the 15 bows/flutes.
3. **project** (`original-mall.json`, `original-items.json`, module catalogs, local items).

The project's LOCAL items (`localDefs`: 900xxx, 1209, 2011, 2012, the VIP set) are never overridden.

## Cường hóa uses the base stats

`equip-upgrade.cjs starBonus(d, level)`: when the definition has any base stat > 0, each positive stat
gains `trunc(base × level × 0.291)`, the client tooltip's formula, so the tooltip and combat agree.
A definition whose base stats are all 0 (not captured yet) keeps the LOCAL curves of
`server/data/equipment/equip-upgrade.json` by slot: weapons (1-2) the attack track, clothing (3-6) the defence
track, every piece the HP track. Thiên sinh, Thăng cấp, opts and gems are unchanged (LOCAL).

## Bows and Động Tiêu

The original S240 marks bows (114101-114801) and Động Tiêu (118101-118701) as kind 2, position 19 (弓).
The client's `activate()` therefore sends **C261 equip** for them, not C260 use. The server keeps the
original kind/position and routes that C261 to `weapon.use()` (grant/upgrade on the weapon panel, the
item is consumed), exactly as C260 already did; they are never worn into slot 19, and
`equip-upgrade wearable()` and the admin sets leave them out.

---

## Hướng dẫn nhanh (tiếng Việt)

Mục đích: lấy chỉ số gốc (công, thủ, bạo, né, sinh lực…) của ~2000 trang bị từ máy chủ gốc, bằng chính
tài khoản của bạn, **chỉ đọc**. Công cụ chỉ gửi gói "hỏi định nghĩa vật phẩm" (C1663) — đúng gói mà game
tự gửi mỗi khi gặp vật phẩm lạ — không di chuyển, không mua bán, không chat, không dùng đồ.

1. Trong thư mục `mongchiton-runtime/`, chạy:
   `node server/scripts/items/import-item-defs.cjs bundle --out capture-paste.js`
   (file `capture-paste.js` và file `item-def-capture-*.json` tải về đã nằm trong `.gitignore`, không bị commit.)
2. Đăng nhập game gốc bằng trình duyệt như bình thường, chờ nhân vật vào bản đồ.
3. Bấm F12 → tab **Console**, dán toàn bộ nội dung file `capture-paste.js`, nhấn Enter, rồi gõ
   `__itemDefCapture.start()` và Enter. Để nguyên tab (chạy nền được). Khoảng 3–4 phút cho ~2000 món;
   tốc độ mặc định 16 mã mỗi 1,5 giây, không bao giờ quá 2 yêu cầu mỗi giây.
   - Xem tiến độ: `__itemDefCapture.status()` · Tạm dừng: `__itemDefCapture.stop()` · Chạy tiếp: `__itemDefCapture.start()`
4. Khi Console báo `done`, trình duyệt tải về file `item-def-capture-<ngày>.json`
   (muốn tải sớm: `__itemDefCapture.download()`).
5. Nhập vào server: `node server/scripts/items/import-item-defs.cjs import <đường-dẫn-file-vừa-tải>`
   rồi kiểm tra: `node server/scripts/items/import-item-defs.cjs report`. Khởi động lại server là chỉ số mới có
   hiệu lực (tooltip, chiến đấu, cường hóa).

Lưu ý: file tải về không chứa tên máy chủ, tài khoản hay nhân vật. Nếu game gốc đã đổi định dạng gói
S240 (bản client khác `7c1bebf98598`), lệnh `import` sẽ từ chối toàn bộ và không ghi gì.
