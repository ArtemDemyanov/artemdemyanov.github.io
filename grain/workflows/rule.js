function processEvent(input) {
  if (
    !input ||
    input.project !== "07-grain" ||
    input.event !== "poster" ||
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
    unit: "Ширина файла, пикс.",
    status: v >= 1600 ? "Готово к экспорту" : "Проверить размер",
    metric: "Ширина при 300 dpi, мм",
    result: Math.round((v * 25.4) / 300),
  };
}
const flowConfig = {
  name: "Проверка разрешения",
  desc: "Смешай палитру и форму, отмени правку и экспортируй постер в PNG.",
  notes:
    "Оценка печатной ширины по числу пикселей. Сам постер остаётся в браузере.",
  sample: {
    project: "07-grain",
    event: "poster",
    value: 1600,
    at: "2026-12-26T12:00:00.000Z",
  },
};
