import { useContext, useState, type ReactNode } from 'react';
import {
  AppGoContext, blueUpdateToast, Button, CompactIcon, Icon, Modal, RadioSelection, SettingRow, SettingsBar, SettingsList, SwitchButton, BODY_4A, BODY_5A, BODY_6, TITLE_5, type Glyph,
} from '../ds';
import { ArrowRight01SharpIcon, Clock03Icon, MessageUser01Icon, Notification01Icon, Tick02Icon, Video02Icon, ViewIcon } from '../../assets/system-icons';
import { CALLS, messageSettings, REQUESTS } from './messageSettingsStore';
import { applyNow, useSettings } from './settingsStore';

/**
 * MESSAGE SETTINGS (owner, 2026-12-30): who can write to you, who can call you, what
 * people see about you, and what is kept. One list; a row opens its own page. What
 * reaches you is Notifications', in Settings, and the last row goes there.
 *
 * Auto-delete is the same answer as the one in Settings, Privacy.
 */
type Page = 'requests' | 'calls' | 'privacy' | 'history';
const TITLE: Record<Page, string> = { requests: 'Message requests', calls: 'Video calls', privacy: 'Read receipts and last seen', history: 'Chat history' };
const AFTER = ['30 days', '60 days', '1 year', 'Never'] as const;

function Row({ glyph, title, sub, value, last, onClick }: { glyph: Glyph; title: string; sub: string; value?: string; last?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={'row-glare flex w-full items-center gap-[8px] p-[12px] text-left ' + (last ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')}>
      <CompactIcon glyph={glyph} tile={32} tone="neutral" />
      <span className="flex min-w-0 flex-1 flex-col gap-[2px] py-px">
        <span className={'py-[2px] text-[var(--text-default-heading)] ' + TITLE_5}>{title}</span>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>{sub}</span>
      </span>
      {value && <span className={'shrink-0 whitespace-nowrap text-[var(--text-default-subtle)] max-[480px]:hidden ' + BODY_5A}>{value}</span>}
      <span className="flex shrink-0 text-[var(--icons-neutral-default)]"><Icon as={ArrowRight01SharpIcon} size={16} /></span>
    </button>
  );
}

const Say = ({ children }: { children: ReactNode }) => <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>{children}</p>;

export function MessageSettings({ onClose }: { onClose: () => void }) {
  const go = useContext(AppGoContext);
  const s = messageSettings.use();
  const { saved } = useSettings('Privacy');
  const [page, setPage] = useState<Page | null>(null);
  const put = (patch: Partial<typeof s>) => messageSettings.set((x) => ({ ...x, ...patch }));
  return (
    <Modal open onClose={onClose} label="Message settings" top="tall">
      <SettingsBar title={page ? TITLE[page] : 'Message settings'} onBack={() => (page ? setPage(null) : onClose())} />
      <div key={page ?? 'all'} data-component="message-settings" className="step-in flex w-full flex-col gap-[16px] p-[20px]">
        {page === null && (
          <SettingsList>
            <Row glyph={MessageUser01Icon} title="Message requests" sub="Choose who can send you message requests." value={s.requests} onClick={() => setPage('requests')} />
            <Row glyph={Video02Icon} title="Video calls" sub="Choose who can propose a call with you." value={s.calls} onClick={() => setPage('calls')} />
            <Row glyph={ViewIcon} title="Read receipts and last seen" sub="Manage what people see about you." onClick={() => setPage('privacy')} />
            <Row glyph={Clock03Icon} title="Chat history" sub="Download your chats, or have them deleted." onClick={() => setPage('history')} />
            <Row
              last
              glyph={Notification01Icon}
              title="Message notifications"
              sub="Choose what we tell you about, in Settings."
              onClick={() => {
                onClose();
                go?.('notifications');
              }}
            />
          </SettingsList>
        )}
        {page === 'requests' && (
          <>
            <Say>Your matches can always message you. Anyone else sends a request first.</Say>
            <RadioSelection label="Who can send you a request" name="dm-requests" options={REQUESTS} value={s.requests} onChange={(requests) => put({ requests })} />
          </>
        )}
        {page === 'calls' && (
          <>
            <Say>A call is always at a time you’ve both agreed. Nobody can ring you.</Say>
            <RadioSelection label="Who can propose a call" name="dm-calls" options={CALLS} value={s.calls} onChange={(calls) => put({ calls })} />
          </>
        )}
        {page === 'privacy' && (
          <>
            <Say>Turn one off and you won’t see other people’s either.</Say>
            <SettingsList>
              <SettingRow glyph={Tick02Icon} title="Read receipts" sub="People see when you’ve read their message." trailing={<SwitchButton label="Read receipts" on={s.receipts} onChange={(receipts) => put({ receipts })} />} />
              <SettingRow last glyph={ViewIcon} title="Last seen" sub="People see when you were last here." trailing={<SwitchButton label="Last seen" on={s.lastSeen} onChange={(lastSeen) => put({ lastSeen })} />} />
            </SettingsList>
          </>
        )}
        {page === 'history' && (
          <>
            <RadioSelection label="Auto-delete messages after" name="dm-delete" options={AFTER} value={saved.autoDelete} onChange={(autoDelete) => applyNow('Privacy', { autoDelete })} />
            <div className="flex w-full items-center justify-between gap-[16px]">
              <Say>Get a copy of every chat by email.</Say>
              <Button tone="outline" onClick={() => blueUpdateToast('We’ll email your chats when they’re ready.')}>DOWNLOAD CHATS</Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
