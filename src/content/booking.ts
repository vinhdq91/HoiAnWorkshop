/** Kinusaiga workshop options. Used by the form and checked again on the server.
 *  Replace the sample times and group size with the real ones. */
export const TIMES = ["9:00", "14:00", "17:00"];
export const DAYS_AHEAD = 7;
export const MAX_PEOPLE = 6;

const todayInHoiAn = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

/** The days a guest can choose, as YYYY-MM-DD, starting tomorrow in Hoi An. */
export function bookableDays(today = todayInHoiAn()) {
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = new Date(`${today}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + 1 + i);
    return day.toISOString().slice(0, 10);
  });
}

export { todayInHoiAn };