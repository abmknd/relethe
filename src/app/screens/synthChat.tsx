import { useContext, useEffect, useRef, useState } from 'react';
import {
  AppGoContext, Avatar, Bubble, CHAT_GAP, chatRun, RUN, type Said, DisavowContext, DisavowDialog, EmptyState, FieldCancel, Icon, karmaToast, MessageMeta,
  OptionsMenu, PanelDropdown, PersonLinkContext, readImage, Tooltip, undoToast, useDismiss,
  BODY_4A, BODY_5A, TITLE_3, TITLE_4B, TITLE_6, type Glyph,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowUp02SharpIcon, BlockIcon, BulbIcon, Calendar02Icon, FileAttachmentIcon, InstagramIcon, Linkedin02Icon, Mic02Icon, PlusSignIcon,
  SynthesizerFilledIcon, Tick02Icon, XTwitterIcon,
} from '../../assets/system-icons';
import danielPhoto from '../../assets/dummies/daniel-hartmann.png';
import { PeekingCat } from '../../assets/spot-illustrations';
import type { AvatarName } from '../../assets/avatars';
import { ME } from './appDemo';
import { endorse } from './endorsedStore';
import { FILL_WINDOW } from './fillPanel';
import { PickTimeDialog } from './meetingDialogs';
import { dateOf } from './upcomingStore';
import { QUESTIONS, type SynthesizerTab } from './synthesizerData';
import { answer } from './synthesizerStore';
import {
  choose, done, LIKED, restartThread, sayLiked, synthThread, synthWriting, tellSynth, type SynthEntry,
} from './synthChatStore';

/**
 * THE SYNTHESIZER IS A CHAT (owner's two screens, 2026-12-21).
 *
 *     bar        54    the filled mark on a 20 Blue 600 disc, SYNTH, the dots
 *     thread           Messages' own bubbles, in a 16 gutter
 *     composer         a Grey 50 strip (the count, the mode) with the white
 *                      card riding over its foot
 *
 * The card is as tall as the window (`FILL_WINDOW`): the thread scrolls inside
 * it and the composer never leaves the foot, exactly as in Messages.
 *
 * TWO MODES, one composer. CONVERSATIONAL is a message box: "Talk to Synth."
 * QUESTIONNAIRE puts the session's question in the same card, four answers and
 * your own words, and the strip's four dots count them off.
 */

type Mode = 'Conversational' | 'Questionnaire';

const DANIEL = { name: 'Daniel Hartmann', handle: '@danielhartmann', avatar: 'daniel-hartmann' } as const;

/** The FILLED Synthesizer mark, white on a 20 Blue 600 disc: the bar's, and
 *  the face Synth signs its messages with. */
function SynthMark() {
  return (
    <span className="grid size-[20px] shrink-0 place-items-center rounded-full bg-[var(--surface-primary-default)] text-[var(--icons-neutral-on-color)]">
      <Icon as={SynthesizerFilledIcon} size={12} />
    </span>
  );
}

/** The radio the screens draw: a 16 ring, Blue 600 with a white eye when on.
 *  `Check`'s circle carries a tick, which is a different drawing. */
function RadioRow({ on, fill, onPick, children }: { on: boolean; fill: 'blue' | 'white'; onPick: () => void; children: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onPick}
      className={
        'flex min-h-[32px] items-center gap-[8px] rounded-[8px] py-[6px] pl-[8px] pr-[12px] text-left text-[var(--text-default-body)] transition-colors ' +
        (fill === 'blue'
          ? 'w-full bg-[var(--surface-primary-subtle)] hover:bg-[var(--surface-primary-subtle-hover)] '
          : 'max-w-full self-start bg-[var(--surface-neutral-default)] ') + BODY_5A
      }
    >
      <span
        aria-hidden
        className={
          'grid size-[16px] shrink-0 place-items-center rounded-full transition-colors ' +
          (on
            ? 'bg-[var(--surface-primary-default)]'
            : 'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--color-neutral-300)]')
        }
      >
        {on && <span className="size-[6px] rounded-full bg-[var(--surface-neutral-default)]" />}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

/** "In your own words": the white field under a set of answers. An arrow comes
 *  in once there is something to send; Enter sends too. */
function OwnWords({ ring, onSend }: { ring: boolean; onSend: (text: string) => void }) {
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSend(text.trim());
      }}
      className={
        'flex h-[48px] w-full shrink-0 items-center gap-[8px] rounded-[8px] bg-[var(--surface-neutral-default)] px-[12px] ' +
        (ring ? 'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]' : '')
      }
    >
      <input
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        placeholder="In your own words"
        aria-label="In your own words"
        className={'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none placeholder:text-[var(--text-default-placeholder)] ' + BODY_5A}
      />
      {text.trim() && (
        <button type="submit" aria-label="Send" className="flex size-[16px] shrink-0 items-center justify-center text-[var(--icons-primary-default)]">
          <Icon as={ArrowUp02SharpIcon} size={16} />
        </button>
      )}
    </form>
  );
}

