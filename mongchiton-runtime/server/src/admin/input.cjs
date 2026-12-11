// Validation shared by the admin actions: every value from the panel goes through one of these.
// A refusal is an AdminError; its Vietnamese message is shown to the operator.

const MONEY_MAX = 1e12;
const MAX_COUNT = 9999;

class AdminError extends Error {}

function int(value, min, max, label) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (!Number.isSafeInteger(number) || number < min || number > max)
    throw new AdminError(
      `${label}: cần số nguyên từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}.`,
    );
  return number;
}
// Text off the admin panel, normalized like every string guild.cjs and friends read off the wire.
const text = (value) =>
  String(value ?? '')
    .normalize('NFC')
    .trim();

module.exports = { MONEY_MAX, MAX_COUNT, AdminError, int, text };
