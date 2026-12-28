/** HOW A COUNT IS WRITTEN beside a reaction, on a room and anywhere else it
 *  stands alone: whole up to 999, then 1.2k, 58k, 1.2m, 58m. Rounded down, so it
 *  never claims more than there are (owner, 2026-12-26). */
export function compactCount(n: number): string {
  const of = (unit: number, letter: string) => {
    const x = n / unit;
    return (x < 10 ? String(Math.floor(x * 10) / 10) : String(Math.floor(x))) + letter;
  };
  if (n < 1000) return String(n);
  return n < 1_000_000 ? of(1000, 'k') : of(1_000_000, 'm');
}
