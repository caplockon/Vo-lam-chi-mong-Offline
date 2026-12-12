// Rèn trang bị packet ids, operation codes, body sizes and the rules table.

const cfg = require('../../../../data/equipment/equip-upgrade.json');

// Equip packet family (chunk-XO7GRDPU `e`), shared with tuteng.cjs (engrave op 14).
const C_INFO = 700; // u8 op · i16 slot · i32 extra
const C_STRENGTHEN = 701; // i16 slot · i32 material · u8 extra(lucky count)
const C_RESTAR = 702; // i16 slot · i32 itemId · u8 lucky count (the store's start(), as strengthen)
const C_REROLL = 703; // i16 slot · i32 material · u8 extra
const C_INNATE = 704; // i16 slot · i32 itemId (main.js innate(): 6 B, no extra byte)
const C_AGREE = 708; // u8 op · i16 slot · u8 yes
const C_GEM_INLAY = 710; // i16 slot · i32 equipId · i16 gem bag slot · i32 gem item id (gemInlay(): 12 B)
const C_GEM_REMOVE = 711; // i16 slot · i32 equipId · u8 socket
const C_GEM_MERGE = 709; // i16 slot · i32 gem itemId · u8 all (gemMerge(): 7 B), served by gem-merge.cjs
const C_ASCEND = 717; // i32 itemId · i16 slot · i32 material (main.js ascend(): 10 B, slot second)
const S_INFO = 720; // u8 op · i16 slot · i32 itemId · i32 rate · i32 cost · i32 material · i32 count · i32 reward · i32 extra
const S_RESULT = 722; // u8 op · u8 ok · i16 slot
const S_CONFIRM = 723; // u8 op · i16 slot · old · fresh (each: u8 n · n×(u8 type, i32 val, i32 max))

// op numbers (chunk-XO7GRDPU `r`).
const OP_STRENGTHEN = cfg.strengthen.op; // 1
const OP_RESTAR = cfg.restar.op; // 2
const OP_REROLL = cfg.reroll.op; // 3
const OP_INNATE = cfg.innate.op; // 15
const OP_ASCEND = cfg.ascend.op; // 17
const OP_GEM_INLAY = 11; // chunk-XO7GRDPU r.GemInlay

// Body sizes from the client writers (main.js store: start() i16,i32,u8 = 7; innate() i16,i32 = 6;
// gemInlay() i16,i32,i16,i32 = 12; gemRemove() i16,i32,u8 = 7; gemMerge() i16,i32,u8 = 7;
// ascend() i32,i16,i32 = 10), checked in
// both the readable and the obfuscated build 7c1bebf98598 main.js.
const SIZES = {
  [C_STRENGTHEN]: 7,
  [C_RESTAR]: 7,
  [C_REROLL]: 7,
  [C_INNATE]: 6,
  [C_GEM_INLAY]: 12,
  [C_GEM_REMOVE]: 7,
  [C_GEM_MERGE]: 7,
  [C_ASCEND]: 10,
  // C_INFO (700) and C_AGREE (708) are already registered by the Đồ Đằng block in codec.cjs.
};

module.exports = {
  cfg,
  C_INFO,
  C_STRENGTHEN,
  C_RESTAR,
  C_REROLL,
  C_INNATE,
  C_AGREE,
  C_GEM_INLAY,
  C_GEM_REMOVE,
  C_GEM_MERGE,
  C_ASCEND,
  S_INFO,
  S_RESULT,
  S_CONFIRM,
  OP_STRENGTHEN,
  OP_RESTAR,
  OP_REROLL,
  OP_INNATE,
  OP_ASCEND,
  OP_GEM_INLAY,
  SIZES,
};
