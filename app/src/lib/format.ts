const full = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** ₹12,000 */
export const inr = (n: number) => '₹' + full.format(Math.round(n));

/** ₹6,000 · ₹1.2 lakh · ₹25 lakh · ₹1.5 crore */
export function inrShort(n: number): string {
  if (n >= 1e7) return '₹' + trim(n / 1e7) + ' crore';
  if (n >= 1e5) return '₹' + trim(n / 1e5) + ' lakh';
  return inr(n);
}
const trim = (x: number) => (Math.round(x * 10) / 10).toString().replace(/\.0$/, '');

export function inrRange(min: number, max: number, short = false): string {
  const f = short ? inrShort : inr;
  return min === max ? f(min) : `${f(min)} – ${f(max)}`;
}
