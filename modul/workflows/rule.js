function processEvent(input) {
  if (
    !input ||
    input.project !== "10-modul" ||
    input.event !== "furniture" ||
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
    unit: "Итог сметы, ₽",
    status: v >= 40000 ? "Расширенная смета" : "Базовая смета",
    metric: "Аванс 30%, ₽",
    result: Math.round(v * 0.3),
  };
}
const flowConfig = {
  name: "Расчёт изготовления",
  desc: "Поверни стеллаж, задай размеры и фасады и получи спецификацию.",
  notes: "Пример расчёта аванса. Декор и доставка в смету не входят.",
  sample: {
    project: "10-modul",
    event: "furniture",
    value: 30090,
    at: "2026-12-26T12:00:00.000Z",
  },
};
