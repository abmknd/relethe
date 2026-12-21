import { useEffect, useRef, useState } from 'react';
import {
  Avatar, AvatarStack, Bubble, Button, Chip, ConfirmDialog, FieldBadgeButton, MessageField,
  BREATHE_BUTTON, BREATHE_SURFACE, chatRun, MessageMeta, RUN, type Said, BODY_4A, BODY_6, TITLE_4B, TITLE_5,
} from '../ds';
import { Cancel01Icon, SentIcon } from '../../assets/system-icons';
import { Brandmark } from '../components/landing/brand';
import { PanelBar, RowButton } from './synthesizerKit';
import {
  FIRST_ASKS, HANDOFF, HANDOFF_SAY, HANDOFF_SENT, HUMAN_LEDE, MISS, MISS_ASKS,
  OPENER, REACH, REACH_SUB, REACH_TITLE, byId, match, related,
} from './assistantData';
import type { Answer, Part } from './supportData';

/**
 * ASK RELETHE — the floating assistant, which belongs to the whole product
 * rather than to the support page.
 *
 * NO FIGMA FRAME. It comes from the same prototype the support page does, and
 * its own comment is the reason it is mounted where it is: it lives outside
 * the page grid because it is reachable from every screen, and it reads the
 * same answers the help centre shows, so there is one place to edit them.
 *
 * IT IS THE MESSAGES THREAD IN A FLOATING CARD, and that is not a metaphor:
 * the bubbles, the meta row and the field are `ds/Chat.tsx`, promoted out of
 * `messages.tsx` for exactly this. Relethe already speaks in a thread there
 * (`automated` entries carry the `Brandmark` where a person carries a face),
 * so an assistant turn is that entry, not a new kind of thing.
 *
 * WHAT THE PROTOTYPE'S NUMBERS BECAME. It has no frame, so its geometry comes
 * from the system rather than from its CSS:
 *
 *     width     374  ->  320, the app's own right column
 *     offset     28  ->  24, the page gutter
 *     radius     14  ->  16, a card
 *     head       15  ->  `PanelBar`, the fixed 52 every panel draws
 *     log pad    16  ->  16, and the 16 gap the messages thread uses
 *     turn   13/1.6  ->  Body 4A, which is what a `bubble` is set in
 *     chips      12  ->  `Chip` at `Size=md`, per the thread's own note
 *
 * The one number kept is the height, 500, rounded to the 8 grid at 504 and
 * capped so the card never reaches the header.
 */

const PANEL_SHADOW = 'shadow-[0_8px_32px_0_rgba(0,0,0,0.24)]';

/** The 20 mark slot `meta-data` 1163:16040 states, holding the brand. */
function ReletheMark() {
  return (
    <span className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-primary-default)]">
      <Brandmark size={20} />
    </span>
  );
}

/** A run of answer prose, with the blue phrases the corpus carries. */
function Para({ parts }: { parts: Part[] }) {
  return (
    <p>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i}>{part}</span>
        ) : (
          <span key={i} className="text-[var(--text-default-highlight-blue)]">{part.link}</span>
        ),
      )}
    </p>
  );
}

/** One turn, as the panel holds it. `lead` is the opener, which is a statement
 *  rather than a remark and so takes the whole column. */
type Turn =
  | { who: 'them'; text: string; lead?: boolean; time: string }
  | { who: 'you'; text: string; time: string }
  | { who: 'answer'; answer: Answer; time: string }
  | { who: 'hand'; text: string; ask: string; time: string }
  | { who: 'reach' };

const now = () =>
  new Date()
    .toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase();

