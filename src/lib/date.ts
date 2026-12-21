/** A YYYY-MM-DD date in Australian long form. Read in UTC, so the day never shifts with the server's time zone. */
const LONG_DATE = new Intl.DateTimeFormat("en-AU", { dateStyle: "long", timeZone: "UTC" });

export const longDate = (day: string) => LONG_DATE.format(new Date(day));
