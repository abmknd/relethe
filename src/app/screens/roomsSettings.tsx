import { useRef, useState, type ReactNode } from 'react';
import {
  BadgeText, BannerAnnouncement, Button, ButtonText, Collapse, ConfirmDialog, DiscardDialog, FieldGroup, FloatPanel, HelpPopover, Icon, Modal, PeoplePicker,
  PillButton, SaveButton, SettingRow, SettingsBar, SettingsBlock, SettingsField, SettingsList, SwitchButton, toast, Tooltip, useLeave, UserMeta,
  BODY_4A, BODY_5A, TITLE_4B,
} from '../ds';
import {
  Agreement01Icon, ArrowDown01SharpIcon, Delete02Icon, Edit02Icon, MenuLogoutIcon, Notification01Icon, PlusSignIcon, RoomsOutlinedIcon, SalonOutlinedIcon,
  UserAccountIcon, UserAdd02Icon, UserCheck02Icon,
} from '../../assets/system-icons';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ME, OWNS_MOST, RULES_MAX, RULE_MAX, SUCCESSORS_MAX, type Role, type Room, type RoomRule } from './roomsSeed';
import {
  adminsOf, appointAll, demote, firstOf, heirsOf, muteRoom, namesOf, owns, peopleOf, roleIn, roomModal, runs, setRoomNotice, setRules, toggleSuccessor,
} from './roomsStore';
import { PersonHead, Quiet, RoleBadge, RoomArt } from './roomsKit';
import { facesOf, RULED } from './roomsShared';

/** ROOM SETTINGS, and the tabs its Edit buttons open in its place. Each tab's
 *  back arrow returns here. */

const shut = () => roomModal.set(null);

const POWERS: [Role, string][] = [
  ['owner', 'Makes admins, picks successors, deletes the room.'],
  ['admin', 'Invites, removes, edits, pins and creates salons.'],
  ['member', 'Posts, replies, messages and joins salons.'],
];

