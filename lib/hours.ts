/** Opening hours in Cebu time, whatever the visitor's own time zone. */
export function cebuTime(now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: p.weekday, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
const OPEN = 8 * 60, LAST = 23 * 60;

export function status(now: Date) {
  const { minutes } = cebuTime(now);
  if (minutes < OPEN) return { open: false, text: "Closed now. Opens at 8AM" };
  if (minutes >= LAST) return { open: true, text: "Open until 12AM. Last orders have closed" };
  return { open: true, text: "Open now until 12AM" };
}
export function pastryDeal(now: Date) {
  const { day, minutes } = cebuTime(now);
  return !["Sat", "Sun"].includes(day) && minutes >= 21 * 60 && minutes < 22 * 60;
}
export const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "AM" : "PM"}`;
};
/** Pickup times every 15 minutes, at least 20 minutes ahead, never after last orders. */
export function pickupTimes(now: Date) {
  const { minutes } = cebuTime(now);
  const first = Math.max(OPEN + 15, Math.ceil((minutes + 20) / 15) * 15);
  const tomorrow = first >= LAST;
  const slots: string[] = [];
  for (let m = tomorrow ? OPEN + 15 : first; m < LAST; m += 15) slots.push(clock(m));
  return { day: tomorrow ? "Tomorrow" : "Today", slots };
}
