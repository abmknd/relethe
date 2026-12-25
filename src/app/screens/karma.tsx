import { useState, type ReactNode } from 'react';
import {
  Avatar, BadgeText, Button, ButtonTextCap, EmptyState, Icon, InfoBanner, KarmaHero, KarmaRow, KarmaSky, ModeDropdown, PageBar, Panel, PersonPeek, usePersonLink,
  BODY_3A, BODY_4A, BODY_5A, TITLE_2, TITLE_3, TITLE_4B,
} from '../ds';
import { CheckmarkBadge02Icon, MessageMultiple02Icon, RoomsOutlinedIcon, SalonOutlinedIcon, UserAccountIcon } from '../../assets/system-icons';
import { KARMA_LOG, sumOf, TIERS, type KarmaLine } from './karmaData';
import { personaFor } from './personas';
import { useInvite } from './useInvite';

/**
 * KARMA (owner's draft, 2026-12-25), where the rail had Bookmarks. The total and
 * its tier, where it came from, every line of it, and what the six tiers are.
 *
 * Below 1000 the right column is not drawn, so its two cards stand in the
 * middle one: how to earn right under the hero, what a tier says at the end.
 */
const CARD = 'w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';
const NARROW = 'flex w-full flex-col min-[1001px]:hidden';
const num = (n: number) => n.toLocaleString('en-US');
const signed = (n: number) => (n < 0 ? `−${num(-n)}` : `+${num(n)}`);

function CameFrom({ log }: { log: KarmaLine[] }) {
  const meets = log.filter((x) => x.points === 6);
  const joins = log.filter((x) => x.points === 3);
  const back = log.filter((x) => x.points < 0);
  const most = Math.max(sumOf(meets), sumOf(joins));
  const count = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;
  return (
    <Panel title="Where it came from" pad={0} action={<span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>All time</span>}>
      <div className="flex w-full flex-col gap-[20px] p-[20px]">
        <KarmaRow label="First meetings" points={sumOf(meets)} of={most} note={`${count(meets.length, 'person', 'people')} you invited, 6 each`} />
        <KarmaRow label="Sign-ups from your invites" points={sumOf(joins)} of={most} note={`${count(joins.length, 'account', 'accounts')}, 3 each`} />
        {back.length > 0 && <KarmaRow label="Reversed" points={sumOf(back)} of={most} note={`${count(back.length, 'sign-up', 'sign-ups')} that didn’t count`} />}
        <div className={'flex justify-between border-t border-[var(--border-neutral-default)] pt-[16px] text-[var(--text-default-heading)] ' + TITLE_4B}>
          <span>Your karma</span>
          <span className="tabular-nums">{num(sumOf(log))}</span>
        </div>
      </div>
    </Panel>
  );
}