export function Assistant({
  mode,
  onOpen,
  onClose,
  onFileTicket,
}: {
  /** `null` is closed. `human` opens straight into the hand-off line, which is
   *  what the support aside's own button asks for. */
  mode: 'ask' | 'human' | null;
  onOpen: () => void;
  onClose: () => void;
  /** A hand-off files a real ticket, so it shows up in `Your tickets` on the
   *  support page rather than vanishing into the panel. */
  onFileTicket: (text: string) => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [asks, setAsks] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [handed, setHanded] = useState<string[]>([]);
  const log = useRef<HTMLDivElement>(null);
  /* What is about to be handed to a person, held until you say yes. */
  const [sending, setSending] = useState<string | null>(null);

  const open = mode !== null;

  // ONE PANEL, WHICHEVER DOOR (audit item 26). "Start a message" on the
  // support aside used to open a bare variant: the hand-off line and nothing
  // else, no rep faces and no suggestions. Both doors now open the same
  // panel, the opener, the faces of who answers, and the suggested asks;
  // the faces row is the route to a person from either. Re-opening keeps
  // what was already said.
  useEffect(() => {
    if (!open) return;
    setTurns((t) => (t.length ? t : [{ who: 'them', text: OPENER, lead: true, time: now() }, { who: 'reach' }]));
    setAsks((a) => (a.length ? a : FIRST_ASKS));
  }, [open]);

  // Escape closes, the way every overlay in the kit does.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open, onClose]);

  // A new turn always lands at the bottom of the log.
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, asks]);

  const say = (text: string) => {
    const t = now();
    const said: Turn = { who: 'you', text, time: t };

    if (HANDOFF.test(text)) {
      setTurns((prev) => [
        ...prev.filter((x) => x.who !== 'reach'),
        said,
        { who: 'hand', text: HANDOFF_SAY, ask: text, time: t },
      ]);
      setAsks([]);
      return;
    }

    const hit = match(text);
    setTurns((prev) => [
      ...prev.filter((x) => x.who !== 'reach'),
      said,
      hit
        ? { who: 'answer', answer: hit, time: t }
        : { who: 'them', text: MISS, time: t },
    ]);
    setAsks(hit ? related(hit).map((a) => a.id) : MISS_ASKS);
  };

  const hand = (text: string) => {
    onFileTicket(text);
    setHanded((h) => [...h, text]);
    setTurns((prev) => [...prev, { who: 'them', text: HANDOFF_SENT, time: now() }]);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Ask Relethe"
        aria-expanded={false}
        /* 48, which is `Compact Icon` at `md` and the largest icon box the kit
           has. The mark rather than a chat glyph: the header already has one
           for messages, and two of the same glyph meaning two different things
           is how a surface stops being read. */
        className={
          BREATHE_BUTTON + ' fixed bottom-[24px] right-[24px] z-[50] size-[48px] text-[var(--text-neutral-heading)]'
        }
      >
        {/* The disc breathes; the mark holds still. */}
        <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--surface-primary-default)] ' + PANEL_SHADOW} />
        {/* `surface="blue"` is the WHITE mark. The default is the blue one,
            which on a Blue 600 disc is invisible. */}
        <span className="relative flex">
          <Brandmark size={24} surface="blue" />
        </span>
      </button>
    );
  }

  /* The chat rule: Relethe's own turns all come from one speaker. */
  const said = turns.map((t): Said => (t.who === 'reach' ? null : { who: t.who === 'you' ? 'you' : 'relethe', time: t.time }));
  return (
    <section
      aria-label="Ask Relethe"
      className={
        'fixed bottom-[24px] right-[24px] z-[50] flex h-[504px] max-h-[calc(100vh-112px)] ' +
        'w-[320px] flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] ' +
        'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' + PANEL_SHADOW
      }
    >
      {sending !== null && (
        <ConfirmDialog
          open
          variant="compact"
          title="Send this to a person?"
          body="Someone on our team reads it and replies to your sign-in address. This is the ticket:"
          action="SEND IT"
          onConfirm={() => {
            hand(sending);
            setSending(null);
          }}
          onCancel={() => setSending(null)}
        >
          <p className={'rounded-[8px] bg-[var(--surface-primary-subtle)] p-[12px] text-[var(--text-default-heading)] ' + BODY_4A}>
            {sending}
          </p>
        </ConfirmDialog>
      )}
      <PanelBar
        title="Relethe"
        lead={
          <Brandmark size={24} />
        }
        action={<RowButton glyph={Cancel01Icon} label="Close" onClick={onClose} />}
      />

      <div
        ref={log}
        role="log"
        aria-live="polite"
        className="app-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-[16px]"
      >
        {turns.map((turn, i) => {
          const { gap, signs } = chatRun(said, i);
          if (turn.who === 'reach') {
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTurns((prev) => [
                    ...prev.filter((x) => x.who !== 'reach'),
                    { who: 'them', text: HUMAN_LEDE, time: now() },
                  ]);
                  setAsks([]);
                }}
                /* `Compact Item` 817:2126's geometry with the avatar stack in
                   the glyph slot and no trailing Check: the row opens a route
                   rather than selecting one of several. */
                className={
                  'mt-[16px] flex w-full items-center gap-[8px] rounded-[8px] bg-[var(--surface-neutral-subtle)] ' +
                  'p-[12px] text-left transition-colors hover:bg-[var(--surface-neutral-subtle-hover)]'
                }
                data-node="817:2126"
              >
                <AvatarStack people={REACH} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>{REACH_TITLE}</span>
                  <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>{REACH_SUB}</span>
                </span>
              </button>
            );
          }

          const out = turn.who === 'you';
          return (
            <div
              key={i}
              className={
                RUN + ' ' + gap + ' ' +
                (out ? 'pl-[36px]' : turn.who === 'them' && turn.lead ? '' : 'pr-[36px]')
              }
            >
              {turn.who === 'answer' ? (
                <Bubble tone="in" tail={signs}>
                  <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{turn.answer.t}</p>
                  {turn.answer.body.map((para, j) => (
                    <Para key={j} parts={para} />
                  ))}
                </Bubble>
              ) : turn.who === 'hand' ? (
                <Bubble tone="in" text={turn.text} tail={signs}>
                  <span className="flex pt-[4px]">
                    <Button
                      size="sm"
                      tone="fill"
                      disabled={handed.includes(turn.ask)}
                      onClick={() => setSending(turn.ask)}
                    >
                      {handed.includes(turn.ask) ? 'Sent to a person' : 'Send it to a person'}
                    </Button>
                  </span>
                </Bubble>
              ) : (
                <Bubble tone={out ? 'out' : 'in'} text={turn.text} tail={signs} />
              )}
              {signs && (
                <MessageMeta
                  side={out ? 'out' : 'in'}
                  time={turn.time}
                  mark={
                    out ? (
                      <Avatar name="elena-voss" person="Elena Voss" size="xs" />
                    ) : (
                      <ReletheMark />
                    )
                  }
                />
              )}
            </div>
          );
        })}

        {/* `message-suggestions` 1163:16885 — the same `Chip` row the thread
            draws, at `Size=md` for the same reason: `sm` takes the type down
            to Body 5A with it. A chip ASKS rather than filling the field,
            because the question is already written. */}
        {asks.length > 0 && (
          <div className="flex w-full flex-wrap gap-[8px] pt-[16px]" data-node="1163:16885">
            {asks.map((id) => {
              const a = byId(id);
              return a ? (
                <Chip key={id} size="md" onClick={() => say(a.t)}>
                  {a.p}
                </Chip>
              ) : null;
            })}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-[var(--border-neutral-default)]">
        <MessageField
          pad={16}
          value={draft}
          onChange={setDraft}
          onSend={(text) => {
            say(text);
            setDraft('');
          }}
          placeholder="Ask about matching, signals or billing"
          label="Ask a question"
          trailing={
            <FieldBadgeButton
              label="Send"
              glyph={SentIcon}
              onClick={() => {
                if (draft.trim()) {
                  say(draft.trim());
                  setDraft('');
                }
              }}
            />
          }
        />
      </div>
    </section>
  );
}
