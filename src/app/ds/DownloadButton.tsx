import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp02SharpIcon, Tick02Icon } from '../../assets/system-icons';
import { Icon } from './Icon';
import { BODY_6, TITLE_5 } from './type';

/**
 * DOWNLOAD BUTTON — a file the page hands you (owner's reference, 2026-12-22;
 * its structure and motion, in our type, tokens and icons).
 *
 *     [sheet + badge]   Download log
 *                       relethe-signal-log.txt
 *
 * A 28 x 36 sheet leans back at rest and straightens on hover. The 16 badge on
 * its corner is an arrow, then a ring that fills, then a tick; the second line
 * counts with it and says where the file went. The file is handed over when
 * the ring closes, and two seconds later the button is itself again. Reduced
 * motion skips the ring and hands the file over at once.
 */
type State = 'idle' | 'busy' | 'saved';

const SPRING = { type: 'spring', duration: 0.35, bounce: 0.15 } as const;
const RUN_MS = 1100;
const REST_MS = 2200;
const TURN = 2 * Math.PI * 6;

export function DownloadButton({ label, file, onDownload }: {
  label: string;
  /** The file's name, on the second line. */
  file: string;
  onDownload: () => void;
}) {
  const [state, setState] = useState<State>('idle');
  const [done, setDone] = useState(0);
  const still = useReducedMotion();
  const give = useRef(onDownload);
  give.current = onDownload;

  useEffect(() => {
    if (state === 'busy') {
      const from = performance.now();
      const id = window.setInterval(() => {
        const t = Math.min(1, (performance.now() - from) / RUN_MS);
        setDone(t * t * (3 - 2 * t));
        if (t === 1) {
          window.clearInterval(id);
          give.current();
          setState('saved');
        }
      }, 40);
      return () => window.clearInterval(id);
    }
    if (state === 'saved') {
      const id = window.setTimeout(() => setState('idle'), REST_MS);
      return () => window.clearTimeout(id);
    }
  }, [state]);

  const start = () => {
    if (state !== 'idle') return;
    if (still) {
      give.current();
      setState('saved');
      return;
    }
    setDone(0);
    setState('busy');
  };

  const title = state === 'busy' ? 'Downloading' : state === 'saved' ? 'Downloaded' : label;

  return (
    <motion.button
      type="button"
      onClick={start}
      aria-busy={state === 'busy'}
      initial="rest"
      whileHover="near"
      whileTap={still ? undefined : { scale: 0.985 }}
      className={
        'row-glare flex w-full items-center gap-[16px] rounded-[12px] bg-[var(--surface-neutral-default)] px-[16px] py-[12px] text-left ' +
        'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
      }
      data-component="download-button"
    >
      <motion.span
        aria-hidden
        className="relative flex h-[36px] w-[28px] shrink-0"
        variants={{ rest: { rotate: -5, y: 0 }, near: { rotate: 0, y: -1 } }}
        animate={state === 'idle' ? undefined : { rotate: 5, y: 0 }}
        transition={SPRING}
      >
        <span className="flex size-full flex-col gap-[4px] rounded-[4px] bg-[var(--surface-primary-subtle)] px-[6px] pt-[8px] shadow-[inset_0_0_0_1px_var(--border-primary-subtle-focus)]">
          {['w-full', 'w-full', 'w-[60%]'].map((w, i) => (
            <span key={i} className={'h-[2px] rounded-full bg-[var(--border-primary-subtle-focus)] ' + w} />
          ))}
        </span>
        <span
          className={
            'absolute -bottom-[4px] -right-[6px] grid size-[18px] place-items-center rounded-full ring-2 ring-[var(--surface-neutral-default)] transition-colors duration-200 ' +
            (state === 'saved'
              ? 'bg-[var(--surface-success-default-hover)] text-[var(--text-neutral-heading)]'
              : state === 'busy'
                ? 'bg-[var(--surface-neutral-default)] text-[var(--icons-primary-default)]'
                : 'bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]')
          }
        >
          {state === 'busy' ? (
            <svg width={18} height={18} viewBox="0 0 18 18" fill="none" strokeWidth={2} className="-rotate-90">
              <circle cx={9} cy={9} r={6} stroke="var(--surface-primary-subtle-hover)" />
              <circle cx={9} cy={9} r={6} stroke="currentColor" strokeLinecap="round" strokeDasharray={TURN} strokeDashoffset={TURN * (1 - done)} />
            </svg>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={state}
                className="flex"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={SPRING}
              >
                <Icon as={state === 'saved' ? Tick02Icon : ArrowUp02SharpIcon} size={12} className={state === 'saved' ? '' : 'rotate-180'} />
              </motion.span>
            </AnimatePresence>
          )}
        </span>
      </motion.span>
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={title}
            className={'text-[var(--text-default-heading)] ' + TITLE_5}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={SPRING}
          >
            {title}
          </motion.span>
        </AnimatePresence>
        <span aria-hidden={state === 'busy'} className={'truncate tabular-nums text-[var(--text-default-subtle)] ' + BODY_6}>
          {state === 'busy' ? `${Math.round(done * 100)}%` : state === 'saved' ? 'In your downloads' : file}
        </span>
      </span>
    </motion.button>
  );
}
