import { useState } from 'react';
import { Button, Modal, SearchBar, SettingsBar, TITLE_4B } from '../ds';
import { personOf } from './roomsSeed';
import { leftIn, peopleOf, roomBy, roomModal, rooms, runs } from './roomsStore';
import { Band, MemberRow, Quiet, Seats, SentRow } from './roomsKit';

/** EVERYONE IN A ROOM, for whoever runs it: Manage's MEMBERS (owner, 2026-12-30; it was a
 *  page). The room's name is a second bar, on Blue 50, that stays put under the first. */
export function RoomMembers({ id, onClose }: { id: string; onClose: () => void }) {
  const s = rooms.use();
  const r = roomBy(s, id);
  const [find, setFind] = useState('');
  if (!r) return null;
  const q = find.trim().toLowerCase();
  const list = peopleOf(r).filter((x) => !q || (x.n + ' ' + personOf(x.n).handle + ' ' + x.role).toLowerCase().includes(q));
  const waiting = runs(r) ? s.sent.filter((x) => x.room === r.id && x.state === 'waiting') : [];
  return (
    <Modal open onClose={onClose} label={`Members of ${r.name}`} top="tall">
      <SettingsBar
        title="Members"
        count={r.m.length}
        onBack={onClose}
        action={runs(r) && leftIn(r) > 0 ? <Button tone="outline" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button> : undefined}
      />
      <p data-component="room-name-bar" className={'sticky top-[64px] z-[9] w-full shrink-0 truncate bg-[var(--surface-primary-subtle)] px-[20px] py-[10px] text-[var(--text-default-heading)] ' + TITLE_4B}>{r.name}</p>
      <div className="flex w-full flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <Seats room={r} />
        {r.m.length > 12 && <SearchBar placeholder="Name or handle" value={find} onChange={setFind} />}
      </div>
      <div className="w-full">
        {list.map((x) => <MemberRow key={x.n} r={r} x={x} page />)}
        {list.length === 0 && <Quiet>No member by that name or handle.</Quiet>}
        {waiting.length > 0 && (
          <>
            <Band>Invited, not in yet</Band>
            {waiting.map((x) => <SentRow key={x.id} x={x} here />)}
          </>
        )}
      </div>
    </Modal>
  );
}