// ------------------------------------------------------------------ thread

function ChoiceButton({ label, tone, picked, retired, onClick }: {
  label: string;
  tone: 'grey' | 'blue';
  picked: boolean;
  /** The other one was chosen and this one is closed. */
  retired: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={retired || picked}
      aria-pressed={picked}
      className={
        'flex h-[32px] min-w-0 flex-1 items-center justify-center gap-[6px] rounded-[12px] px-[12px] transition-colors ' + BODY_4A + ' ' +
        (tone === 'blue'
          ? 'bg-[var(--surface-primary-subtle)] enabled:hover:bg-[var(--surface-primary-subtle-hover)] '
          : 'bg-[var(--surface-neutral-subtle)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] enabled:hover:bg-[var(--surface-neutral-subtle-hover)] ') +
        (picked
          ? 'text-[var(--color-blue-400)]'
          : retired
            ? 'text-[var(--text-default-placeholder)]'
            : 'text-[var(--text-default-body)]')
      }
    >
      {picked && (
        <span aria-hidden className="grid size-[16px] shrink-0 place-items-center rounded-full bg-[var(--color-blue-200)] text-[var(--icons-neutral-on-color)]">
          <Icon as={Tick02Icon} size={12} />
        </span>
      )}
      <span className="truncate">{label}</span>
    </button>
  );
}

/** Who said an entry, for the chat rule. */
const saidBy = (e: SynthEntry): Said =>
  e.kind === 'you' || e.kind === 'synth' ? { who: e.kind, time: e.time } : null;

function Says({ e, gap, signs, onChoice }: {
  e: Extract<SynthEntry, { kind: 'synth' }>;
  gap: string;
  signs: boolean;
  onChoice: (id: string, i: 0 | 1) => void;
}) {
  const c = e.choices;
  return (
    <div className={RUN + ' ' + gap}>
      {e.lines.map((parts, i) => (
        <Bubble key={i} tone="in" tail={signs && i === e.lines.length - 1}>
          <p>
            {parts.map((p, j) =>
              typeof p === 'string' ? p : <span key={j} className="text-[var(--text-default-highlight-blue)]">{p.link}</span>,
            )}
          </p>
        </Bubble>
      ))}
      {c && (
        <div className="flex w-full gap-[4px]">
          {([0, 1] as const).map((i) => (
            <ChoiceButton
              key={i}
              label={c.options[i]}
              tone={i === 0 ? 'grey' : 'blue'}
              picked={c.picked === i}
              retired={Boolean(c.lock) && c.picked !== undefined && c.picked !== i}
              onClick={() => onChoice(c.id, i)}
            />
          ))}
        </div>
      )}
      {signs && <MessageMeta side="in" time={e.time} mark={<SynthMark />} />}
    </div>
  );
}

/** "Did you like Daniel?": four answers and the field, on your side of the
 *  chat. A pick shows for a beat before it goes up as your message. */
function LikedAsk() {
  const [on, setOn] = useState<string | null>(null);
  const send = (text: string) => {
    if (on !== null) return;
    setOn(text);
    window.setTimeout(() => sayLiked(text), 600);
  };
  return (
    <div className={'flex w-full flex-col gap-[12px] ' + CHAT_GAP.between}>
      <div role="radiogroup" aria-label="Did you like Daniel?" className="flex w-full flex-col gap-[8px]">
        {LIKED.map((l) => (
          <RadioRow key={l} fill="blue" on={on === l} onPick={() => send(l)}>{l}</RadioRow>
        ))}
      </div>
      <div className="flex w-full flex-col gap-[8px]">
        <OwnWords ring onSend={send} />
        <span className="flex justify-end">
          <Avatar name={ME.avatar} person={ME.name} size="xs" />
        </span>
      </div>
    </div>
  );
}

