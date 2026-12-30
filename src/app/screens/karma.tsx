import { useContext, useState } from 'react';
import {
  AppGoContext, Avatar, BadgeText, Button, ButtonTextCap, CaughtUp, CompactIcon, EmptyState, KarmaCount, KarmaHero, KarmaRow, KarmaSky, Icon, ModeDropdown, PageBar, Panel, PersonPeek, SectionLabel, SeeAllModal,
  StretchRow, UserMeta, usePersonLink, type AppPlace, type Glyph, BODY_4A, BODY_5A, TITLE_4B,
} from '../ds';
import { PuzzleIcon, MessageMultiple02Icon, RoomsOutlinedIcon, SalonOutlinedIcon, Tick02Icon, UserAccountIcon, UserAdd02Icon } from '../../assets/system-icons';
import { karmaLog, metOf, NEW_LOG, sumOf, TIERS, type KarmaLine } from './karmaData';
import { categoryOf, PROTOCOL_COUNT, PROTOCOLS, type Protocol } from './karmaProtocols';
import { personaFor } from './personas';
import { roomModal } from './roomsStore';
import { useInvite } from './useInvite';

/**
 * KARMA (owner's draft, 2026-12-25), where the rail had Bookmarks. The total and
 * its tier, the ledger, and every line of it; on the right, how to earn it and
 * the six tiers (owner, 2026-12-26).
 *
 * Below 1000 the right column is not drawn, so its two panels stand in the
 * middle one: how to earn right under the hero, the tiers at the end.
 */
const CARD = 'w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';
const NARROW = 'flex w-full flex-col min-[1001px]:hidden';
/** An event with nobody to show wears its category's icon. */
const GLYPH: Record<string, Glyph> = {
  account: UserAccountIcon, matches: PuzzleIcon, invites: UserAdd02Icon, rooms: RoomsOutlinedIcon, salons: SalonOutlinedIcon, giving: MessageMultiple02Icon,
};
/** Where the button goes, when it isn't where the rest of its category does. */
const DOES: Record<number, { label: string; to: AppPlace | 'invite' | 'new-room' }> = {
  5: { label: 'CONNECT AN ACCOUNT', to: 'account' },
  6: { label: 'SET YOUR AVAILABILITY', to: 'availability' },
  20: { label: 'OPEN YOUR ROOMS', to: 'rooms' }, 21: { label: 'OPEN YOUR ROOMS', to: 'rooms' }, 22: { label: 'OPEN YOUR ROOMS', to: 'rooms' },
  23: { label: 'OPEN YOUR ROOMS', to: 'rooms' }, 24: { label: 'OPEN YOUR ROOMS', to: 'rooms' }, 25: { label: 'OPEN YOUR ROOMS', to: 'rooms' },
};
const num = (n: number) => n.toLocaleString('en-US');
const signed = (n: number) => (n < 0 ? `−${num(-n)}` : `+${num(n)}`);

/** THE KARMIC LEDGER: what the total is made of, by what you helped make possible. */
function Ledger({ log }: { log: KarmaLine[] }) {
  const kept = log.filter((x) => !x.pending);
  const back = kept.filter((x) => x.points < 0 && !x.kind);
  const lost = kept.filter((x) => x.kind === 'disavowed');
  const parts = PROTOCOLS.map((c) => ({ c, list: kept.filter((x) => x.points > 0 && x.id && categoryOf(x.id) === c) })).filter((x) => x.list.length > 0);
  const most = Math.max(...parts.map((x) => sumOf(x.list)));
  const count = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;
  return (
    <Panel title="Karmic ledger" pad={0} action={<span className="-my-[2px] flex"><KarmaCount value={sumOf(log)} /></span>}>
      <div className="flex w-full flex-col gap-[20px] p-[20px]">
        {parts.map(({ c, list }) => (
          <KarmaRow key={c.key} label={c.title} points={sumOf(list)} of={most} note={`${count(list.length, 'event', 'events')}, ${metOf(list).size} of ${c.items.length} protocols`} />
        ))}
        {back.length > 0 && <KarmaRow label="Reversed" points={sumOf(back)} of={most} note={`${count(back.length, 'sign-up', 'sign-ups')} that didn’t count`} />}
        {lost.length > 0 && <KarmaRow label="Disavowed" points={sumOf(lost)} of={most} note={`${count(lost.length, 'person', 'people')}. We never say who`} />}
      </div>
    </Panel>
  );
}

