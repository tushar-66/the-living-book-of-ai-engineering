export function cosine(a: [number, number], b: [number, number]) {
  const denominator = Math.hypot(...a) * Math.hypot(...b);
  return denominator ? (a[0] * b[0] + a[1] * b[1]) / denominator : undefined;
}