export function RoomSettings({ r }: { r: Room }) {
  const mine = owns(r);
  const admins = adminsOf(r).map((x) => firstOf(x.n));
  const heirs = heirsOf(r).map((x) => firstOf(x.n));
  const rules = r.rules?.length ?? 0;
  const edit = (k: 'edit' | 'admins' | 'rules' | 'successor', word = 'Edit') => (
    <PillButton tone="primary" onClick={() => roomModal.set({ k, room: r.id, over: 'settings' })}>{word}</PillButton>
  );
  return (
    <Modal open onClose={shut} label="Room settings" top="tall">
      <SettingsBar title="Room settings" onBack={shut} />
      <div className="flex w-full shrink-0 border-b border-[var(--border-neutral-default)] bg-[var(--surface-secondary-subtle-hover)] p-[20px]">
        <UserMeta art={<RoomArt room={r} />} name={r.name} detail={`r/${r.id}`} tags={<RoleBadge role={roleIn(r)} />} open />
      </div>
      <SettingsBlock label="Room account" gap={8}>
        <SettingsList>
          {runs(r) ? (
            <SettingRow glyph={Edit02Icon} title="Picture, name and description" sub="What people see before they come in." trailing={edit('edit')} />
          ) : rules > 0 && (
            <SettingRow glyph={Agreement01Icon} title="Room rules" sub="What the people who run it ask of you." trailing={edit('rules', 'Read')} />
          )}
          <SettingRow
            glyph={MenuLogoutIcon}
            title="Leave room"
            sub={mine ? 'Your successors take over, or it’s deleted.' : 'You lose access to what was said in it.'}
            last={!mine}
            trailing={<PillButton tone="danger" onClick={() => roomModal.set({ k: 'leave', room: r.id })}>Leave</PillButton>}
          />
          {mine && (
            <SettingRow
              glyph={Delete02Icon}
              title="Delete room"
              sub="Its salons go too, and everyone is told."
              last
              trailing={<PillButton tone="danger" onClick={() => roomModal.set({ k: 'delete', room: r.id })}>Delete</PillButton>}
            />
          )}
        </SettingsList>
      </SettingsBlock>
      {runs(r) && (
        <SettingsBlock
          label="Room admin"
          gap={8}
          trailing={
            <HelpPopover label="Who can do what">
              <ul className="flex flex-col gap-[12px] p-[20px]">
                {POWERS.map(([role, can]) => (
                  <li key={role} className="flex flex-col items-start gap-[4px]">
                    <RoleBadge role={role} />
                    <span className={'text-[var(--text-default-caption)] ' + BODY_5A}>{can}</span>
                  </li>
                ))}
              </ul>
            </HelpPopover>
          }
        >
          <SettingsList>
            {mine && (
              <SettingRow
                glyph={UserAccountIcon}
                title="Manage admins"
                sub={admins.length > 2 ? `${admins.length} admins help you run it.` : admins.length ? `${namesOf(admins)} ${admins.length > 1 ? 'help' : 'helps'} you run it.` : 'Nobody helps you run it yet.'}
                trailing={edit('admins')}
              />
            )}
            <SettingRow
              glyph={Agreement01Icon}
              title="Room rules"
              sub={rules ? `${rules} ${rules === 1 ? 'rule' : 'rules'} for everyone in here.` : 'None yet.'}
              last={!mine}
              trailing={edit('rules')}
            />
            {mine && (
              <SettingRow
                glyph={UserCheck02Icon}
                title="Room successor"
                sub={heirs.length ? `${namesOf(heirs)}, if you leave.` : 'Nobody yet.'}
                last
                trailing={edit('successor')}
              />
            )}
          </SettingsList>
        </SettingsBlock>
      )}
      <SettingsBlock label="Room notification" gap={8} last>
        <SettingsList>
          <SettingRow
            glyph={Notification01Icon}
            title="New posts"
            sub="When someone posts here."
            trailing={<SwitchButton on={!r.muted} label="New posts" onChange={() => muteRoom(r)} />}
          />
          <SettingRow
            glyph={SalonOutlinedIcon}
            title="Salon updates"
            sub="When one is created, changed or starts."
            trailing={<SwitchButton on={!r.noSalons} label="Salon updates" onChange={() => setRoomNotice(r.id, 'noSalons', !r.noSalons)} />}
          />
          <SettingRow
            glyph={UserAdd02Icon}
            title="New members"
            sub="When someone joins the room."
            last
            trailing={<SwitchButton on={!r.noMembers} label="New members" onChange={() => setRoomNotice(r.id, 'noMembers', !r.noMembers)} />}
          />
        </SettingsList>
      </SettingsBlock>
    </Modal>
  );
}

function PersonRow({ n, role, children }: { n: string; role: Role; children?: ReactNode }) {
  return (
    <div className={'flex w-full px-[20px] py-[12px] ' + RULED}>
      <PersonHead n={n} tags={role !== 'member' && <RoleBadge role={role} />} trailing={children && <span className="flex self-center">{children}</span>} />
    </div>
  );
}

// ------------------------------------------------------------------- admins
/** ADD ADMIN opens the list and becomes SAVE while it is open. Then "are you
 *  sure", then the answer, and the tab stays where it was. */