function HistoryRow({ x }: { x: KarmaLine }) {
  const p = x.who ? personaFor({ name: x.who }) : undefined;
  const who = { name: x.who, handle: p?.handle, avatar: p?.avatar };
  const open = usePersonLink(who);
  return (
    <StretchRow className="px-[20px] py-[12px]">
      <UserMeta
        size="small"
        art={x.who ? <PersonPeek who={who}><Avatar name={p?.avatar} person={x.who} size="lg" /></PersonPeek> : <CompactIcon glyph={(x.id && GLYPH[categoryOf(x.id)?.key ?? '']) || UserAccountIcon} tone="neutral" />}
        name={x.who ?? x.name}
        time={x.kind === 'disavowed' ? undefined : new Date(`${x.on}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        detail={x.what}
        onOpen={x.who ? open : undefined}
        trailing={x.pending ? <BadgeText>{`${signed(x.points)} pending`}</BadgeText> : <span className={'tabular-nums ' + (x.points < 0 ? 'text-[var(--data-negative)] ' : 'text-[var(--data-positive)] ') + TITLE_4B}>{signed(x.points)}</span>}
      />
    </StretchRow>
  );
}

const WHICH = [{ key: 'all', label: 'All' }, { key: 'earned', label: 'Earned' }, { key: 'reversed', label: 'Lost' }] as const;
type Which = (typeof WHICH)[number]['key'];

function History({ log }: { log: KarmaLine[] }) {
  const [which, setWhich] = useState<Which>('all');
  const [many, setMany] = useState(6);
  const list = log.filter((x) => which === 'all' || (!x.pending && (which === 'earned') === x.points > 0));
  const shown = list.slice(0, many);
  const months = [...new Set(shown.map((x) => x.on.slice(0, 7)))];
  return (
    <section className="relative w-full rounded-[16px] bg-[var(--surface-neutral-default)]">
      {/* Not clipped, so the menu can hang past the card. */}
      <div className="[&>div]:rounded-t-[16px]">
        <PageBar
          title="Karmic events"
          trailing={
            <ModeDropdown
              label="Which karma"
              value={which}
              items={[...WHICH]}
              onPick={(k) => {
                setWhich(k);
                setMany(6);
              }}
            />
          }
        />
      </div>
      {list.length === 0 && <EmptyState kind="empty" title="No karma yet" body="Invite someone you’d vouch for, and it starts here." />}
      {months.map((m) => (
        <div key={m} className="border-b border-[var(--border-neutral-default)]">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral-default)] px-[20px] py-[12px]">
            <h3 className="flex"><SectionLabel>{new Date(`${m}-15T12:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()}</SectionLabel></h3>
            {/* The whole month, whether or not all of it is on show. */}
            <SectionLabel>{signed(sumOf(list.filter((x) => x.on.startsWith(m))))} KARMA</SectionLabel>
          </div>
          {shown.filter((x) => x.on.startsWith(m)).map((x) => <HistoryRow key={x.on + (x.who ?? x.name) + x.what} x={x} />)}
        </div>
      ))}
      {many < list.length && <div className="flex justify-center p-[20px]"><ButtonTextCap onClick={() => setMany(many + 10)}>Show earlier</ButtonTextCap></div>}
      {list.length > 0 && many >= list.length && <CaughtUp />}
    </section>
  );
}

const LEDE = 'text-[var(--text-default-subtle)] ' + BODY_4A;

/** Done, or reached: white on Green 600 (owner, 2026-12-30). */
const Done = ({ label }: { label: string }) => (
  <span role="img" aria-label={label} className="grid size-[16px] shrink-0 place-items-center rounded-full bg-[var(--surface-success-default)] text-[var(--icons-neutral-on-color)]">
    <Icon as={Tick02Icon} size={12} />
  </span>
);

