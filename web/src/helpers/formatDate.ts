const MS_PER_DAY = 86_400_000;

const formatDate = (date: string | Date | undefined) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default formatDate;

export const getDaysSince = (date?: string | null) => {
  if (!date) return null;

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;
  const totalDays = Math.max(
    0,
    Math.floor((Date.now() - parsed.getTime()) / MS_PER_DAY),
  );

  const months = Math.floor(totalDays / 30);
  const days = totalDays % 30;

  if (months === 0) return `${days} days ago`;
  if (days === 0) return `${months} ${months === 1 ? "month" : "months"} ago`;
  return `${months} ${months === 1 ? "month" : "months"} ${days}`;
};
