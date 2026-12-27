/** Keep the session clock frozen across a pause. */
export function resumeStart(start: number, pausedAt: number, now: number): number {
  return start + Math.max(0, now - pausedAt);
}

export function radarPoint(index: number, count: number, fraction: number): [number, number] {
  const angle = (index / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
  const radius = 88 * Math.max(0, Math.min(1, fraction));
  return [120 + Math.cos(angle) * radius, 120 + Math.sin(angle) * radius];
}
