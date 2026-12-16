const getInitials = (name: string, max = 2) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export default getInitials;
