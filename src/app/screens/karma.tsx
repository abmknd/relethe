import { useState } from 'react';
import {
  Avatar, BadgeText, Button, ButtonTextCap, CaughtUp, CompactIcon, EmptyState, KarmaCount, KarmaHero, KarmaRow, KarmaSky, ModeDropdown, PageBar, Panel, PersonPeek, SectionLabel,
  StretchRow, UserMeta, usePersonLink, BODY_3A, BODY_4A, BODY_5A, TITLE_4B,
} from '../ds';
import { MessageMultiple02Icon, RoomsOutlinedIcon, SalonOutlinedIcon, UserAccountIcon } from '../../assets/system-icons';
import { ENDORSED_KARMA, karmaLog, sumOf, TIERS, type KarmaLine } from './karmaData';
import { personaFor } from './personas';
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
const num = (n: number) => n.toLocaleString('en-US');
const signed = (n: number) => (n < 0 ? `−${num(-n)}` : `+${num(n)}`);

/** THE LEDGER: what the total is made of, source by source. */
function Ledger({ log }: { log: KarmaLine[] }) {
  const meets = log.filter((x) => x.points === 6);
  const joins = log.filter((x) => x.points === 3);
  const back = log.filter((x) => x.points < 0 && !x.kind);
  const lost = log.filter((x) => x.kind === 'disavowed');
  const praise = log.filter((x) => x.kind === 'endorsed');
  const most = Math.max(sumOf(meets), sumOf(joins), sumOf(praise));
  const count = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;
  return (
    <Panel title="Ledger" pad={0} action={<span className="-my-[2px] flex"><KarmaCount value={sumOf(log)} /></span>}>
      <div className="flex w-full flex-col gap-[20px] p-[20px]">
        <KarmaRow label="First meetings" points={sumOf(meets)} of={most} note={`${count(meets.length, 'person', 'people')} you invited, 6 each`} />
        <KarmaRow label="Sign-ups from your invites" points={sumOf(joins)} of={most} note={`${count(joins.length, 'account', 'accounts')}, 3 each`} />
        {praise.length > 0 && <KarmaRow label="Endorsements" points={sumOf(praise)} of={most} note={`${count(praise.length, 'person', 'people')} endorsed you, ${ENDORSED_KARMA} each`} />}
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
        art={x.who ? <PersonPeek who={who}><Avatar name={p?.avatar} person={x.who} size="lg" /></PersonPeek> : <CompactIcon glyph={UserAccountIcon} tone="neutral" />}
        name={x.who ?? x.name}
        time={x.kind === 'disavowed' ? undefined : new Date(`${x.on}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        detail={x.what}
        onOpen={x.who ? open : undefined}
        trailing={<span className={'tabular-nums ' + (x.points < 0 ? 'text-[var(--data-negative)] ' : 'text-[var(--data-positive)] ') + TITLE_4B}>{signed(x.points)}</span>}
      />
    </StretchRow>
  );
}

const WHICH = [{ key: 'all', label: 'All' }, { key: 'earned', label: 'Earned' }, { key: 'reversed', label: 'Lost' }] as const;
type Which = (typeof WHICH)[number]['key'];

function History({ log }: { log: KarmaLine[] }) {
  const [which, setWhich] = useState<Which>('all');
  const [many, setMany] = useState(6);
  const list = log.filter((x) => which === 'all' || (which === 'earned') === x.points > 0);
  const shown = list.slice(0, many);
  const months = [...new Set(shown.map((x) => x.on.slice(0, 7)))];
  return (
    <section className="relative w-full rounded-[16px] bg-[var(--surface-neutral-default)]">
      {/* Not clipped, so the menu can hang past the card. */}
      <div className="[&>div]:rounded-t-[16px]">
        <PageBar
          title="History"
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

function SixTiers({ total }: { total: number }) {
  const at = TIERS.reduce((k, t, i) => (total >= t.from ? i : k), 0);
  return (
    <Panel title="The six tiers" pad={0} action={null}>
      <ol className="w-full">
        {TIERS.map((t, i) => (
          <li
            key={t.name}
            aria-current={i === at || undefined}
            className={'flex w-full items-center gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px] last:rounded-b-[16px] last:border-b-0 ' + (i === at ? 'bg-[var(--surface-primary-subtle)]' : '')}
          >
            <span className="relative size-[56px] shrink-0"><KarmaSky tier={i + 1} round radius={18} /></span>
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <div className="flex flex-wrap items-center gap-x-[6px] gap-y-[4px]">
                <h3 className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{t.name}</h3>
                {i < at && <BadgeText tone="success">Reached</BadgeText>}
                {i === at && <BadgeText tone="on-color">You’re here</BadgeText>}
                {i === at + 1 && <BadgeText>{`${num(t.from - total)} to go`}</BadgeText>}
              </div>
              <p className={'tabular-nums text-[var(--text-default-body)] ' + BODY_5A}>
                {TIERS[i + 1] ? `${num(t.from)} to ${num(TIERS[i + 1].from - 1)} karma` : `${num(t.from)} karma and up`}
              </p>
              <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{t.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

const LATER = [
  { label: 'Adding to a conversation', glyph: MessageMultiple02Icon },
  { label: 'Looking after a room', glyph: RoomsOutlinedIcon },
  { label: 'Hosting or joining in a salon', glyph: SalonOutlinedIcon },
];

function HowToEarn() {
  const invite = useInvite();
  const part = 'flex w-full flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px] last:border-b-0';
  const say = 'text-[var(--text-default-subtle)] ' + BODY_5A;
  const earns = (points: number, when: string) => (
    <div className="flex items-center gap-[12px]">
      <span className="flex w-[52px] shrink-0"><KarmaCount plus value={points} /></span>
      <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{when}</p>
    </div>
  );
  return (
    <Panel title="How to earn it" pad={0} action={null}>
      <div className={part}>
        <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Bring in someone you’d vouch for, and be good to meet.</p>
        {earns(3, 'when they sign up')}
        {earns(6, 'when they take their first meeting')}
        {earns(ENDORSED_KARMA, 'when someone you’ve met endorses you')}
        <Button block tone="fill" onClick={invite}>INVITE SOMEONE</Button>
      </div>
      <div className={part}>
        <SectionLabel>NOT EARNING YET</SectionLabel>
        <p className={say}>We’re still deciding if and how these should count.</p>
        <ul className="flex flex-col gap-[8px]">
          {LATER.map((x) => (
            <li key={x.label} className={'flex items-center gap-[8px] text-[var(--text-default-body)] ' + BODY_4A}>
              <CompactIcon glyph={x.glyph} tile={32} tone="neutral" />
              {x.label}
            </li>
          ))}
        </ul>
      </div>
      <div className={part}>
        <SectionLabel>NEVER EARNS KARMA</SectionLabel>
        <p className={say}>Likes, replies, echoes and followers. Those show what people react to, not what you’ve added.</p>
      </div>
    </Panel>
  );
}

/** `empty` is PRODUCTION's new user, who has invited nobody yet. */
export function KarmaView({ empty = false, onBack }: { empty?: boolean; onBack?: () => void }) {
  const all = karmaLog.use();
  const log = empty ? [] : all;
  const total = sumOf(log);
  return (
    <div className="flex w-full flex-col gap-[20px]">
      <div className={CARD}>
        <PageBar title="Karma" trailing={null} onBack={onBack} />
        <div className="flex flex-col gap-[16px] p-[20px] max-[480px]:p-[12px]">
          <KarmaHero total={total} tiers={TIERS} />
          <p className={'text-[var(--text-default-body)] ' + BODY_3A}>
            Karma is a record of what you’ve added to Relethe. It builds up and it stays. You can’t spend it, send it or buy it, and time away never costs you a tier.
          </p>
        </div>
      </div>
      <div className={NARROW}><HowToEarn /></div>
      {log.length > 0 && <div id="ledger" className="scroll-mt-[96px]"><Ledger log={log} /></div>}
      <History log={log} />
      <div className={NARROW}><SixTiers total={total} /></div>
    </div>
  );
}

export function KarmaAside({ empty = false }: { empty?: boolean }) {
  const all = karmaLog.use();
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px]">
      <HowToEarn />
      <SixTiers total={sumOf(empty ? [] : all)} />
    </aside>
  );
}
