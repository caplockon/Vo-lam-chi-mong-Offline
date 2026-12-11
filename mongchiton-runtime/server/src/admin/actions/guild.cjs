// Guild membership, rank, funds and name.
const { MONEY_MAX, AdminError, int, text } = require('../input.cjs');

// packet 1200 accepts exactly this range
const GUILD_RANKS = ['Bang chúng', 'Bang chủ', 'Phó bang chủ', 'Đường chủ', 'Hộ pháp', 'Tinh anh'];
const GUILD_MAX_MEMBERS = 50;
const GUILD_NAME = /^[\p{L}\p{N} ]{2,6}$/u;

// Bang hội: guild.cjs keeps a guild on its founder's role and members by role id, so every edit here
// goes through whichever role owns the guild this character belongs to.
function guild(role, input, { roles }) {
  const all = () =>
    roles()
      .map((role) => role.guildData)
      .filter(Boolean);
  const own = () => all().find((guild) => guild.members.some((member) => member.id === role.id));
  const guild = own(),
    self = guild?.members.find((member) => member.id === role.id);
  const mode = String(input.mode || '');

  if (mode === 'create') {
    if (guild) throw new AdminError(`${role.name} đang ở bang ${guild.name}, hãy rời bang trước.`);
    // guild.cjs normalizes every string it reads off the wire, so an accented name counts the same
    // here as it does in game: "Thiên" is five letters, not five letters plus a combining mark.
    const name = text(input.name),
      flagName = input.flagName === undefined ? name : text(input.flagName);
    if (!GUILD_NAME.test(name))
      throw new AdminError('Tên bang: 2–6 ký tự chữ, số hoặc khoảng trắng.');
    if (!GUILD_NAME.test(flagName))
      throw new AdminError('Tên cờ: 2–6 ký tự chữ, số hoặc khoảng trắng.');
    if (all().some((x) => x.name === name)) throw new AdminError(`Bang "${name}" đã tồn tại.`);
    role.guildData = {
      id: role.id,
      name,
      notice: text(input.notice).slice(0, 200),
      flagName,
      flagImg: int(input.flagImg ?? 1, 1, 4, 'Mẫu cờ'),
      at: Date.now(),
      autoJoin: input.autoJoin === true,
      copper: 0,
      applies: [],
      members: [{ id: role.id, rank: 1, title: '', gong: 0, copper: 0, at: Date.now() }],
    };
    return `Đã lập bang ${name} với ${role.name} làm bang chủ (miễn phí, không tốn Bang Chủ Lệnh).`;
  }

  if (mode === 'join') {
    if (guild) throw new AdminError(`${role.name} đang ở bang ${guild.name}, hãy rời bang trước.`);
    const target = all().find((x) => x.id === int(input.guildId, 1, 2 ** 31 - 1, 'Mã bang'));
    if (!target) throw new AdminError('Không tìm thấy bang này.');
    if (target.members.length >= GUILD_MAX_MEMBERS)
      throw new AdminError(`Bang ${target.name} đã đủ ${GUILD_MAX_MEMBERS} thành viên.`);
    target.applies = target.applies.filter((application) => application.id !== role.id);
    target.members.push({ id: role.id, rank: 0, title: '', gong: 0, copper: 0, at: Date.now() });
    return `Đã đưa ${role.name} vào bang ${target.name}.`;
  }

  if (!guild) throw new AdminError(`${role.name} chưa vào bang nào.`);

  if (mode === 'disband') {
    const name = guild.name,
      count = guild.members.length;
    for (const role of roles()) if (role.guildData?.id === guild.id) delete role.guildData;
    return `Đã giải tán bang ${name} (${count} thành viên).`;
  }
  if (mode === 'leave') {
    guild.members = guild.members.filter((member) => member.id !== role.id);
    if (!guild.members.length) {
      for (const role of roles()) if (role.guildData?.id === guild.id) delete role.guildData;
      return `${role.name} đã rời bang ${guild.name}; bang không còn ai nên đã giải tán.`;
    }
    if (self.rank === 1) guild.members[0].rank = 1;
    return `${role.name} đã rời bang ${guild.name}${self.rank === 1 ? `; chức bang chủ chuyển cho nhân vật #${guild.members[0].id}` : ''}.`;
  }
  if (mode === 'rank') {
    const rank = int(input.rank, 0, 5, 'Chức vụ');
    if (rank === 1)
      for (const member of guild.members) if (member.rank === 1 && member !== self) member.rank = 0; // one leader only
    self.rank = rank;
    return `${role.name} → ${GUILD_RANKS[rank]} của bang ${guild.name}.`;
  }
  if (mode === 'title') {
    self.title = text(input.title).slice(0, 6);
    return self.title ? `Chức danh trong bang → ${self.title}.` : 'Đã xóa chức danh trong bang.';
  }
  if (mode === 'gong') {
    self.gong = int(input.gong, 0, 1_000_000, 'Bang cống');
    return `Bang cống của ${role.name} → ${self.gong.toLocaleString('vi-VN')}.`;
  }
  if (mode === 'treasury') {
    guild.copper = int(input.copper, 0, MONEY_MAX, 'Quỹ bang');
    return `Quỹ bang ${guild.name} → ${guild.copper.toLocaleString('vi-VN')} đồng.`;
  }
  if (mode === 'notice') {
    guild.notice = text(input.notice).slice(0, 200);
    return `Đã cập nhật thông báo bang ${guild.name}.`;
  }
  if (mode === 'auto-join') {
    guild.autoJoin = input.autoJoin === true;
    return `Bang ${guild.name} → ${guild.autoJoin ? 'tự duyệt người xin vào' : 'duyệt tay người xin vào'}.`;
  }
  throw new AdminError('Thao tác bang hội không hợp lệ.');
}

module.exports = { GUILD_RANKS, guild };
