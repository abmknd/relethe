import type { ReactNode } from 'react';

/**
 * COUNTRY FLAGS, for the compact icon beside a city (owner, 2026-12-21; the
 * tile used to hold the two-letter code).
 *
 * Drawn here rather than typed as emoji because Windows ships no flag emoji
 * at all and shows bare letters instead. Each is the flag's own colours on a
 * 4:3 field, simplified to what survives at 16 wide: the stars of the US and
 * Singapore flags are dots, and the Union flag's red diagonals run straight.
 *
 * The colours are the countries', not ours, which is why they are the one
 * place a hex is written outside the tokens. Same shape as a system icon, so
 * `CompactIcon` takes one as its `glyph`.
 */

type FlagProps = { size?: number; strokeWidth?: number; className?: string };

function flag(art: ReactNode) {
  function Flag({ size = 16, className }: FlagProps) {
    return (
      <svg
        width={size}
        height={size * 0.75}
        viewBox="0 0 24 18"
        className={className}
        style={{ borderRadius: 2, overflow: 'hidden' }}
        aria-hidden
      >
        {art}
        <rect x="0.5" y="0.5" width="23" height="17" rx="2.5" fill="none" stroke="var(--color-neutral-900)" strokeOpacity="0.12" />
      </svg>
    );
  }
  return Flag;
}

const bars = (a: string, b: string, c: string) => (
  <>
    <path fill={a} d="M0 0h8v18H0z" />
    <path fill={b} d="M8 0h8v18H8z" />
    <path fill={c} d="M16 0h8v18h-8z" />
  </>
);

const bands = (a: string, b: string, c: string) => (
  <>
    <path fill={a} d="M0 0h24v6H0z" />
    <path fill={b} d="M0 6h24v6H0z" />
    <path fill={c} d="M0 12h24v6H0z" />
  </>
);

const dots = (points: [number, number][], r: number) =>
  points.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" />);

export const FLAGS: Record<string, ReturnType<typeof flag>> = {
  NG: flag(bars('#008751', '#fff', '#008751')),
  FR: flag(bars('#0055a4', '#fff', '#ef4135')),
  DE: flag(bands('#000', '#dd0000', '#ffce00')),
  NL: flag(bands('#ae1c28', '#fff', '#21468b')),
  JP: flag(
    <>
      <path fill="#fff" d="M0 0h24v18H0z" />
      <circle cx="12" cy="9" r="5.4" fill="#bc002d" />
    </>,
  ),
  GB: flag(
    <>
      <path fill="#012169" d="M0 0h24v18H0z" />
      <path stroke="#fff" strokeWidth="3.6" d="M0 0l24 18M24 0L0 18" />
      <path stroke="#c8102e" strokeWidth="1.4" d="M0 0l24 18M24 0L0 18" />
      <path stroke="#fff" strokeWidth="6" d="M12 0v18M0 9h24" />
      <path stroke="#c8102e" strokeWidth="3.6" d="M12 0v18M0 9h24" />
    </>,
  ),
  US: flag(
    <>
      <path fill="#fff" d="M0 0h24v18H0z" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 18) / 13} width="24" height={18 / 13} fill="#b22234" />
      ))}
      <rect width="10.4" height={(7 * 18) / 13} fill="#3c3b6e" />
      {dots([[2, 2], [5.2, 2], [8.4, 2], [3.6, 4.8], [6.8, 4.8], [2, 7.6], [5.2, 7.6], [8.4, 7.6]], 0.65)}
    </>,
  ),
  SG: flag(
    <>
      <path fill="#ef3340" d="M0 0h24v9H0z" />
      <path fill="#fff" d="M0 9h24v9H0z" />
      <circle cx="5.2" cy="4.5" r="3.2" fill="#fff" />
      <circle cx="6.6" cy="4.5" r="2.9" fill="#ef3340" />
      {dots([[8.4, 2.5], [6.8, 3.8], [10, 3.8], [7.4, 5.9], [9.4, 5.9]], 0.6)}
    </>,
  ),
  IN: flag(
    <>
      {bands('#ff9933', '#fff', '#138808')}
      <circle cx="12" cy="9" r="2.1" fill="none" stroke="#000080" strokeWidth="0.9" />
      <circle cx="12" cy="9" r="0.6" fill="#000080" />
    </>,
  ),
  ZA: flag(
    <>
      <path fill="#e03c31" d="M0 0h24v9H0z" />
      <path fill="#001489" d="M0 9h24v9H0z" />
      <path fill="none" stroke="#fff" strokeWidth="6" d="M0 0l12 9L0 18M12 9h12" />
      <path fill="none" stroke="#007749" strokeWidth="3.6" d="M0 0l12 9L0 18M12 9h12" />
      <path fill="#ffb81c" d="M0 2.6L8.5 9 0 15.4z" />
      <path fill="#000" d="M0 4.4L6.1 9 0 13.6z" />
    </>,
  ),
  BR: flag(
    <>
      <path fill="#009739" d="M0 0h24v18H0z" />
      <path fill="#fedd00" d="M12 2l9.6 7-9.6 7-9.6-7z" />
      <circle cx="12" cy="9" r="3.7" fill="#012169" />
      <path fill="none" stroke="#fff" strokeWidth="0.8" d="M8.5 8.2c2.6-.3 5.1 .4 7 2.1" />
    </>,
  ),
};
