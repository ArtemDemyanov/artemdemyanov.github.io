function processEvent(input) {
  if (
    !input ||
    input.project !== "02-street" ||
    input.event !== "purchase" ||
    !Number.isSafeInteger(input.value) ||
    input.value < 1 ||
    input.value > 1000000000 ||
    typeof input.at !== "string" ||
    !Number.isFinite(Date.parse(input.at))
  ) {
    return {
      ok: false,
      error:
        "Проверь проект, тип события, дату и целое значение от 1 до 1000000000.",
    };
  }
  const v = input.value;
  return {
    ok: true,
    project: input.project,
    event: input.event,
    at: new Date(input.at).toISOString(),
    value: v,
    unit: "Сумма заказа, ₽",
    status: v >= 15000 ? "Уровень Plus" : "Базовый уровень",
    metric: "Начислить баллов",
    result: Math.floor(v * (v >= 15000 ? 0.05 : 0.02)),
  };
}
const flowConfig = {
  name: "Программа лояльности",
  desc: "Отфильтруй коллекцию, выбери размер и оформи самовывоз.",
  notes: "От 15 000 ₽ начисляется 5%, для остальных покупок — 2%.",
  sample: {
    project: "02-street",
    event: "purchase",
    value: 16800,
    at: "2026-12-26T12:00:00.000Z",
  },
};
