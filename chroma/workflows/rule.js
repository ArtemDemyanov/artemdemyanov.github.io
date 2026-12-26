function processEvent(input) {
  if (
    !input ||
    input.project !== "09-chroma" ||
    input.event !== "lesson" ||
    !Number.isSafeInteger(input.value) ||
    input.value < 0 ||
    input.value > 4 ||
    typeof input.at !== "string" ||
    !Number.isFinite(Date.parse(input.at))
  ) {
    return {
      ok: false,
      error: "Проверь проект, тип события, дату и целое значение от 0 до 4.",
    };
  }
  const v = input.value;
  return {
    ok: true,
    project: input.project,
    event: input.event,
    at: new Date(input.at).toISOString(),
    value: v,
    unit: "Пройдено уроков",
    status: v === 4 ? "Курс завершён" : "Продолжить обучение",
    metric: "Выполнено, %",
    result: v * 25,
  };
}
const flowConfig = {
  name: "Прогресс курса",
  desc: "Пройди практикум с цветом, ответь на вопросы и получи сертификат.",
  notes: "Каждый пройденный урок даёт 25%. Имя ученика не передаётся.",
  sample: {
    project: "09-chroma",
    event: "lesson",
    value: 3,
    at: "2026-12-26T12:00:00.000Z",
  },
};