export function ManageAdmins({ r, back }: { r: Room; back: () => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState<'asking' | 'done' | null>(null);
  const [removing, setRemoving] = useState('');
  const anchor = useRef<HTMLSpanElement>(null);
  const able = peopleOf(r).filter((x) => x.role === 'member' && x.n !== ME).map((x) => x.n);
  const admins = adminsOf(r);
  const who = namesOf(picked);
  const many = picked.length > 1;
  const put = () => {
    setOpen(false);
    setPicked([]);
  };
  return (
    <Modal open onClose={back} label="Manage admins" top="tall">
      <SettingsBar
        title="Manage admins"
        onBack={back}
        action={
          <span ref={anchor} className="flex">
            <SaveButton
              disabled={able.length === 0 || (open && picked.length === 0)}
              onClick={() => {
                if (!open) setOpen(true);
                else {
                  setOpen(false);
                  setStep('asking');
                }
              }}
            >
              {open ? 'Save' : 'Add admin'}
            </SaveButton>
          </span>
        }
      />
      <FloatPanel open={open} onClose={put} anchor={anchor} label="Add admins" width={280} align="right">
        <PeoplePicker people={facesOf(able)} picked={picked} onChange={setPicked} />
      </FloatPanel>
      <PersonRow n={ME} role="owner" />
      {admins.map((x) => (
        <PersonRow key={x.n} n={x.n} role="admin">
          <PillButton tone="danger" label={`Remove ${x.n} as admin`} onClick={() => setRemoving(x.n)}>Remove</PillButton>
        </PersonRow>
      ))}
      {admins.length === 0 && <Quiet>No admins yet. Add someone to help you run the room.</Quiet>}
      {step === 'asking' && (
        <ConfirmDialog
          open
          title={`Make ${who} ${many ? 'admins' : 'an admin'}?`}
          body={`They can invite and remove members, edit the room and create salons. The newly added ${many ? 'admins' : 'admin'} will be notified.`}
          action={many ? 'MAKE ADMINS' : 'MAKE ADMIN'}
          onCancel={() => {
            setStep(null);
            setPicked([]);
          }}
          onConfirm={() => {
            appointAll(r.id, picked);
            setStep('done');
          }}
        />
      )}
      {step === 'done' && (
        <ConfirmDialog
          open
          centred
          art={<SuccessFlutter size={150} />}
          title={`${who} ${many ? 'are admins' : 'is an admin'} now`}
          body={many ? 'We’ve let them know.' : `We’ve let ${firstOf(who)} know.`}
          action="DONE"
          cancel={null}
          onCancel={() => {
            setStep(null);
            setPicked([]);
          }}
          onConfirm={() => {
            setStep(null);
            setPicked([]);
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          open
          title={`Remove ${firstOf(removing)} as admin?`}
          body={`${firstOf(removing)} stays in the room as a member.`}
          action="REMOVE AS ADMIN"
          onCancel={() => setRemoving('')}
          onConfirm={() => {
            demote(r.id, removing);
            setRemoving('');
          }}
        />
      )}
    </Modal>
  );
}

// ---------------------------------------------------------------- successor
export function RoomSuccessor({ r, back }: { r: Room; back: () => void }) {
  const heirs = r.successors ?? [];
  const full = heirs.length >= SUCCESSORS_MAX;
  const list = peopleOf(r).filter((x) => x.n !== ME);
  return (
    <Modal open onClose={back} label="Room successor" top="tall">
      <SettingsBar title="Room successor" onBack={back} />
      <div className="w-full border-b border-[var(--border-neutral-default)] p-[20px]">
        <BannerAnnouncement
          glyph={RoomsOutlinedIcon}
          parts={['You can appoint ', { link: 'up to 3 members' }, ' to succeed you as owners when you leave room. If you leave room without appointing any successor, your room is deleted.']}
        />
      </div>
      {list.length === 0 && <Quiet>Nobody else is in here yet.</Quiet>}
      {list.map((x) => {
        const on = heirs.includes(x.n);
        const most = OWNS_MOST.includes(x.n);
        const why = on ? 'Press to take it back' : most ? 'Already owns 11 rooms, the most there is' : full ? 'You’ve appointed 3, the most there is' : 'Becomes successor if you leave';
        return (
          <PersonRow key={x.n} n={x.n} role={x.role}>
            <Tooltip label={why}>
              <Button size="row" tone={on ? 'success-subtle' : 'subtle'} disabled={!on && (most || full)} onClick={() => toggleSuccessor(r.id, x.n)}>
                {on ? 'APPOINTED' : 'APPOINT'}
                <span className="sr-only"> {x.n}</span>
              </Button>
            </Tooltip>
          </PersonRow>
        );
      })}
    </Modal>
  );
}

// -------------------------------------------------------------------- rules
/** Each rule is a row that opens: to its words for a member, to its fields for
 *  whoever runs the room. */
export function RoomRules({ r, back }: { r: Room; back: () => void }) {
  const may = runs(r);
  const next = useRef(r.rules?.length ?? 0);
  const [list, setList] = useState<(RoomRule & { key: number })[]>(() => (r.rules ?? []).map((x, i) => ({ ...x, key: i })));
  const [at, setAt] = useState<number | null>(null);
  const plain = list.map(({ title, detail }) => ({ title: title.trim(), detail: detail.trim() }));
  const dirty = JSON.stringify(plain) !== JSON.stringify(r.rules ?? []);
  const guard = useLeave(dirty, back);
  const put = (key: number, v: Partial<RoomRule>) => setList(list.map((x) => (x.key === key ? { ...x, ...v } : x)));
  const add = () => {
    const key = next.current++;
    setList([...list, { key, title: '', detail: '' }]);
    setAt(key);
  };
  return (
    <Modal open onClose={guard.leave} label="Room rules" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Room rules"
        onBack={guard.leave}
        action={may && (
          <SaveButton
            disabled={!dirty || plain.some((x) => x.title.length < 2)}
            onClick={() => {
              setRules(r.id, plain);
              back();
              toast('Room rules updated');
            }}
          />
        )}
      />
      {list.length === 0 && <Quiet>No rules yet. A few short ones are easier to keep than a long list.</Quiet>}
      {list.map((x, i) => {
        const open = at === x.key;
        return (
          <div key={x.key} className={'w-full ' + RULED}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setAt(open ? null : x.key)}
              className="row-glare flex w-full items-center gap-[12px] px-[20px] py-[16px] text-left"
            >
              <BadgeText>{String(i + 1)}</BadgeText>
              <span className={'min-w-0 flex-1 truncate ' + TITLE_4B + (x.title ? ' text-[var(--text-default-heading)]' : ' text-[var(--text-default-placeholder)]')}>
                {x.title || 'New rule'}
              </span>
              <span className={'flex shrink-0 text-[var(--icons-neutral-default)] transition-[rotate] duration-[280ms] ' + (open ? 'rotate-180' : '')}>
                <Icon as={ArrowDown01SharpIcon} size={16} />
              </span>
            </button>
            <Collapse open={open}>
              {may ? (
                <div className="flex flex-col gap-[16px] px-[20px] pb-[20px]">
                  <FieldGroup label="Rule" htmlFor={`rule-${x.key}`} note={`${x.title.length}/${RULE_MAX}`}>
                    <SettingsField id={`rule-${x.key}`} value={x.title} placeholder="What’s said here stays here" onChange={(v) => put(x.key, { title: v.slice(0, RULE_MAX) })} />
                  </FieldGroup>
                  <FieldGroup label="What it means" note="Optional" htmlFor={`rule-more-${x.key}`}>
                    <SettingsField id={`rule-more-${x.key}`} rows={96} value={x.detail} placeholder="A line or two, so nobody has to guess" onChange={(v) => put(x.key, { detail: v.slice(0, 280) })} />
                  </FieldGroup>
                  <span className="flex">
                    <PillButton tone="danger" label={`Delete rule ${i + 1}`} onClick={() => setList(list.filter((y) => y.key !== x.key))}>Delete rule</PillButton>
                  </span>
                </div>
              ) : (
                <p className={'px-[20px] pb-[16px] text-[var(--text-default-caption)] ' + BODY_4A}>{x.detail || 'Just what it says.'}</p>
              )}
            </Collapse>
          </div>
        );
      })}
      {may && list.length < RULES_MAX && (
        <div className="flex w-full border-t border-[var(--border-neutral-default)] p-[20px]">
          <ButtonText glyph={PlusSignIcon} onClick={add}>Add a rule</ButtonText>
        </div>
      )}
    </Modal>
  );
}
