function processEvent(input) {
  if (
    !input ||
    input.project !== "03-pulse" ||
    input.event !== "transaction" ||
    !Number.isSafeInteger(input.value) ||
    input.value < -100000000 ||
    input.value > 1000000000 ||
    typeof input.at !== "string" ||
    !Number.isFinite(Date.parse(input.at))
  ) {
    return {
      ok: false,
      error:
        "Проверь проект, тип события, дату и целое значение от -100000000 до 1000000000.",
    };
  }
  const v = input.value;
  return {
    ok: true,
    project: input.project,
    event: input.event,
    at: new Date(input.at).toISOString(),
    value: v,
    unit: "Изменение баланса, ₽",
    status: v > 0 ? "Зачисление" : v < 0 ? "Расход" : "Без движения",
    metric: "Сумма по модулю, ₽",
    result: Math.abs(v),
  };
}
const flowConfig = {
  name: "Категория движения",
  desc: "Запиши расход, измени лимит категории и выгрузи операции в CSV.",
  notes: "Знак суммы определяет направление. Название операции не передаётся.",
  sample: {
    project: "03-pulse",
    event: "transaction",
    value: -790,
    at: "2026-12-26T12:00:00.000Z",
  },
};
