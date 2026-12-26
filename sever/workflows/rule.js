function processEvent(input) {
  if (
    !input ||
    input.project !== "01-sever" ||
    input.event !== "booking" ||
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
    unit: "Стоимость отдыха, ₽",
    status: v >= 25000 ? "Расширенный пакет" : "Стандартный пакет",
    metric: "Остаток к оплате, ₽",
    result: v - Math.round(v * 0.2),
  };
}
const flowConfig = {
  name: "Планирование заезда",
  desc: "Выбери даты и дом, добавь баню и сохрани бронь в календарь.",
  notes:
    "Демо-условие расчёта — аванс 20%. Бронь в приложении остаётся без списаний.",
  sample: {
    project: "01-sever",
    event: "booking",
    value: 28000,
    at: "2026-12-26T12:00:00.000Z",
  },
};
