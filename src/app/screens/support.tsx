import { useState } from 'react';
import {
  BadgeText, Button, Chip, CompactIcon, Hint, Icon, IllustratedCard, InfoBanner,
  DiscardDialog, Label, Modal, SearchBar, useLeave, BODY_3A, BODY_4A, BODY_6, TITLE_3, TITLE_5,
} from '../ds';
import { ArrowDown01SharpIcon, ArrowRight01SharpIcon, Cancel01Icon } from '../../assets/system-icons';
import { PanelBar, RULE, RowButton } from './synthesizerKit';
import jazzArt from '../../assets/app/jazz-in-town.webp';
import {
  ANSWERS, CATEGORIES, COMPLAINTS, HUMAN, TICKETS, TICKET_STATE, TRIAGE_LEDE,
  TRIAGE_NOTE, type Category, type Complaint, type Part, type Ticket,
  type TicketState,
} from './supportData';

/**
 * SUPPORT — the page behind the dropdown's `Support` row.
 *
 * NO FIGMA FRAME EXISTS. The designer's own `What's left` note 1576:29436
 * lists Support as outstanding, which is why that row has been landing on the
 * unbuilt card. A prototype supplied the page; this is that prototype
 * re-expressed in the kit, the same translation the notifications page got.
 * Every box here is a component that already exists:
 *
 *     the bars          `PanelBar` from the synthesizer kit, a fixed 52
 *     the leading tile  `Compact Icon` 810:8511, `p-12` on a radius 8
 *     the options       `Chip` 863:4043 at `Type=choice`, `Size=md`
 *     the field labels  `Label` 1281:25239, uppercase Body 6B
 *     the field notes   `Hint` 771:5482
 *     a ticket's state  `Badge Text` 863:3236
 *     the counts        `Nob` 1449:37012
 *     the receipts      `Info Banner` 1107:17298
 *     the person card   `card-playful-illustrated` 907:22465
 *     the search        `search-bar` 907:22405
 *     a complaint form  `Modal` 1071:18045
 *
 * THE LEFT COLUMN IS A CARD, NOT A RAIL, and this is the one page in the app
 * where that slot holds something other than a `Sidebar`. The reason is in the
 * content: complaints are not navigation. They are six focused tasks, so they
 * sit in a panel and open a modal rather than swapping the middle column.
 *
 * THE CARD HAS NO RING. `Panel` 936:8393 and the notification cards are
 * `rounded-16` on white with no stroke; the synthesizer's `CARD` carries a 1px
 * inset ring because its own frames state one. With no frame to read, this
 * follows the dominant convention rather than the synthesizer's exception,
 * which is why `CARD` is local here instead of imported from that kit.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

/** The crop the five settings asides state for a square artwork inside a 140
 *  band. Every square image in `assets/app` is 944, so it is the same crop. */
const CARD_ART_CROP = { height: '228.571%', top: '-64.595%' };

/** A run with blue phrases — the shape the settings tips and the notification
 *  lines already use, so a link inside a sentence is one thing everywhere. */