/** Who the question is about, full bleed. The avatar files are cut round, so
 *  this is the square photograph the avatar was cut from. */
function PersonCardInChat({ name, avatar }: { name: string; avatar: AvatarName }) {
  const open = useContext(PersonLinkContext);
  return (
    <button
      type="button"
      onClick={() => open?.({ name, avatar })}
      aria-label={`Open ${name}’s profile`}
      className={'flex w-[200px] max-w-full shrink-0 flex-col overflow-hidden rounded-[12px] bg-[var(--surface-primary-subtle)] text-center ' + CHAT_GAP.between}
    >
      <img src={danielPhoto} alt="" className="aspect-square w-full object-cover" />
      <span className={'w-full px-[12px] py-[10px] text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</span>
    </button>
  );
}

function Writing() {
  return (
    <span
      role="status"
      aria-label="Synth is writing"
      className={'inline-flex h-[44px] shrink-0 items-center gap-[4px] self-start rounded-[12px] rounded-bl-[4px] bg-[var(--surface-neutral-subtle)] px-[14px] ' + CHAT_GAP.between}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{ animationDelay: `${i * 180}ms` }}
          className="size-[6px] rounded-full bg-[var(--color-neutral-300)] motion-safe:animate-pulse"
        />
      ))}
    </span>
  );
}

