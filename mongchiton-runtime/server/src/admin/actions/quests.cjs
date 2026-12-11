// Quest progress: accept, complete or reset a quest chain.
const tasksState = require('../../gameplay/quests/tasks.cjs');
const { AdminError, int } = require('../input.cjs');

const taskDefinitions = (() => {
  try {
    return require('../../../data/quests/tasks.json');
  } catch {
    return [];
  }
})();
const taskById = new Map(
  taskDefinitions.map((taskDefinition) => [taskDefinition.id, taskDefinition]),
);

// Nhiệm vụ: hand a quest out, mark its objectives done, complete it or clear it. Objectives counted
// from the bag (kind 3) or the stable (kind 8) are recomputed by tasks.cjs, so they are not forced.
function task(role, input) {
  const tasks = tasksState.init(role);
  if (input.clearAll) {
    const count = Object.keys(tasks.active).length + Object.keys(tasks.completed).length;
    if (!count) throw new AdminError('Nhân vật chưa nhận nhiệm vụ nào.');
    role.tasks = { active: {}, completed: {} };
    return `Đã xóa toàn bộ ${count} nhiệm vụ đang làm và đã hoàn thành.`;
  }
  if (input.completeAll) {
    let removed = 0;
    for (const def of taskDefinitions)
      if (!tasks.completed[def.id]) {
        delete tasks.active[def.id];
        tasks.completed[def.id] = Date.now();
        removed++;
      }
    return `Đã đánh dấu hoàn thành toàn bộ ${removed} nhiệm vụ còn lại (không trao thưởng).`;
  }
  if (input.completeChain) {
    const target = taskById.get(int(input.taskId, 1, 2 ** 31 - 1, 'Mã nhiệm vụ'));
    if (!target) throw new AdminError('Không có nhiệm vụ này trong danh mục.');
    // Walk the premise links back from the target, marking the whole chain completed.
    const chain = [];
    const seen = new Set();
    for (
      let quest = target;
      quest && !seen.has(quest.id);
      quest = quest.premise ? taskById.get(quest.premise) : null
    ) {
      seen.add(quest.id);
      chain.push(quest);
    }
    let completedCount = 0;
    for (const quest of chain)
      if (!tasks.completed[quest.id]) {
        delete tasks.active[quest.id];
        tasks.completed[quest.id] = Date.now();
        completedCount++;
      }
    return `Đã hoàn thành chuỗi ${chain.length} nhiệm vụ tới ${target.name} (${completedCount} mới, không trao thưởng).`;
  }
  const task = taskById.get(int(input.taskId, 1, 2 ** 31 - 1, 'Mã nhiệm vụ'));
  if (!task)
    throw new AdminError(
      `Không có nhiệm vụ này trong danh mục gốc (${taskDefinitions.length} nhiệm vụ đã bắt được).`,
    );
  const state = String(input.state || '');
  if (state === 'active' || state === 'ready') {
    delete tasks.completed[task.id];
    tasks.active[task.id] = {
      counts: task.objectives.map((objective) => (state === 'ready' ? objective.need : 0)),
    };
    return state === 'ready'
      ? `Đã giao ${task.name} và đánh dấu xong mục tiêu${task.objectives.some((objective) => [3, 8].includes(objective.kind)) ? ' (trừ mục tiêu nộp vật phẩm hoặc thú cưỡi, server tự đếm lại)' : ''}.`
      : `Đã giao nhiệm vụ ${task.name}.`;
  }
  if (state === 'completed') {
    delete tasks.active[task.id];
    tasks.completed[task.id] = Date.now();
    return `Đã đánh dấu ${task.name} là hoàn thành (không trao thưởng).`;
  }
  if (state === 'clear') {
    if (!tasks.active[task.id] && !tasks.completed[task.id])
      throw new AdminError(`Nhân vật chưa nhận ${task.name}.`);
    delete tasks.active[task.id];
    delete tasks.completed[task.id];
    return `Đã xóa nhiệm vụ ${task.name} khỏi nhân vật.`;
  }
  throw new AdminError('Trạng thái nhiệm vụ không hợp lệ.');
}

module.exports = { taskDefinitions, task };
