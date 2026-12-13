// "2026-12-10" <-> Date (always UTC midnight, so the day never shifts with the server timezone)

export const formatDate = (d: Date | null) =>
  d ? d.toISOString().slice(0, 10) : null;

export const withDate = <T extends { neededDate: Date | null }>(r: T) => ({
  ...r,
  neededDate: formatDate(r.neededDate),
});

export const toUtcDate = (date: string) => new Date(`${date}T00:00:00.000Z`);
