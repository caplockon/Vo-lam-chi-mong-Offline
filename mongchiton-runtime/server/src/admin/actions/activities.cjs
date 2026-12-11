// Feast and voice state, and the newer-build panels.
const feastState = require('../../gameplay/social/feast.cjs');
const honHoanState = require('../../gameplay/newer-build/hon-hoan.cjs');
const lucLongState = require('../../gameplay/newer-build/luc-long.cjs');
const thienPhuState = require('../../gameplay/newer-build/thien-phu.cjs');
const yuanpanState = require('../../gameplay/newer-build/yuanpan.cjs');
const vanBaoState = require('../../gameplay/newer-build/van-bao.cjs');
const voiceState = require('../../gameplay/social/voice.cjs');
const { AdminError, int } = require('../input.cjs');

// Yến tiệc: make fresh the daily dine counters and clear unclaimed lì xì.
function feast(role, input) {
  const feast = feastState.init(role),
    done = [];
  if (input.resetDaily === true) {
    feast.day = '';
    feastState.init(role);
    done.push('đã làm mới lượt dùng tiệc hôm nay');
  }
  if (input.clearGifts === true) {
    feast.gifts = [];
    done.push('đã xóa lì xì chưa nhận');
  }
  if (!done.length) throw new AdminError('Không có thay đổi nào.');
  return 'Yến tiệc: ' + done.join(', ') + '.';
}

// Hồn Hoàn (newer build m-hon-hoan): set the level (broken milestones follow it) or clear the progress.
function honHoan(role, input) {
  if (input.clear === true) {
    delete role.honhoan;
    return 'Đã xóa tiến trình Hồn Hoàn.';
  }
  const soulRing = honHoanState.init(role);
  if (input.lv !== undefined) {
    const level = int(input.lv, 0, honHoanState.rules.maxLevel, 'Cấp Hồn Hoàn');
    soulRing.lv = level;
    soulRing.broken = [];
    for (
      let breakEvery = honHoanState.rules.breakEvery;
      breakEvery <= level;
      breakEvery += honHoanState.rules.breakEvery
    )
      soulRing.broken.push(breakEvery);
  }
  return `Hồn Hoàn → cấp ${soulRing.lv}.`;
}
// Lục Long (newer build m-luc-long): toggle ownership of each dragon kind.
function lucLong(role, input) {
  const sixDragons = lucLongState.init(role);
  if (input.long !== undefined) sixDragons.long = input.long === true;
  if (input.dieu !== undefined) sixDragons.dieu = input.dieu === true;
  return `Lục Long: ${sixDragons.long ? 'có' : 'không'} Lục Long, ${sixDragons.dieu ? 'có' : 'không'} Kim Phụng Điêu.`;
}
// Thiên Phú (newer build m-thien-phu): grant a talent by id, set free đoán-mệnh draws, or clear.
function thienPhu(role, input) {
  if (input.clear === true) {
    delete role.thienphu;
    return 'Đã xóa Thiên Phú.';
  }
  const talents = thienPhuState.init(role);
  if (input.grant !== undefined) {
    const id = int(input.grant, 1, 2 ** 31 - 1, 'Mã thiên phú');
    if (!thienPhuState.talentInfo(id)) throw new AdminError('Mã thiên phú không hợp lệ.');
    if (!talents.talents.some((talent) => talent.id === id))
      talents.talents.push({ id, hot: false });
  }
  if (input.free !== undefined)
    talents.free.doan = int(input.free, 0, 9999, 'Lượt đoán mệnh miễn phí');
  return `Thiên Phú: ${talents.talents.length} thiên phú, ${talents.free.doan} lượt đoán miễn phí.`;
}
// Bàn Quay (newer build m-yuanpan): reset the spin state or mark every prize as already won.
function yuanpan(role, input) {
  if (input.clear === true) {
    delete role.yuanpan;
    return 'Đã đặt lại Bàn Quay May Mắn.';
  }
  const y = yuanpanState.init(role);
  if (input.unlockAll === true) {
    for (const prize of yuanpanState.rules.wheel) y.owned[prize.itemId] = true;
  }
  return `Bàn Quay: đã nhận ${Object.keys(y.owned).length}/${yuanpanState.rules.wheel.length} phần thưởng.`;
}
// Vạn Bảo Các (newer build m-van-bao): cancel an open giám-bảo round.
function vanBao(role, input) {
  const gemBets = vanBaoState.init(role);
  if (input.clear === true) {
    gemBets.picks = [];
    gemBets.startedAt = 0;
    gemBets.revealed = false;
    return 'Đã hủy lượt giám bảo đang mở.';
  }
  return `Vạn Bảo Các: ${gemBets.picks.length} lệnh đang đặt.`;
}

// Thoại trong game: clear a character's voice-mute list (the only persistent voice role state).
function voice(role, input) {
  const voice = voiceState.init(role);
  if (input.clearMutes === true) {
    const count = voice.muted.length;
    voice.muted = [];
    return `Đã xóa danh sách chặn thoại (${count} người).`;
  }
  return `Chặn thoại: ${voice.muted.length} người. Dùng { clearMutes: true } để xóa.`;
}

module.exports = { feast, honHoan, lucLong, thienPhu, yuanpan, vanBao, voice };