function SixTiers({ total }: { total: number }) {
  const at = TIERS.reduce((k, t, i) => (total >= t.from ? i : k), 0);
  return (
    <Panel title="The six tiers" pad={0} action={null}>
      <p className={'border-b border-[var(--border-neutral-default)] p-[16px] ' + LEDE}>Six stages of accumulated trust and prestige, from your first setup to sustained stewardship.</p>
      <ol className="w-full">
        {TIERS.map((t, i) => (
          <li
            key={t.name}
            aria-current={i === at || undefined}
            className="flex w-full items-center gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px] last:border-b-0"
          >
            <span className="relative size-[56px] shrink-0"><KarmaSky tier={i + 1} round radius={18} /></span>
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <div className="flex items-center gap-[6px]">
                <h3 className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{t.name}</h3>
                {i <= at && <Done label={i === at ? 'You’re here' : 'Reached'} />}
                {i === at + 1 && <BadgeText>{`${num(t.from - total)} to go`}</BadgeText>}
              </div>
              <p className={'tabular-nums text-[var(--text-default-body)] ' + BODY_5A}>
                {TIERS[i + 1] ? `${num(t.from)} to ${num(TIERS[i + 1].from - 1)} karma` : `${num(t.from)} karma and up`}
              </p>
              <p className={'truncate text-[var(--text-default-subtle)] ' + BODY_5A}>{t.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function ProtocolRow({ x, done }: { x: Protocol; done?: boolean }) {
  return (
    <li className="flex w-full items-center gap-[12px]">
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className={'flex items-center gap-[6px] text-[var(--text-default-heading)] ' + TITLE_4B}>
          {x.title}
          {done && <Done label="Done" />}
        </p>
        <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{x.how}</p>
      </div>
      <KarmaCount plus value={x.karma} />
    </li>
  );
}

/** ALL 42, category by category, listed as a salon's people are, with no rule between
 *  two rows (owner, 2026-12-30). */
function Protocols({ met, onClose }: { met: Set<number>; onClose: () => void }) {
  return (
    <SeeAllModal title="Karma protocols" count={PROTOCOL_COUNT} onClose={onClose}>
      <div data-component="karma-protocols" className="-mt-[8px] flex w-full flex-col">
        {PROTOCOLS.map((c) => (
          <section key={c.key} className="flex w-full flex-col gap-[16px] border-b border-[var(--border-neutral-default)] p-[20px]">
            <div className="flex items-center justify-between gap-[8px]">
              <h3 className="flex"><SectionLabel>{c.title.toUpperCase()}</SectionLabel></h3>
              <span className="shrink-0 whitespace-nowrap"><SectionLabel>{`${c.items.filter((x) => met.has(x.id)).length} OF ${c.items.length}`}</SectionLabel></span>
            </div>
            <ul className="flex w-full flex-col gap-[16px]">
              {c.items.map((x) => <ProtocolRow key={x.id} x={x} done={met.has(x.id)} />)}
            </ul>
          </section>
        ))}
        <section className="flex w-full flex-col gap-[8px] px-[20px] pt-[20px]">
          <h3 className="flex"><SectionLabel>NEVER EARNS KARMA</SectionLabel></h3>
          <p className={LEDE}>Likes, claps, thumbs-downs, replies, echoes, follows and saves. They show what people react to, not what you’ve helped make possible.</p>
        </section>
      </div>
    </SeeAllModal>
  );
}

/** What is left in the first category you haven't finished, and the button that starts
 *  the one on top (owner, 2026-12-30). */
function HowToEarn({ log }: { log: KarmaLine[] }) {
  const invite = useInvite();
  const go = useContext(AppGoContext);
  const [all, setAll] = useState(false);
  const met = metOf(log);
  const c = PROTOCOLS.find((k) => k.items.some((x) => !met.has(x.id))) ?? PROTOCOLS[2];
  const left = c.items.filter((x) => !met.has(x.id)).slice(0, 4);
  const does = DOES[left[0]?.id] ?? c.does;
  const start = () => {
    if (does.to === 'invite') invite();
    else if (does.to === 'new-room') roomModal.set({ k: 'create' });
    else go?.(does.to);
  };
  return (
    <Panel title="How to earn it" pad={0} onAction={() => setAll(true)}>
      <p className={'border-b border-[var(--border-neutral-default)] p-[16px] ' + LEDE}>Karma reflects what you help make possible for others across Relethe.</p>
      <div className="flex w-full flex-col gap-[16px] p-[16px]">
        <h3 className="flex"><SectionLabel>{c.title.toUpperCase()}</SectionLabel></h3>
        <ul className="flex w-full flex-col gap-[16px]">
          {left.map((x) => <ProtocolRow key={x.id} x={x} />)}
        </ul>
        <div className="flex w-full pt-[8px]"><Button block tone="outline" onClick={start}>{does.label}</Button></div>
      </div>
      {all && <Protocols met={met} onClose={() => setAll(false)} />}
    </Panel>
  );
}

/** `empty` is PRODUCTION's new user, who has only set up. */
export function KarmaView({ empty = false, onBack }: { empty?: boolean; onBack?: () => void }) {
  const all = karmaLog.use();
  const log = empty ? NEW_LOG : all;
  const total = sumOf(log);
  return (
    <div className="flex w-full flex-col gap-[20px]">
      <div className={CARD}>
        <PageBar title="Karma" trailing={null} onBack={onBack} />
        <div className="flex flex-col gap-[16px] p-[20px] max-[480px]:p-[12px]">
          <KarmaHero total={total} tiers={TIERS} />
          <p className={'rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px] text-[var(--text-default-heading)] ' + BODY_4A}>
            Karma is a record of what you’ve added to Relethe. It builds up and it stays. You can’t spend it, send it or buy it, and time away never costs you a tier.
          </p>
        </div>
      </div>
      <div className={NARROW}><HowToEarn log={log} /></div>
      {log.length > 0 && <div id="ledger" className="scroll-mt-[96px]"><Ledger log={log} /></div>}
      <History log={log} />
      <div className={NARROW}><SixTiers total={total} /></div>
    </div>
  );
}

export function KarmaAside({ empty = false }: { empty?: boolean }) {
  const all = karmaLog.use();
  const log = empty ? NEW_LOG : all;
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px]">
      <HowToEarn log={log} />
      <SixTiers total={sumOf(log)} />
    </aside>
  );
}