function Thread({ onChoice }: { onChoice: (id: string, i: 0 | 1) => void }) {
  const entries = synthThread.use();
  const writing = synthWriting.use();
  const said = entries.map(saidBy);
  const scroll = useRef<HTMLDivElement>(null);
  const first = useRef(entries);
  /* Opens at the top, as the screen does, and follows the talk from the first
     thing said. */
  useEffect(() => {
    const el = scroll.current;
    if (!el || first.current === entries) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [entries, writing]);
  /* The questionnaire is taller than the message box: once you are talking, the
     last message stays on the composer's shoulder when the box changes size. */
  useEffect(() => {
    const el = scroll.current;
    if (!el) return;
    const seen = new ResizeObserver(() => {
      if (first.current !== synthThread.get()) el.scrollTop = el.scrollHeight;
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={scroll} className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-[16px] pb-[20px] pt-[16px]">
      {entries.map((e, i) => {
        const run = chatRun(said, i);
        const signs = run.signs;
        /* The photograph and the question under it are one thing said. */
        const gap = entries[i - 1]?.kind === 'person' ? CHAT_GAP.inside : run.gap;
        if (e.kind === 'date') {
          return <p key={i} className={gap + ' w-full text-center text-[var(--text-default-placeholder)] ' + TITLE_6}>{e.label}</p>;
        }
        if (e.kind === 'person') return <PersonCardInChat key={i} name={e.name} avatar={e.avatar} />;
        if (e.kind === 'status') {
          return (
            <div key={i} className={'flex w-full ' + gap}>
              <Bubble tone="status">
                <span className="flex items-center gap-[8px]">
                  <span aria-hidden className="flex shrink-0 text-[var(--icons-success-default-hover)]"><Icon as={Tick02Icon} size={16} /></span>
                  {e.text}
                </span>
              </Bubble>
            </div>
          );
        }
        if (e.kind === 'ask') return <LikedAsk key={i} />;
        if (e.kind === 'synth') return <Says key={i} e={e} gap={gap} signs={signs} onChoice={onChoice} />;
        return (
          <div key={i} className={RUN + ' ' + gap}>
            <Bubble text={e.text || undefined} tone="out" tail={signs}>
              {e.file?.src ? (
                <img src={e.file.src} alt={e.file.name} className="max-h-[240px] w-full rounded-[8px] object-cover" />
              ) : e.file ? (
                <span className="flex items-center gap-[8px]">
                  <Icon as={FileAttachmentIcon} size={16} />
                  <span className="min-w-0 truncate">{e.file.name}</span>
                </span>
              ) : null}
            </Bubble>
            {signs && <MessageMeta side="out" time={e.time} mark={<Avatar name={ME.avatar} person={ME.name} size="xs" />} />}
          </div>
        );
      })}
      {writing && <Writing />}
    </div>
  );
}

// ---------------------------------------------------------------- composer

/** What Synth can read while you talk, in the reference's three tints. */
const CONNECTED: { label: string; glyph: Glyph; fill: string }[] = [
  { label: 'LinkedIn', glyph: Linkedin02Icon, fill: 'bg-[var(--surface-secondary-on-color-hover)]' },
  { label: 'X', glyph: XTwitterIcon, fill: 'bg-[var(--surface-success-on-color-hover)]' },
  { label: 'Instagram', glyph: InstagramIcon, fill: 'bg-[var(--surface-warning-on-color-hover)]' },
];

/** One 16 disc around a 12 glyph drawn at 0.8. */
function AppDisc({ glyph, fill }: { glyph: Glyph; fill: string }) {
  return (
    <span className={'grid size-[16px] shrink-0 place-items-center rounded-full text-[var(--icons-neutral-default)] ' + fill}>
      <Icon as={glyph} size={12} weight={0.8} />
    </span>
  );
}

/** Conversational shows what is connected (owner's two references,
 *  2026-12-22): the discs overlap by 2, later over earlier. */
function ConnectedApps({ none }: { none: boolean }) {
  return (
    <span className={'flex items-center gap-[6px] text-[var(--text-default-subtle)] ' + BODY_5A}>
      {none ? (
        <AppDisc glyph={BlockIcon} fill="bg-[var(--surface-primary-subtle-hover)]" />
      ) : (
        <span className="flex items-center" role="img" aria-label={CONNECTED.map((a) => a.label).join(', ')}>
          {CONNECTED.map((a, i) => (
            <span key={a.label} className={'relative flex ' + (i ? '-ml-[2px]' : '')}>
              <AppDisc glyph={a.glyph} fill={a.fill} />
            </span>
          ))}
        </span>
      )}
      {none ? 'No connected apps' : 'Connected apps'}
    </span>
  );
}

const MODE_DOT: Record<Mode, string> = {
  Conversational: 'bg-[var(--icons-success-default-hover)]',
  Questionnaire: 'bg-[var(--icons-primary-default)]',
};

/** The strip over the card: what Synth can read, or how far through the
 *  questions you are, and which way you are answering. */
function ModeStrip({ mode, onMode, at, none }: { mode: Mode; onMode: (m: Mode) => void; at: number; none: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), wrap);
  return (
    <div className="-mb-px w-full shrink-0 px-[8px]">
      <div className="flex h-[36px] w-full items-center justify-between rounded-t-[16px] bg-[var(--surface-neutral-subtle)] px-[12px]">
        {mode === 'Conversational' ? (
          <ConnectedApps none={none} />
        ) : (
          <span className={'flex items-center gap-[6px] text-[var(--text-default-subtle)] ' + BODY_5A}>
            {QUESTIONS.length} questions
            <span className="flex items-center gap-[3px]" role="img" aria-label={`${Math.min(at + 1, QUESTIONS.length)} of ${QUESTIONS.length}`}>
              {QUESTIONS.map((q, i) => (
                <span
                  key={q.question}
                  className={'size-[4px] rounded-full ' + (i <= at ? 'bg-[var(--icons-primary-default)]' : 'bg-[var(--color-neutral-300)]')}
                />
              ))}
            </span>
          </span>
        )}
        <div ref={wrap} className="relative flex">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={'flex items-center gap-[6px] text-[var(--text-default-heading)] ' + BODY_5A}
          >
            <span aria-hidden className={'size-[4px] rounded-full ' + MODE_DOT[mode]} />
            {mode}
            <span className={'flex text-[var(--icons-neutral-default)] transition-transform duration-200 ' + (open ? 'rotate-180' : '')}>
              <Icon as={ArrowDown01SharpIcon} size={16} />
            </span>
          </button>
          {open && (
            <PanelDropdown
              label="How you talk to Synth"
              place="above"
              width={200}
              onClose={() => setOpen(false)}
              rows={(['Conversational', 'Questionnaire'] as const).map((m) => ({ label: m, checked: m === mode, dot: MODE_DOT[m], onSelect: () => onMode(m) }))}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function RoundButton({ label, glyph, ready = false, onClick }: { label: string; glyph: Glyph; ready?: boolean; onClick?: () => void }) {
  return (
    <Tooltip label={label}>
      <button
        type={onClick ? 'button' : 'submit'}
        aria-label={label}
        onClick={onClick}
        className={
          'grid size-[32px] shrink-0 place-items-center rounded-full transition-colors ' +
          (ready
            ? 'bg-[var(--surface-primary-default)] text-[var(--icons-neutral-on-color)]'
            : 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-subtle)] hover:bg-[var(--surface-primary-subtle-hover)]')
        }
      >
        <Icon as={glyph} size={16} />
      </button>
    </Tooltip>
  );
}

const CARD_BOX = 'w-full rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]';

function TalkBox({ onSay }: { onSay: (text: string, file?: { name: string; src?: string }) => void }) {
  const [text, setText] = useState('');
  const [secs, setSecs] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const pick = useRef<HTMLInputElement>(null);
  const recording = secs !== null;
  /* The box grows with what is typed, to four lines. */
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = '20px';
    el.style.height = `${Math.min(el.scrollHeight, 80)}px`;
  }, [text]);
  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSecs((s) => (s === null ? s : s + 1)), 1000);
    return () => window.clearInterval(t);
  }, [recording]);
  const length = `${Math.floor((secs ?? 0) / 60)}:${String((secs ?? 0) % 60).padStart(2, '0')}`;
  const send = () => {
    if (recording) {
      onSay(`Voice note, ${length}`);
      setSecs(null);
      return;
    }
    const said = text.trim();
    if (!said) return;
    answer('Goals', said);
    onSay(said);
    setText('');
  };
  return (
    <form
      className={CARD_BOX + ' flex flex-col gap-[8px] p-[16px]'}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <input
        ref={pick}
        type="file"
        hidden
        onChange={async (e) => {
          const input = e.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          const image = await readImage(file);
          input.value = '';
          onSay('', { name: file.name, src: image?.src });
        }}
      />
      {recording ? (
        <span role="status" className={'flex h-[20px] items-center gap-[8px] text-[var(--text-default-body)] ' + BODY_4A}>
          <span aria-hidden className="size-[8px] shrink-0 rounded-full bg-[var(--surface-error-default)] motion-safe:animate-pulse" />
          Recording {length}
          <span className="ml-auto flex"><FieldCancel label="Throw it away" onClick={() => setSecs(null)} /></span>
        </span>
      ) : (
        <textarea
          ref={field}
          rows={1}
          value={text}
          onChange={(e) => setText(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
          placeholder="Talk to Synth."
          aria-label="Talk to Synth"
          className={
            'block h-[20px] w-full resize-none bg-transparent text-[var(--text-default-body)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
          }
        />
      )}
      <div className="flex w-full items-center gap-[8px]">
        <RoundButton label="Add a file or photo" glyph={PlusSignIcon} onClick={() => pick.current?.click()} />
        <span className="ml-auto flex items-center gap-[8px]">
          {!recording && <RoundButton label="Record a voice note" glyph={Mic02Icon} onClick={() => setSecs(0)} />}
          <RoundButton label="Send" glyph={ArrowUp02SharpIcon} ready={recording || text.trim().length > 0} />
        </span>
      </div>
    </form>
  );
}

function QuestionBox({ at, onNext, onAgain }: { at: number; onNext: () => void; onAgain: () => void }) {
  const [on, setOn] = useState<string | null>(null);
  const q = at < QUESTIONS.length ? QUESTIONS[at] : null;
  const send = (text: string) => {
    if (!q || on !== null) return;
    setOn(text);
    answer(q.topic, text);
    window.setTimeout(() => {
      setOn(null);
      onNext();
    }, 600);
  };
  return (
    <div className={CARD_BOX + ' min-h-0 overflow-y-auto p-[12px]'}>
      <div key={at} className="step-in flex w-full flex-col gap-[16px] rounded-[12px] bg-[var(--surface-primary-subtle)] p-[16px]">
        <p className={'text-[var(--text-default-heading)] ' + TITLE_3}>
          {q ? q.question : 'That’s all four. Your matches learn from them.'}
        </p>
        {q ? (
          <div role="radiogroup" aria-label={q.question} className="flex w-full flex-col gap-[8px]">
            {q.answers.map((a) => (
              <RadioRow key={a} fill="white" on={on === a} onPick={() => send(a)}>{a}</RadioRow>
            ))}
            <OwnWords ring={false} onSend={send} />
          </div>
        ) : (
          <button type="button" onClick={onAgain} className={'self-start text-[var(--text-default-highlight-blue)] ' + BODY_5A}>
            Answer them again
          </button>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------- panel

export function SynthChat({ empty = false, onTab }: {
  /** PRODUCTION's new user: nothing said yet. */
  empty?: boolean;
  onTab?: (t: SynthesizerTab) => void;
}) {
  const go = useContext(AppGoContext);
  const disavow = useContext(DisavowContext);
  const [mode, setMode] = useState<Mode>('Conversational');
  const [at, setAt] = useState(0);
  const [asking, setAsking] = useState<null | 'time' | 'disavow'>(null);
  const [fresh, setFresh] = useState(empty);

  const onChoice = (id: string, i: 0 | 1) => {
    if (id === 'confirm') go?.('upcoming');
    else if (id === 'next' && i === 0) setAsking('time');
    else if (id === 'next') {
      choose(id, 1);
      endorse(DANIEL.name);
      done('Endorse him.', 'Done! Daniel is now endorsed by you.');
    } else if (i === 0) {
      choose(id, 0);
      done('Leave it there.', 'I won’t put the two of you together again.');
    } else setAsking('disavow');
  };

  return (
    <div
      data-fill
      className={'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] ' + FILL_WINDOW}
    >
      <div className="flex h-[54px] w-full shrink-0 items-center gap-[6px] border-b border-[var(--border-neutral-default)] px-[16px]">
        <SynthMark />
        <h1 className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + TITLE_4B}>SYNTH</h1>
        <OptionsMenu
          label="Synth options"
          rows={[
            { label: 'Signal log', glyph: BulbIcon, onSelect: () => onTab?.('Signal log') },
            { label: 'Your meetings', glyph: Calendar02Icon, onSelect: () => go?.('upcoming') },
            {
              label: 'Start this chat over',
              onSelect: () => {
                const before = synthThread.get();
                restartThread();
                undoToast('Started over. What Synth learned stays in your log.', () => synthThread.set(before));
              },
            },
          ]}
        />
      </div>
      {fresh ? (
        <div className="flex min-h-0 w-full flex-1 flex-col justify-center overflow-y-auto">
          <EmptyState
            kind="empty"
            art={PeekingCat}
            title="No sessions yet"
            body="One deep session tells the engine more than a month of scrolling."
            action="Start a session"
            onAction={() => setMode('Questionnaire')}
          />
        </div>
      ) : (
        <Thread onChoice={onChoice} />
      )}
      <div className="flex max-h-[65%] w-full shrink-0 flex-col px-[16px] pb-[16px]">
        <ModeStrip mode={mode} onMode={setMode} at={at} none={empty} />
        {mode === 'Conversational' ? (
          <TalkBox
            onSay={(text, file) => {
              if (fresh) {
                synthThread.set([]);
                setFresh(false);
              }
              tellSynth(text, file);
            }}
          />
        ) : (
          <QuestionBox at={at} onNext={() => setAt((n) => n + 1)} onAgain={() => setAt(0)} />
        )}
      </div>

      {asking === 'time' && (
        <PickTimeDialog
          name={DANIEL.name}
          title="Meet Daniel again?"
          action="RE-SCHEDULE"
          onConfirm={(when) => {
            setAsking(null);
            choose('next', 0);
            done('Re-schedule.', `Done! I’ve asked Daniel about ${dateOf(when)}.`);
            karmaToast(3, 'Meeting rescheduled');
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking === 'disavow' && (
        <DisavowDialog
          name={DANIEL.name}
          handle={DANIEL.handle}
          onConfirm={(reasons, words) => disavow?.add(DANIEL, reasons, words)}
          onCancel={() => setAsking(null)}
          onDone={() => {
            setAsking(null);
            choose('bad', 1);
            done('Disavow him.', 'Done. You won’t be suggested Daniel again.');
          }}
        />
      )}
    </div>
  );
}
