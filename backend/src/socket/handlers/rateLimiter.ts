// allows max calls per windowMs, then returns false
export function createLimiter(max: number, windowMs: number) {
  let hits: number[] = [];
  return () => {
    const now = Date.now();
    hits = hits.filter(t => now - t < windowMs);
    if (hits.length >= max) return false;
    hits.push(now);
    return true;
  };
}
