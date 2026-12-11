// Phụ bản packet ids and shared constants.

const OPERATION = {
  list: 650,
  enter: 651,
  reply: 652,
  portal: 654,
  talk: 300,
  portalCore: 10051,
  travel: 2041,
};
const SERVER_PACKET = {
  menu: 320,
  list: 670,
  ask: 671,
  status: 672,
  countdown: 673,
  fail: 674,
  state: 675,
  ports: 678,
  notice: 112,
};
const MODE_LENH = 3;
const GUARDS = new Set([2456, 2457]);

module.exports = { OPERATION, SERVER_PACKET, MODE_LENH, GUARDS };
