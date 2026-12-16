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

  const diff = Math.floor(
    (new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate(),
    ).getTime() -
      new Date(
        parsed.getFullYear(),
        parsed.getMonth(),
        parsed.getDate(),
      ).getTime()) /
      MS_PER_DAY,
  );

  const totalDays = Math.abs(diff);
  const months = Math.floor(totalDays / 30);
  const days = totalDays % 30;

  const duration = [
    ...(months > 0 ? [`${months} ${months === 1 ? "month" : "months"}`] : []),
    ...(days > 0 || months === 0
      ? [`${days} ${days === 1 ? "day" : "days"}`]
      : []),
  ].join(" ");

  if (diff < 0) return `${duration} left`;
  if (diff > 0) return `${duration} ago`;

  return "Today";
};

