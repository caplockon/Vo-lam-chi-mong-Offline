import "./036-part.js";
import { a as readRecord, f as getSrc, g as RootView } from "../items/item-tip-data.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS114 } from "../ui-kit/text-format.js";
import { s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { ab } from "./036-part.js";
var Sj = Object.freeze([]);
var STAND3 = "stand";
var onLost3 = 25;
var VALUE_208 = 20;
var VALUE_212 = 2;
var VALUE_30 = 30;
var VALUE_113 = 1;
var EID10160 = "eid10160";
var VALUE_60001 = 60001;
var VALUE_60007 = 60007;
var VALUE_30007 = 3000;
var cb = class {
  constructor(scene, avatars, renderer, store) {
    this.scene = scene;
    this.avatars = avatars;
    this.renderer = renderer;
    this.store = store;
    this.rings = new Map();
    this.icons = new Map();
    this.blank = this.loadImage(getSrc7(LABELS122.UI, "ui.item.0"));
    this.flash = { res: null, bornAt: 0, startAt: 0, time: 0, frames: 0 };
    if (typeof renderer.onRestored == "function") {
      renderer.onRestored(() => this.restoreTextures());
    }
  }
  restoreTextures() {
    this.remake(this.blank);
    for (let icon of this.icons.values()) {
      this.remake(icon);
    }
  }
  remake(blank) {
    if (!(!blank.img || !blank.tex)) {
      try {
        blank.tex = this.renderer.createTexture(blank.img, { smooth: true });
      } catch {
        blank.tex = null;
        blank.failed = true;
      }
    }
  }
  loadImage(src) {
    let record = { img: null, tex: null, failed: false };
    if (typeof Image != "function") {
      record.failed = true;
      return record;
    }
    let image = new Image();
    record.img = image;
    image.onload = () => {
      try {
        record.tex = this.renderer.createTexture(image, { smooth: true });
      } catch {
        record.failed = true;
      }
    };
    image.onerror = () => {
      record.failed = true;
    };
    image.src = src;
    return record;
  }
  track(al1, al2) {
    if (al1.effect > 0) {
      let ring = this.rings.get(al1.effect);
      if (al2) {
        if (!ring) {
          ring = {
            res: this.avatars.acquire("effect", "eid" + al1.effect, onLost3),
            refs: 0,
            time: 0,
            frames: 0,
          };
          this.rings.set(al1.effect, ring);
        }
        ring.refs++;
      } else {
        if (ring && --ring.refs <= 0) {
          this.avatars.release(ring.res);
          this.rings.delete(al1.effect);
        }
      }
    }
    if (al2 && (al1.flags & 2) !== 0 && al1.icon > 0 && !this.icons.has(al1.icon)) {
      this.icons.set(al1.icon, this.loadImage(getSrc(al1.icon)));
    }
  }
  selfGained(record, bornAt) {
    if (record.id < VALUE_60001 || record.id > VALUE_60007) {
      return;
    }
    let flash = this.flash;
    if (flash.res) {
      this.avatars.release(flash.res);
    }
    flash.res = this.avatars.acquire("effect", EID10160, onLost3);
    flash.bornAt = bornAt;
    flash.startAt = 0;
    flash.frames = 0;
  }
  drawGround(al1, al2) {
    if (this.rings.size === 0 || this.scene.fxLevel === 0) {
      return;
    }
    let ents = this.store.ents,
      visible = this.scene.visible,
      hideMask = this.scene.hideMask;
    for (let index = 0; index < visible.length; index++) {
      let al7 = visible[index],
        ent = ents.get(al7.id);
      if (!ent || al7.dead || al7.alpha < 1 || (hideMask && (hideMask(al7) & VALUE_113) !== 0)) {
        continue;
      }
      let list = ent.list;
      for (let index = 0; index < list.length; index++) {
        let effect = list[index].effect;
        if (effect <= 0) {
          continue;
        }
        let ring = this.rings.get(effect);
        if (!ring || !ring.res.ready) {
          continue;
        }
        if (ring.frames === 0) {
          let ale = ring.res.status(STAND3);
          if (!ale) {
            continue;
          }
          ring.time = Math.max(ale.time, 16);
          ring.frames = ale.frames;
        }
        let ald = ring.res.frame(STAND3, 0, Math.floor(al2 / ring.time) % ring.frames);
        if (ald && ald.tex) {
          al1.draw(
            ald.tex,
            ald.sx,
            ald.sy,
            ald.w,
            ald.h,
            Math.round(al7.px) - ald.tx,
            Math.round(al7.py - (al7.lift || 0)) - ald.ty,
            ald.w,
            ald.h,
            1,
            ald.flip,
            0,
            16777215,
          );
        }
      }
    }
  }
  drawOver(al1, startAt) {
    this.drawFlash(al1, startAt);
  }
  drawHead(al1, al2) {
    let ent = this.store.ents.get(al2.id),
      hideMask = this.scene.hideMask;
    if (!ent || al2.dead || al2.alpha < 1 || (hideMask && (hideMask(al2) & VALUE_113) !== 0)) {
      return;
    }
    let list = ent.list,
      al6 = 0;
    for (let index = 0; index < list.length; index++) {
      if ((list[index].flags & 2) !== 0) {
        al6++;
      }
    }
    if (al6 === 0) {
      return;
    }
    let al7 = Math.round(al2.px - (al6 * (VALUE_208 + VALUE_212) - VALUE_212) / 2),
      al8 = Math.round(al2.py - (al2.lift || 0)) - VALUE_30;
    for (let index = 0; index < list.length; index++) {
      let alb = list[index];
      if ((alb.flags & 2) === 0) {
        continue;
      }
      let icon = this.icons.get(alb.icon),
        tex = icon && icon.tex ? icon.tex : this.blank.tex;
      if (tex) {
        al1.draw(
          tex,
          0,
          0,
          tex.width,
          tex.height,
          al7,
          al8,
          VALUE_208,
          VALUE_208,
          1,
          false,
          0,
          16777215,
        );
      }
      al7 += VALUE_208 + VALUE_212;
    }
  }
  drawFlash(al1, startAt) {
    let flash = this.flash;
    if (!flash.res) {
      return;
    }
    let main = this.scene.main;
    if (!main || flash.res.failed || (!flash.res.ready && startAt - flash.bornAt > VALUE_30007)) {
      this.avatars.release(flash.res);
      flash.res = null;
      return;
    }
    if (!flash.res.ready) {
      return;
    }
    if (flash.frames === 0) {
      let al7 = flash.res.status(STAND3);
      if (!al7) {
        this.avatars.release(flash.res);
        flash.res = null;
        return;
      }
      flash.time = Math.max(al7.time, 16);
      flash.frames = al7.frames;
      flash.startAt = startAt;
    }
    let al5 = Math.floor((startAt - flash.startAt) / flash.time);
    if (al5 >= flash.frames) {
      this.avatars.release(flash.res);
      flash.res = null;
      return;
    }
    if (this.scene.fxLevel === 0) {
      return;
    }
    let al6 = flash.res.frame(STAND3, 0, al5);
    if (al6 && al6.tex) {
      al1.draw(
        al6.tex,
        al6.sx,
        al6.sy,
        al6.w,
        al6.h,
        Math.round(main.px) - al6.tx,
        Math.round(main.py) - al6.ty,
        al6.w,
        al6.h,
        1,
        al6.flip,
        0,
        16777215,
      );
    }
  }
};
var VALUE_1006 = 100;
var VALUE_5004 = 500;
var VALUE_4003 = 400;
a97({
  name: "buff",
  init(al1) {
    al1.addStyle("css/buff.css");
    let { game, scene, socket, bus } = al1,
      buffStore = new ab(),
      al7 = new cb(scene, al1.avatars, al1.renderer, buffStore),
      buffBar = new RootView(al1.ui, buffStore);
    game.buffBar = buffBar;
    game.buffStore = buffStore;
    buffStore.onChange = (ald, ale, alf) => al7.track(ale, alf);
    if (game.self) {
      buffStore.selfId = game.self.id;
    }
    bus.on("self:info", ({ id }) => {
      buffStore.selfId = id;
      buffStore.reask();
    });
    function al9() {
      let controlled = buffStore.controlled(buffStore.selfId);
      if (controlled && !game.controlled) {
        game.route = null;
        game.keyWalking = false;
        game.autoAttack = false;
        if (scene.main && scene.main.moving) {
          scene.main.stop();
        }
      }
      game.controlled = controlled;
      game.inDrink = buffStore.inDrink(buffStore.selfId);
      let blind = buffStore.blinded(buffStore.selfId);
      if (typeof scene.setBlind == "function") {
        scene.setBlind(blind ? 1 : 0);
      }
      if (blind && !game.blind && typeof game.setTarget == "function") {
        game.setTarget(null);
      }
      game.blind = blind;
    }
    socket.on(610, (reader) => {
      let now = performance.now();
      for (let alf = reader.u16(); alf > 0 && !reader.bad; alf--) {
        let alg = reader.u32(),
          records = [];
        for (let ali = reader.u8(); ali > 0 && !reader.bad; ali--) {
          records.push(readRecord(reader, now));
        }
        if (!reader.bad) {
          buffStore.setList(alg, records, scene.chars.get(alg) || null);
        }
      }
      al9();
    });
    socket.on(611, (reader) => {
      let now = performance.now(),
        alf = reader.u32(),
        record = readRecord(reader, now);
      if (reader.bad) {
        return;
      }
      if (buffStore.add(alf, record, scene.chars.get(alf) || null) && alf === buffStore.selfId) {
        al7.selfGained(record, now);
      }
      al9();
    });
    socket.on(612, (reader) => {
      let ale = reader.u32(),
        alf = reader.i32();
      reader.u8();
      if (!reader.bad) {
        buffStore.remove(ale, alf);
        al9();
      }
    });
    socket.on(613, (reader) => {
      for (let ale = reader.u8(); ale > 0 && !reader.bad; ale--) {
        let alf = reader.i32(),
          icon = reader.i32(),
          name = reader.str(),
          desc = reader.str();
        if (!reader.bad && name) {
          buffStore.setText(alf, icon, name, desc);
        }
      }
    });
    socket.on(615, (reader) => {
      let ale = reader.i32(),
        note = reader.str();
      if (!reader.bad) {
        buffStore.setNote(ale, note);
      }
    });
    socket.on(614, (reader) => {
      let ale = reader.u16(),
        main = scene.main;
      if (!reader.bad && ale > 0 && main) {
        main.baseSpeed = ale;
        main.speed = ale;
      }
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress <= 0.05) {
        buffStore.clear();
        al9();
      }
    });
    let ala = 0,
      alb = 0,
      alc = 0;
    scene.hooks.update.push((ald) => {
      if (ald >= alb) {
        alb = ald + VALUE_5004;
        for (let [first, second] of buffStore.ents) {
          let char = scene.chars.get(first);
          if (
            (!char || (second.char && second.char !== char)) &&
            (first !== buffStore.selfId || !char)
          ) {
            buffStore.drop(first);
          } else {
            second.char = char;
          }
        }
        al9();
      }
      if (ald >= ala) {
        ala = ald + VALUE_1006;
        buffBar.tick(ald);
      }
      if (ald >= alc && buffStore.queue.length > 0) {
        alc = ald + VALUE_4003;
        let alh = buffStore.takeAsk();
        socket.send(630, (writer) => {
          writer.u8(alh.length);
          for (let alj of alh) {
            writer.i32(alj);
          }
        });
      }
    });
    scene.hooks.drawGround.push((ald, ale) => al7.drawGround(ald, ale));
    scene.hooks.drawOver.push((ald, startAt) => al7.drawOver(ald, startAt));
    (scene.hooks.drawHead || (scene.hooks.drawHead = [])).push((ald, ale, alf) =>
      al7.drawHead(ald, alf),
    );
  },
});
var LABELS19 = Object.freeze({
  "【装备修理】": "[Sửa trang bị]",
  前往修理: "Sửa đồ",
  "【包裹满了】": "[Túi đã đầy]",
  打开包裹: "Mở túi",
  "【药品短缺】": "[Thiếu dược phẩm]",
  前往药店买药: "Mua thuốc",
  "【真气修炼已满】": "[Chân khí đã đầy]",
  经脉冲穴: "Xung mạch",
  提升武功: "Tăng võ công",
  佩戴物品: "Sử dụng",
  "【拾取物品】": "[Nhặt vật phẩm]",
  确定: "Đồng ý",
  "【跨服收益】": "[Lợi ích]",
  打开领取面板: "Mở giao diện nhận",
  "【暗器修炼已达到瓶颈】": "[Ám khí đã đạt giới hạn]",
  尝试突破瓶颈: "Thử nâng cấp",
  "【第一件暗器】": "[Ám khí đầu tiên]",
  打开暗器面板: "Mở bảng ám khí",
  "ImageLeadCanvas#以上装备没有耐久度了":
    "<textformat leading='6'><font color='$0'>Trang bị không còn độ bền.<br>Không thể tiếp tục hỗ trợ điểm thuộc tính<br>Hãy mau đến tiệm trang bị để sửa</font></textformat>",
  "ImageLeadCanvas#您的包裹满了":
    "<textformat leading='6'><font color='$0'>Túi bạn đã đầy,<br>không thể chứa thêm.<br><font color='$1'>Nhấn B mở túi</font><br>Kiến nghị:<br>1. Hủy bỏ vật phẩm không cần thiết<br>2. Sắp xếp lại túi.<br>3. Mở rộng túi để tăng không gian<br></font></textforma",
  "ImageLeadCanvas#您的背包中没有任何回复生命的药品":
    "<textformat leading='6'><font color='$0'>Túi bạn không có</font><font color='$1'>vật phẩm hồi sinh lực</font><font color='$2'>.</font><br>\"<font color='$3'>Để an toàn hãy mua thêm ít thuốc</font></textformat>",
  "ImageLeadCanvas#您的背包中没有任何回复内力的药品":
    "<textformat leading='6'><font color='$0'>Túi bạn không có</font><font color='$1'>vật phẩm hồi nội lực</font><font color='$2'>.</font><br>\"<font color='$3'>Để an toàn hãy mua thêm ít thuốc</font></textformat>",
  "ImageLeadCanvas#您的背包中没有任何回复体力的药品":
    "<textformat leading='6'><font color='$0'>Túi bạn không có</font><font color='$1'>vật phẩm hồi thể lực</font><font color='$2'>.</font><br>\"<font color='$3'>Để an toàn hãy mua thêm ít thuốc</font></textformat>",
  "ImageLeadCanvas#打坐修炼的真气已经达到上限":
    "<textformat leading='6'><font color='\"+Staticvalue_i18n.GREEN_HTML+\"'>Chân khí đã đạt tối đa<br>Hãy sử dụng hết chân khí này để tránh lãng phí<br>Cách dùng:<br>Xung Mạch, cường hóa trang bị, tăng võ công<br></font></textformat>",
  "ImageLeadCanvas#您获得了一件更好的装备":
    "<textformat leading='6'><font color='$0'>Bạn nhận được 1 trang bị tốt,<br>mang vào tăng khả năng tấn công và phòng thủ.<br>Cách trang bị:<br>Nhấn B mở túi,<br></font><font color='$1'>nhấp đôi vào vật phẩm</font><font color='$2'> để sử dụng.</font></textfo",
  "ImageLeadCanvas#看到地面上爆出的物品了吗":
    "<textformat leading='6'><font color='$0'>Bạn thấy vật phẩm xuất hiện trên mặt đất không?<br>Nhấp vào vật phẩm để nhặt.<br><br></font><font color='$1'>Nhấn [spacebar] để tăng tốc nhặt vật phẩm.</font></textformat>",
  "ImageLeadCanvas#您有跨服收益尚未领取":
    "<font color='$0'>Bạn có lợi ích liên server chưa nhận<br>Muốn nhận bây giờ chứ?</font></textformat>",
  "ImageLeadCanvas#您的暗器修炼已达到瓶颈阶段":
    "<textformat leading='6'><font color='$0'>Ám khí của bạn đã đến lúc cần nâng cấp<br>Sau giai đoạn này bạn sẽ tăng<br>năng lực chiến đấu và danh vọng</font></textformat>",
  "ImageLeadCanvas#打开人物属性面板":
    "<textformat leading='6'><font color='$0'>Mở giao diện nhân vật (C) xem ám khí<br>Lúc chiến đấu ám khí sẽ tự thi triển<br>Cấp càng cao xác suất thi triển càng lớn<br>Ám khí sẽ giúp bạn tăng sức tấn công</font></textformat>",
});
var PACKET5 = Object.freeze({ Set: 590, BugReport: 591, GuideSave: 592 });
var PACKET6 = Object.freeze({
  List: 595,
  Set: 596,
  BugReportOk: 597,
  GuideList: 598,
  GuideState: 599,
  GuideBetterEquip: 593,
  GuidePickTip: 594,
  GuideSideTask: 600,
  GuideKuafuGift: 601,
});
function readRecord191(reader) {
  return { type: reader.u8(), done: reader.u8() === 1, id: reader.u8(), count: reader.u8() };
}
var key4 = 7;
var key5 = 8;
var VALUE_94 = 9;
var VALUE_102 = 10;
var VALUE_11 = 11;
var key6 = 12;
var key7 = 16;
var key8 = 17;
var key9 = 20;
var key10 = 21;
var key11 = 30;
var KIND_2 = 2;
var KIND_3 = 3;
var VALUE_1007 = 100;
function If(id) {
  return id >= 30100 && id <= 30199
    ? 1
    : id >= 30200 && id <= 30299
      ? 2
      : id >= 30300 && id <= 30399
        ? 3
        : 0;
}
var HU = { 1: VALUE_94, 2: VALUE_102, 3: VALUE_11 };
var jj = {
  1: ["ImageLeadCanvas#您的背包中没有任何回复生命的药品", LABELS114.RED],
  2: ["ImageLeadCanvas#您的背包中没有任何回复内力的药品", LABELS114.BLUE],
  3: ["ImageLeadCanvas#您的背包中没有任何回复体力的药品", LABELS114.YELLOW],
};
var NUMBERS10 = { sceneId: 20002, npcId: 1638 };
var NUMBERS11 = { sceneId: 20002, npcId: 1639 };
var NUMBERS12 = { sceneId: 20001, npcId: 1030 };
var ID_20001 = 20001;
var duration = 1000;
var duration2 = 2000;
function sQ(al1) {
  return String(al1).replace(/<[^>]*$/, "");
}
function iQ(al1) {
  return String(al1)
    .replace(/"\+Staticvalue_i18n\.\w+\+"/g, "$$0")
    .replace("không có</font>", "không có </font>");
}
export {
  HU,
  ID_20001,
  If,
  KIND_2,
  KIND_3,
  LABELS19,
  NUMBERS10,
  NUMBERS11,
  NUMBERS12,
  PACKET5,
  PACKET6,
  Sj,
  VALUE_1007,
  duration,
  duration2,
  iQ,
  jj,
  key10,
  key11,
  key4,
  key5,
  key6,
  key7,
  key8,
  key9,
  readRecord191,
  sQ,
};