function Parts({ parts, className }: { parts: Part[]; className: string }) {
  return (
    <p className={className}>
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

/** The disclosure mark on a row that opens. `arrow-down-01-sharp` is the one
 *  the settings dropdowns and the synthesizer rows already turn. */
function Caret({ open }: { open: boolean }) {
  return (
    <span
      className={
        'flex shrink-0 text-[var(--icons-neutral-default)] transition-transform ' +
        (open ? 'rotate-180' : '')
      }
    >
      <Icon as={ArrowDown01SharpIcon} size={16} />
    </span>
  );
}

/** One group of options. `Chip` at `Type=choice`: grey-fill while unpicked,
 *  the blue `State=active` once picked, which is the kit's own pair for this
 *  rather than two fills invented here. */
function ChipField({
  label, opts, picked, onPick,
}: {
  label: string;
  opts: string[];
  picked: string[];
  onPick: (o: string) => void;
}) {
  return (
    <div className="flex w-full flex-col items-start gap-[8px]">
      <Label caps>{label}</Label>
      <div className="flex w-full flex-wrap gap-[8px]">
        {opts.map((o) => (
          <Chip
            key={o}
            type="choice"
            size="md"
            style="grey-fill"
            active={picked.includes(o)}
            onClick={() => onPick(o)}
          >
            {o}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/**
 * The one field on this page that is ever required.
 *
 * `SettingsField` 1278:26470 is the kit's field and it is single-line: the same
 * radius 8, the same 1px inset `border/neutral/default`, the same Body 4A, at
 * `px-16` over a 20 line inside `py-8` + `py-4` + `py-2`. The kit has no
 * multi-line field, so this is that box with the three stacked paddings
 * collapsed into the 14 they sum to and `rows` in place of a stated height.
 */
function LongField({
  id, ph, value, onChange,
}: {
  id: string;
  ph: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <textarea
      id={id}
      rows={3}
      placeholder={ph}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      className={
        'w-full resize-none rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] ' +
        'px-[16px] py-[14px] text-[var(--text-default-body)] outline-none ' +
        'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus:shadow-[inset_0_0_0_1px_var(--border-primary-default)] ' +
        'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
      }
      data-node="1278:26470"
    />
  );
}

/** What every form on the page holds, so the category rows and the complaint
 *  modal keep one shape between them rather than two that drift. */
function useForm(one?: boolean) {
  const [picked, setPicked] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [who, setWho] = useState('');
  const [said, setSaid] = useState('');
  const [sent, setSent] = useState(false);

  const pick = (o: string) =>
    setPicked((xs) =>
      one ? (xs[0] === o ? [] : [o]) : xs.includes(o) ? xs.filter((x) => x !== o) : [...xs, o],
    );
  /** `sel` is always single-select; it is held as an array so both groups read
   *  the same way at the call site. */
  const choose = (o: string) => setChosen((xs) => (xs[0] === o ? [] : [o]));

  return { picked, pick, chosen, choose, who, setWho, said, setSaid, sent, setSent };
}

/** The send row that closes every form: the note on the left, the one action
 *  on the right, disabled until the required field has something in it. The
 *  page's own rule is that a half-filled form sends nothing at all. */
function SendRow({ note, ready, onSend }: { note: string; ready: boolean; onSend: () => void }) {
  return (
    <div className="flex w-full items-center gap-[12px]">
      <span className="min-w-0 flex-1">
        <Hint>{note}</Hint>
      </span>
      <Button tone="fill" disabled={!ready} onClick={onSend}>Send</Button>
    </div>
  );
}

// -------------------------------------------------------------- middle column

/** One FAQ row: the question, opening into its answer. `px-16 py-12` with the
 *  rule inset, like every list in the kit. */
function AnswerRow({
  a, open, onToggle, last,
}: {
  a: (typeof ANSWERS)[number];
  open: boolean;
  onToggle: () => void;
  last: boolean;
}) {
  return (
    <div className={'flex w-full flex-col items-start ' + (last ? '' : RULE)}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={
          'flex w-full items-center gap-[8px] px-[16px] py-[12px] text-left transition-colors ' +
          'hover:bg-[var(--surface-neutral-subtle)]'
        }
      >
        {/* TITLE 3, not Body 4A. A question is the heading of the answer that
            drops out from under it, and `how-can-we-help` is a list of
            headings; at Body 4A it was the same size and weight as the answer
            prose, so an open row read as one undifferentiated paragraph. */}
        <span className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + TITLE_3}>{a.t}</span>
        <Caret open={open} />
      </button>
      {open && (
        <div className="flex w-full flex-col items-start gap-[8px] px-[16px] pb-[16px]">
          {a.body.map((para, i) => (
            <Parts key={i} parts={para} className={'w-full text-[var(--text-default-subtle)] ' + BODY_4A} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * One triage category.
 *
 * THE ROUTE COMES BEFORE ANY FIELD. Where a page fixes the thing outright it
 * is offered first, because a form that duplicates a working surface is a
 * slower way to the same place. The lede says as much: some of these are
 * faster to fix yourself, and the page says so before asking you to type.
 */
function CategoryRow({
  c, open, onToggle, last,
}: {
  c: Category;
  open: boolean;
  onToggle: () => void;
  last: boolean;
}) {
  const f = useForm(c.pick?.one);
  const id = 'support-' + c.id;

  return (
    <div className={'flex w-full flex-col items-start ' + (last ? '' : RULE)}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={
          'flex w-full items-center gap-[12px] p-[16px] text-left transition-colors ' +
          'hover:bg-[var(--surface-neutral-subtle)]'
        }
      >
        <CompactIcon glyph={c.glyph} />
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="flex items-center gap-[8px]">
            <span className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_5}>{c.t}</span>
            {f.sent && <BadgeText tone="success">Sent</BadgeText>}
          </span>
          {/* Once it is sent the receipt replaces the pitch: the second line is
              whatever is true about the row now. */}
          <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>
            {f.sent ? c.receipt : c.s}
          </span>
        </span>
        <Caret open={open} />
      </button>

      {open && !f.sent && (
        <div className="flex w-full flex-col items-start gap-[12px] px-[16px] pb-[16px]">
          {c.route && (
            <div className="flex w-full flex-col items-start gap-[8px] rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle)] p-[12px]">
              <p className={'w-full text-[var(--text-default-heading)] ' + BODY_4A}>{c.route.lede}</p>
              {c.route.links.map((l) => (
                <span
                  key={l.t}
                  className={
                    'flex w-full items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
                    'bg-[var(--surface-neutral-default)] ' +
                    'px-[12px] py-[8px]'
                  }
                >
                  <span className={'shrink-0 text-[var(--text-primary-default)] ' + TITLE_5}>{l.t}</span>
                  <span className={'min-w-0 flex-1 truncate text-[var(--text-default-subtle)] ' + BODY_6}>
                    {l.d}
                  </span>
                  <span className="flex shrink-0 text-[var(--icons-primary-default)]">
                    <Icon as={ArrowRight01SharpIcon} size={16} />
                  </span>
                </span>
              ))}
            </div>
          )}

          {c.sel && <ChipField label={c.sel.label} opts={c.sel.opts} picked={f.chosen} onPick={f.choose} />}
          {c.pick && <ChipField label={c.pick.label} opts={c.pick.opts} picked={f.picked} onPick={f.pick} />}

          <div className="flex w-full flex-col items-start gap-[8px]">
            <Label caps htmlFor={id} type="required">In your words</Label>
            <LongField id={id} ph={c.ph} value={f.said} onChange={f.setSaid} />
          </div>

          <SendRow
            note={c.fnote ?? 'Nothing is sent until you press send.'}
            ready={Boolean(f.said.trim())}
            onSend={() => f.setSent(true)}
          />
        </div>
      )}
    </div>
  );
}

export function SupportView({ query }: { query: string }) {
  const [openQ, setOpenQ] = useState<string | null>(null);
  const [openC, setOpenC] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const shown = ANSWERS.filter((a) => {
    if (!q) return true;
    const flat = [a.t, a.p, ...a.body.flat().map((p) => (typeof p === 'string' ? p : p.link))].join(' ');
    return flat.toLowerCase().includes(q);
  });

  return (
    <>
      <div className={CARD}>
        {/* The count is scoped to what is on screen, the way the notification
            buckets are: a filtered list that still says fourteen is lying
            about the list under it. */}
        <PanelBar title="How can we help?" count={shown.length} />
        {shown.length === 0 ? (
          <p className={'w-full px-[16px] py-[32px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>
            Nothing here matches that. Tell us what happened below, or write to a person.
          </p>
        ) : (
          shown.map((a, i) => (
            <AnswerRow
              key={a.id}
              a={a}
              open={openQ === a.id}
              onToggle={() => setOpenQ(openQ === a.id ? null : a.id)}
              last={i === shown.length - 1}
            />
          ))
        )}
      </div>

      <div className={CARD}>
        <PanelBar title="Tell us what happened" />
        <p className={'w-full px-[16px] pb-[12px] pt-[16px] text-[var(--text-default-subtle)] ' + BODY_4A}>
          {TRIAGE_LEDE}
        </p>
        {CATEGORIES.map((c, i) => (
          <CategoryRow
            key={c.id}
            c={c}
            open={openC === c.id}
            onToggle={() => setOpenC(openC === c.id ? null : c.id)}
            last={i === CATEGORIES.length - 1}
          />
        ))}
        <Parts
          parts={TRIAGE_NOTE}
          className={
            'w-full border-t border-[var(--border-neutral-default)] px-[16px] pb-[20px] pt-[16px] ' +
            'text-[var(--text-default-subtle)] ' + BODY_6
          }
        />
      </div>
    </>
  );
}

// ---------------------------------------------------------------- left column

export function SupportComplaints() {
  const [open, setOpen] = useState<Complaint | null>(null);
  return (
    <>
      <div className={CARD}>
        <PanelBar title="Feedback and complaints" />
        {COMPLAINTS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setOpen(c)}
            className={
              'flex w-full items-center gap-[12px] p-[12px] text-left transition-colors ' +
              'hover:bg-[var(--surface-neutral-subtle)] ' + (i === COMPLAINTS.length - 1 ? '' : RULE)
            }
          >
            <CompactIcon glyph={c.glyph} />
            {/* BODY 3A, which is what a `Nav Item` at `lg` sets an unselected
                row in. This column stands where every other page puts a
                `Sidebar`, so it has to read at the same size as one: at Title
                5 it was 13px against their 16, and the support page looked
                like it had been built to a smaller grid than the rest of the
                product. Nothing here is ever selected, so BODY 3A throughout
                and no Title 3 counterpart. */}
            <span className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_3A}>{c.t}</span>
          </button>
        ))}
      </div>
      {/* Keyed by the complaint, so opening a second one starts a fresh form
          rather than inheriting the first one's answers. */}
      {open && <ComplaintModal key={open.id} c={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** A complaint is a focused task and the column is 248, so each one opens in
 *  the kit's `Modal` rather than expanding in place. */
function ComplaintModal({ c, onClose }: { c: Complaint; onClose: () => void }) {
  const f = useForm(c.pick?.one);
  const id = 'complaint-' + c.id;
  const title = c.full ?? c.t;
  const typed = Boolean(f.said.trim() || f.who.trim() || f.picked.length || f.chosen.length);
  const guard = useLeave(typed && !f.sent, onClose);

  return (
    <Modal open onClose={guard.leave} label={title} top="tall">
      <DiscardDialog guard={guard} title="Leave this unsent?" body="Nothing has been sent, and what you’ve written will be lost." />
      <PanelBar title={title} action={<RowButton glyph={Cancel01Icon} label="Close" onClick={guard.leave} />} />
      {f.sent ? (
        <div className="flex w-full flex-col items-start gap-[16px] p-[16px]">
          <InfoBanner title="Sent" body={c.receipt} />
          <div className="flex w-full items-center justify-end">
            <Button tone="fill" onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-start gap-[12px] p-[16px]">
          <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_4A}>{c.lede}</p>

          {c.txt && (
            <div className="flex w-full flex-col items-start gap-[8px]">
              <Label caps htmlFor={id + '-who'}>{c.txt.label}</Label>
              <input
                id={id + '-who'}
                value={f.who}
                onChange={(e) => f.setWho(e.currentTarget.value)}
                placeholder={c.txt.ph}
                className={
                  'w-full rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] ' +
                  'px-[16px] py-[14px] text-[var(--text-default-body)] outline-none ' +
                  'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus:shadow-[inset_0_0_0_1px_var(--border-primary-default)] ' +
                  'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                }
                data-node="1278:26470"
              />
            </div>
          )}

          {c.sel && <ChipField label={c.sel.label} opts={c.sel.opts} picked={f.chosen} onPick={f.choose} />}
          {c.pick && <ChipField label={c.pick.label} opts={c.pick.opts} picked={f.picked} onPick={f.pick} />}

          <div className="flex w-full flex-col items-start gap-[8px]">
            <Label caps htmlFor={id} type="required">In your words</Label>
            <LongField id={id} ph={c.ph} value={f.said} onChange={f.setSaid} />
          </div>

          <SendRow note={c.note} ready={Boolean(f.said.trim())} onSend={() => f.setSent(true)} />
        </div>
      )}
    </Modal>
  );
}

// --------------------------------------------------------------- right column

/** A ticket's state as a `Badge Text` tone. Open is the live one and reads
 *  blue; closed is the quiet success; reviewing is neutral, because a ticket
 *  somebody is still reading is not yet good news. */
const TICKET_TONE: Record<TicketState, 'primary' | 'neutral' | 'success'> = {
  open: 'primary',
  review: 'neutral',
  closed: 'success',
};

export function SupportAside({
  query, onQuery, tickets = TICKETS, onTalk,
}: {
  query: string;
  onQuery: (v: string) => void;
  /** Live, because the assistant files into this list when it hands a question
   *  to a person. Defaults to the seed so the aside still renders on its own. */
  tickets?: Ticket[];
  onTalk?: () => void;
}) {
  const live = tickets.filter((t) => t.st !== 'closed').length;
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none">
      {/* The same `SearchBar` the matches rail and the notifications aside
          place. It filters the answers in the middle column, which is why the
          query is held above both and handed down. */}
      <SearchBar placeholder="Search help" value={query} onChange={onQuery} />

      {/* BLUE 50, which is `card-playful-illustrated`'s own default and what
          every other instance of this card in the file is filled with. It was
          carrying `surface="neutral"` — white on the page's grey — on the
          theory that a support surface should stay quiet, which got it exactly
          backwards: white is what the two panels around it already are, so the
          one card in the column that is an OFFER rather than a list looked
          like a third list. Blue 50 is the fill that marks it as the thing to
          reach for.

          THE FOOTNOTE IS GONE. "Usually answered within a day. Anything filed
          as a complaint is answered sooner." was a service-level promise in
          12px placeholder grey under a button, which is the worst place in the
          product to put one: too small to be read as a commitment, too
          specific to be safe if it slips, and it pushed the card past its
          `text-group` so the art band and the action no longer sat where the
          other five instances put them. The card asks; the ticket list below
          reports. */}
      <IllustratedCard
        variant="light"
        title={HUMAN.title}
        art={jazzArt}
        artCrop={CARD_ART_CROP}
        action={HUMAN.go}
        onAction={onTalk}
        body={HUMAN.say}
      />

      <div className={CARD}>
        <PanelBar title="Your tickets" count={live} />
        {tickets.map((t, i) => (
          <div
            key={t.ref}
            className={
              'flex w-full flex-col items-start gap-[6px] p-[16px] ' +
              (i === tickets.length - 1 ? '' : RULE)
            }
          >
            {/* `items-start`, because `Badge Text` hugs its label and a stretch
                column would pull it to the full 288. */}
            <div className="flex w-full items-start gap-[8px]">
              {/* TITLE 3. A ticket's subject is the heading of the three
                  lines under it — summary, then reference and date — and at
                  Title 5 it was SMALLER than the Body 4A summary it heads. */}
              <span className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + TITLE_3}>{t.t}</span>
              <BadgeText tone={TICKET_TONE[t.st]}>{TICKET_STATE[t.st]}</BadgeText>
            </div>
            <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_4A}>{t.d}</p>
            <Hint>{`#${t.ref} · ${t.m}`}</Hint>
          </div>
        ))}
      </div>
    </aside>
  );
}
