function processEvent(input) {
  if (
    !input ||
    input.project !== "08-svet" ||
    input.event !== "ticket" ||
    !Number.isSafeInteger(input.value) ||
    input.value < 1 ||
    input.value > 6 ||
    typeof input.at !== "string" ||
    !Number.isFinite(Date.parse(input.at))
  ) {
    return {
      ok: false,
      error: "Проверь проект, тип события, дату и целое значение от 1 до 6.",
    };
  }
  const v = input.value;
  return {
    ok: true,
    project: input.project,
    event: input.event,
    at: new Date(input.at).toISOString(),
    value: v,
    unit: "Количество мест",
    status: v >= 4 ? "Группа" : "Индивидуальный визит",
    metric: "Печатных листов по два билета",
    result: Math.ceil(v / 2),
  };
}
const flowConfig = {
  name: "Размещение зрителей",
  desc: "Найди фильм, выбери свободные кресла и распечатай билет.",
  notes:
    "Демонстрационная раскладка по числу зрителей, максимум шесть в заказе.",
  sample: {
    project: "08-svet",
    event: "ticket",
    value: 2,
    at: "2026-12-26T12:00:00.000Z",
  },
};
