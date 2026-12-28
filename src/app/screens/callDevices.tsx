import { useId, useRef, useState } from 'react';
import { Avatar, Button, Icon, Modal, PanelDropdown, SettingsBar, BODY_4A, BODY_5A, TITLE_4B, TITLE_4C } from '../ds';
import { ArrowDown01SharpIcon, VolumeHighIcon } from '../../assets/system-icons';
import { useDismiss } from '../ds/useDismiss';
import { ME, personOf } from './roomsSeed';
import type { Live } from './roomsStore';
import { createStore } from './store';
import { CameraToggle, MicToggle, VoiceBars } from './callParts';
import { CameraPicture } from './salonStage';

/** MIC AND CAMERA (owner's design, 2026-12-27): how you look, which devices are in
 *  use, and whether they work. Sample devices; the prototype asks for none. */
const DEVICES = {
  camera: ['MacBook Pro Camera', 'iPhone Camera'],
  mic: ['MacBook Pro Microphone', 'AirPods Pro', 'iPhone Microphone'],
  speaker: ['MacBook Pro Speakers', 'AirPods Pro'],
} as const;
type Kind = keyof typeof DEVICES;
const picked = createStore<Record<Kind, number>>({ camera: 0, mic: 0, speaker: 0 });

function DevicePick({ k, name }: { k: Kind; name: string }) {
  const at = picked.use()[k];
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  useDismiss(open, () => setOpen(false), wrap);
  return (
    <div className="flex min-h-[32px] items-center justify-between gap-[16px]">
      <span className={'shrink-0 text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</span>
      <div ref={wrap} className="relative flex min-w-0">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-label={`${name}: ${DEVICES[k][at]}`}
          onClick={() => setOpen(!open)}
          className={'flex h-[32px] min-w-0 items-center gap-[6px] text-[var(--text-primary-default)] ' + TITLE_4C}
        >
          <span className="truncate">{DEVICES[k][at]}</span>
          <span className={'flex shrink-0 transition-[rotate] duration-[180ms] ' + (open ? 'rotate-180' : '')}><Icon as={ArrowDown01SharpIcon} size={16} /></span>
        </button>
        {open && (
          <PanelDropdown
            id={id}
            label={name}
            rows={DEVICES[k].map((label, i) => ({ label, checked: i === at, onSelect: () => picked.set((p) => ({ ...p, [k]: i })) }))}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

/** Two soft notes, so you can hear which speaker is in use. */
function chime() {
  const a = new AudioContext();
  for (const [hz, wait] of [[523, 0], [784, 0.28]]) {
    const o = a.createOscillator();
    const g = a.createGain();
    const t = a.currentTime + wait;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 1);
  }
  window.setTimeout(() => void a.close(), 1600);
}

export function MicAndCamera({ l, open, onClose }: { l: Live; open: boolean; onClose: () => void }) {
  const [ringing, setRinging] = useState(false);
  const { avatar } = personOf(ME);
  return (
    <Modal open={open} onClose={onClose} label="Mic and camera" width={440}>
      <SettingsBar title="Mic and camera" action={<Button onClick={onClose}>DONE</Button>} />
      <div className="flex w-full flex-col gap-[20px] p-[20px]">
        <div className="relative aspect-video shrink-0 overflow-hidden rounded-[12px] bg-[var(--surface-primary-subtle)]">
          {l.cam && avatar ? <CameraPicture n={ME} /> : (
            <span className={'absolute inset-0 flex flex-col items-center justify-center gap-[8px] text-[var(--color-grey-600)] ' + BODY_4A}>
              <Avatar name={avatar} person={ME} size="xl" />
              Your camera is off.
            </span>
          )}
        </div>
        <div className="flex justify-center gap-[8px]">
          <MicToggle on={l.mic} />
          <CameraToggle on={l.cam} />
        </div>
        <DevicePick k="camera" name="Camera" />
        <div className="flex flex-col gap-[8px]">
          <DevicePick k="mic" name="Microphone" />
          <div aria-hidden className="salon-level">{l.mic && <i />}</div>
          <p className={'text-[var(--color-grey-600)] ' + BODY_5A}>{l.mic ? 'Say something. The bar moves when we hear you.' : 'Your mic is off.'}</p>
        </div>
        <div className="flex flex-col gap-[8px]">
          <DevicePick k="speaker" name="Speaker" />
          <div className="flex items-center gap-[12px]">
            <Button
              tone="subtle"
              glyph={VolumeHighIcon}
              onClick={() => {
                if (ringing) return;
                setRinging(true);
                chime();
                window.setTimeout(() => setRinging(false), 1400);
              }}
            >
              {ringing ? 'PLAYING' : 'PLAY A SOUND'}
            </Button>
            {ringing && <VoiceBars />}
          </div>
        </div>
      </div>
    </Modal>
  );
}
