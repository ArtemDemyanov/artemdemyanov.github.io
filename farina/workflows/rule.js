function processEvent(input) {
  if (
    !input ||
    input.project !== "04-farina" ||
    input.event !== "pickup" ||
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
    unit: "Стоимость блюд, ₽",
    status: v >= 2000 ? "Большой заказ" : "Обычный заказ",
    metric: "Сборка, мин",
    result: 15 + 5 * Math.ceil(v / 1000),
  };
}
const flowConfig = {
  name: "Очередь кухни",
  desc: "Собери заказ с добавками, выбери время и получи чек.",
  notes:
    "К базовым 15 минутам добавляется 5 минут на каждую начатую тысячу рублей.",
  sample: {
    project: "04-farina",
    event: "pickup",
    value: 1520,
    at: "2026-12-26T12:00:00.000Z",
  },
};
