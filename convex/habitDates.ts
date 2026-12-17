export function habitDay(now: number, timeZone: string) {
  if (timeZone.length > 100) throw new Error("Zona horaria inválida");
  const parts = new Intl.DateTimeFormat("en", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return [part("year"), part("month"), part("day")].join("-");
}

export function shiftHabitDay(day: string, days: number) {
  const date = new Date(day + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function habitWeek(day: string) {
  const weekday = new Date(day + "T12:00:00Z").getUTCDay();
  return shiftHabitDay(day, -((weekday + 6) % 7));
}