function HistoryRow({ x }: { x: KarmaLine }) {
  const p = x.who ? personaFor({ name: x.who }) : undefined;
  const who = { name: x.who, handle: p?.handle, avatar: p?.avatar };
  const open = usePersonLink(who);
  const face = x.who ? (
    <Avatar name={p?.avatar} person={x.who} size="lg" />
  ) : (
    <span className="grid size-[40px] shrink-0 place-items-center rounded-full bg-[var(--color-grey-100)] text-[var(--icons-neutral-default)]">
      <Icon as={UserAccountIcon} size={16} />
    </span>
  );
  return (
    <li className="flex w-full items-center gap-[12px] px-[20px] py-[10px]">
      {x.who && open ? <PersonPeek who={who}><button type="button" aria-label={`Open ${x.who}’s profile`} onClick={open} className="flex shrink-0 rounded-full">{face}</button></PersonPeek> : face}
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className={'text-[var(--text-default-body)] ' + BODY_4A}>
          {x.who && <span className="font-medium text-[var(--text-default-heading)]">{x.who} </span>}
          {x.what}
        </p>
        <time dateTime={x.on} className={'text-[var(--text-default-subtle)] ' + BODY_5A}>
          {new Date(`${x.on}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </time>
      </div>
      <span className={'shrink-0 tabular-nums ' + (x.points < 0 ? 'text-[var(--color-orange-800)] ' : 'text-[var(--text-primary-default)] ') + TITLE_4B}>{signed(x.points)}</span>
    </li>
  );
}

const WHICH = [{ key: 'all', label: 'All' }, { key: 'earned', label: 'Earned' }, { key: 'reversed', label: 'Reversed' }] as const;
type Which = (typeof WHICH)[number]['key'];

function History({ log }: { log: KarmaLine[] }) {
  const [which, setWhich] = useState<Which>('all');
  const [many, setMany] = useState(6);
  const list = log.filter((x) => which === 'all' || (which === 'earned') === x.points > 0);
  const shown = list.slice(0, many);
  const months = [...new Set(shown.map((x) => x.on.slice(0, 7)))];
  return (
    <section className={'relative rounded-[16px] bg-[var(--surface-neutral-default)]'}>
      <div className="overflow-visible rounded-t-[16px] [&>div]:rounded-t-[16px]">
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
        <div key={m} className="pt-[16px]">
          <div className={'flex justify-between px-[20px] pb-[6px] text-[var(--text-default-subtle)] ' + BODY_5A}>
            <h3>{new Date(`${m}-15T12:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
            {/* The whole month, whether or not all of it is on show. */}
            <span className="tabular-nums">{signed(sumOf(list.filter((x) => x.on.startsWith(m))))} karma</span>
          </div>
          <ul>{shown.filter((x) => x.on.startsWith(m)).map((x) => <HistoryRow key={x.on + x.what} x={x} />)}</ul>
        </div>
      ))}
      {list.length > 0 && (
        <div className="flex justify-center px-[20px] pb-[24px] pt-[16px] text-center">
          {many < list.length ? (
            <ButtonTextCap onClick={() => setMany(many + 10)}>Show earlier</ButtonTextCap>
          ) : (
            <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>
              {which === 'reversed' ? 'We take karma back only when it shouldn’t have been given.' : 'That’s everything, back to your first invite.'}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function SixTiers({ total }: { total: number }) {
  const at = TIERS.reduce((k, t, i) => (total >= t.from ? i : k), 0);
  return (
    <Panel title="The six tiers" pad={0} action={null}>
      <p className={'px-[20px] pb-[8px] pt-[16px] text-[var(--text-default-subtle)] ' + BODY_4A}>Your badge changes by itself when your karma reaches the next one.</p>
      <ol className="w-full pb-[8px]">
        {TIERS.map((t, i) => (
          <li key={t.name} aria-current={i === at || undefined} className={'flex w-full items-center gap-[16px] px-[20px] py-[14px] ' + (i === at ? 'bg-[var(--surface-primary-subtle)]' : '')}>
            <span className="relative size-[56px] shrink-0"><KarmaSky tier={i + 1} round radius={18} /></span>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
                <h3 className={'text-[var(--text-default-heading)] ' + TITLE_3}>{t.name}</h3>
                {i < at && <BadgeText tone="success">Reached</BadgeText>}
                {i === at && <BadgeText tone="on-color">You’re here</BadgeText>}
                {i === at + 1 && <BadgeText>{`${num(t.from - total)} to go`}</BadgeText>}
              </div>
              <p className={'mt-[4px] tabular-nums text-[var(--text-default-body)] ' + BODY_4A}>
                {TIERS[i + 1] ? `${num(t.from)} to ${num(TIERS[i + 1].from - 1)} karma` : `${num(t.from)} karma and up`}
              </p>
              <p className={'mt-[2px] text-[var(--text-default-subtle)] ' + BODY_5A}>{t.line}</p>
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
  { label: 'Being endorsed', glyph: CheckmarkBadge02Icon },
];

function HowToEarn() {
  const invite = useInvite();
  const part = 'flex w-full flex-col gap-[12px] p-[20px]';
  const earns = (points: string, when: string): ReactNode => (
    <div className="flex items-center gap-[12px]">
      <span className={'grid size-[48px] shrink-0 place-items-center rounded-[12px] bg-[var(--surface-primary-subtle)] tabular-nums text-[var(--text-primary-default)] ' + TITLE_2}>{points}</span>
      <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{when}</p>
    </div>
  );
  return (
    <Panel title="How to earn it" pad={0} action={null}>
      <div className={part}>
        <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Bring in someone you’d vouch for.</p>
        {earns('+3', 'when someone you invite signs up')}
        {earns('+6', 'when they take their first meeting')}
        <div className="mt-[8px] w-full"><Button block tone="fill" onClick={invite}>INVITE SOMEONE</Button></div>
      </div>
      <div className={part + ' border-t border-[var(--border-neutral-default)]'}>
        <div className="flex flex-col gap-[4px]">
          <h3 className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Not earning yet</h3>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>We’re still deciding if and how these should count.</p>
        </div>
        <ul className="flex flex-col gap-[12px]">
          {LATER.map((x) => (
            <li key={x.label} className={'flex items-center gap-[12px] text-[var(--text-default-body)] ' + BODY_4A}>
              <span className="flex shrink-0 text-[var(--text-default-subtle)]"><Icon as={x.glyph} size={16} /></span>
              {x.label}
            </li>
          ))}
        </ul>
      </div>
      <div className={part + ' border-t border-[var(--border-neutral-default)]'}>
        <div className="flex flex-col gap-[4px]">
          <h3 className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Never earns karma</h3>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>Likes, replies, echoes and followers. Those show what people react to, not what you’ve added.</p>
        </div>
      </div>
    </Panel>
  );
}

const TierSays = () => (
  <InfoBanner
    title="What your tier says about you"
    body="That you’ve added to Relethe, and roughly how much. It doesn’t vouch for anyone’s character, and it never changes your matches or who sees your posts."
  />
);

/** `empty` is PRODUCTION's new user, who has invited nobody yet. */
export function KarmaView({ empty = false }: { empty?: boolean }) {
  const log = empty ? [] : KARMA_LOG;
  const total = sumOf(log);
  return (
    <div className="flex w-full flex-col gap-[20px]">
      <div className={CARD}>
        <PageBar title="Karma" trailing={null} />
        <div className="flex flex-col gap-[16px] p-[20px] max-[480px]:p-[12px]">
          <KarmaHero total={total} tiers={TIERS} />
          <p className={'text-[var(--text-default-body)] ' + BODY_3A}>
            Karma is a record of what you’ve added to Relethe. It builds up and it stays. You can’t spend it, send it or buy it, and time away never costs you a tier.
          </p>
        </div>
      </div>
      <div className={NARROW}><HowToEarn /></div>
      {log.length > 0 && <CameFrom log={log} />}
      <History log={log} />
      <SixTiers total={total} />
      <div className={NARROW}><TierSays /></div>
    </div>
  );
}

export function KarmaAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px]">
      <HowToEarn />
      <TierSays />
    </aside>
  );
}
