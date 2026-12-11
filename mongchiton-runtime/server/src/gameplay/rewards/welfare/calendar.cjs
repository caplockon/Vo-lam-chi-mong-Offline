// Server-local day and month keys used by the daily rewards.

function monthKey(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth() + 1}`;
}
function dayKey(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}
// Weekday of day 1 of the month, Sunday = 1 .. Saturday = 7: the client's calendar columns start on CN.
function firstWeekday(timestamp) {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 1;
}
function daysInMonth(timestamp) {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}
function popcount(mask) {
  let lastTier = 0;
  for (let i = 1; i <= 31; i++) if (mask & (1 << i)) lastTier++;
  return lastTier;
}

module.exports = { monthKey, dayKey, firstWeekday, daysInMonth, popcount };
