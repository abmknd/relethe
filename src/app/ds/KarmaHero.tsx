import { KarmaMark } from './KarmaMark';
import { KarmaSky } from './KarmaSky';
import { TITLE_4B, BODY_3A, BODY_5A } from './type';

const n = (x: number) => x.toLocaleString('en-US');

/**
 * KARMA HERO: the total, the tier it has reached and how far the next one is, on
 * Blue 900 with the tier's own body behind it (owner's draft, 2026-12-25). The
 * bar is vertical dashes, as a pass is ruled: Yellow 600 for what you have.
 */
export function KarmaHero({ total, tiers }: { total: number; tiers: readonly { name: string; from: number }[] }) {
  const i = tiers.reduce((at, t, k) => (total >= t.from ? k : at), 0);
  const here = tiers[i];
  const up = tiers[i + 1];
  const share = up ? (total - here.from) / (up.from - here.from) : 1;
  return (
    <section
      aria-label="Your karma"
      className="relative w-full overflow-hidden rounded-[20px] bg-[var(--color-blue-900)] text-[var(--text-neutral-heading)]"
      data-component="karma-hero"
      data-select="brand"
    >
      <div className="absolute inset-x-0 top-0 h-[216px]"><KarmaSky tier={i + 1} live at={0.7} radius={70} /></div>
      <div className="pointer-events-none relative px-[20px] pb-[20px] pt-[16px] max-[480px]:px-[16px]">
        <div className="flex min-h-[178px] flex-col items-start gap-[10px]">
          <h2 className="flex items-center gap-[8px] text-[13px] font-medium uppercase leading-[20px] tracking-[1px]">
            <KarmaMark tone="on-color" />
            Your karma
          </h2>
          <span className="type-display text-[48px] font-normal tabular-nums leading-[52px] tracking-[-1px]">{n(total)}</span>
        </div>
        <h3 className="type-display mt-[18px] text-[30px] font-normal leading-[34px] tracking-[-0.3px]">{here.name}</h3>
        <p className={'mt-[8px] flex items-center gap-[8px] text-[var(--color-yellow-600)] ' + TITLE_4B}>
          <span aria-hidden className="h-[1.5px] w-[18px] bg-current" />
          {`Tier ${i + 1} of ${tiers.length}`}
        </p>
        <div
          role="progressbar"
          aria-label={up ? `${n(total - here.from)} of ${n(up.from - here.from)} between ${here.name} and ${up.name}` : 'Last tier reached'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(share * 100)}
          className="relative mt-[20px] h-[16px] bg-[repeating-linear-gradient(90deg,var(--color-blue-500)_0_2px,transparent_2px_6px)]"
        >
          <div
            className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(90deg,var(--color-yellow-600)_0_2px,var(--color-blue-900)_2px_6px)] transition-[width] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
            style={{ width: `${share * 100}%` }}
          />
        </div>
        <div className={'mt-[8px] flex justify-between gap-[16px] tabular-nums text-[var(--color-blue-200)] ' + BODY_5A}>
          <span>{n(here.from)}</span>
          <span>{up ? n(up.from) : 'No upper limit'}</span>
        </div>
        <p className={'mt-[16px] ' + BODY_3A}>
          {up ? `${n(up.from - total)} more to reach ${up.name}.` : 'This is the last tier. Your karma keeps adding up.'}
        </p>
      </div>
    </section>
  );
}
