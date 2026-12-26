function processEvent(input) {
  if (
    !input ||
    input.project !== "05-trail" ||
    input.event !== "route" ||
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
    unit: "Длина маршрута, м",
    status: v >= 15000 ? "Длинная дистанция" : "Короткая дистанция",
    metric: "Отрезков по 2 км, включая неполный",
    result: Math.ceil(v / 2000),
  };
}
const flowConfig = {
  name: "Планирование маршрута",
  desc: "Исследуй профиль высот, отметь снаряжение и собери маршрутный лист.",
  notes: "Вход в метрах. Разбивка на равные участки для маршрутного листа.",
  sample: {
    project: "05-trail",
    event: "route",
    value: 12400,
    at: "2026-12-26T12:00:00.000Z",
  },
};
