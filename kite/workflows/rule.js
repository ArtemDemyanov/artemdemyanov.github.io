function processEvent(input) {
  if (
    !input ||
    input.project !== "06-kite" ||
    input.event !== "task" ||
    !Number.isSafeInteger(input.value) ||
    input.value < 0 ||
    input.value > 1000000000 ||
    typeof input.at !== "string" ||
    !Number.isFinite(Date.parse(input.at))
  ) {
    return {
      ok: false,
      error:
        "Проверь проект, тип события, дату и целое значение от 0 до 1000000000.",
    };
  }
  const v = input.value;
  return {
    ok: true,
    project: input.project,
    event: input.event,
    at: new Date(input.at).toISOString(),
    value: v,
    unit: "Завершено задач",
    status: v >= 5 ? "Цель достигнута" : "В работе",
    metric: "До цели в 5 задач",
    result: Math.max(0, 5 - v),
  };
}
const flowConfig = {
  name: "Отчёт по задачам",
  desc: "Создай задачу, перетащи её в другую колонку и проверь историю.",
  notes: "Оценивается число карточек в последней колонке после изменения.",
  sample: {
    project: "06-kite",
    event: "task",
    value: 4,
    at: "2026-12-26T12:00:00.000Z",
  },
};
