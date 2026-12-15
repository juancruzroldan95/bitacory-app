export function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(day: string, offset: number) {
  const date = new Date(day + "T12:00:00");
  date.setDate(date.getDate() + offset);
  return localDay(date);
}
export function formatDay(day: string) {
  return new Date(day + "T12:00:00").toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
