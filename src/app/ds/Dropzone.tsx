import { useId, useRef, useState, type ReactNode } from 'react';
import { Image02Icon } from '../../assets/system-icons';
import { Button } from './Button';
import type { Glyph } from './Icon';
import { BODY_5A, TITLE_4B } from './type';
import { fits, rulesOf, whyNot, type Rules } from './dropzoneRules';

/**
 * DROPZONE: a dashed box you drop a file on, paste into, or press to browse (owner's
 * reference, 2026-12-30; built here, not installed). Something round on top, what to do,
 * what is allowed, and a button.
 *
 * WHAT IS ALLOWED IS WRITTEN FROM THE CHECK, so the line and the rule can't disagree. A
 * file that breaks it is named, with why, under the box. A drag that can't be taken says
 * so before it is dropped.
 *
 * The box itself is not a tab stop: the button is, and paste works while it has focus.
 */
export function Dropzone({
  media, what = 'image', action = 'UPLOAD IMAGE', glyph = Image02Icon, busy = false, busyLabel = 'UPLOADING...', onFile, ...rules
}: Rules & {
  /** What stands on top: a round place for the picture, or the picture. */
  media: ReactNode;
  /** "Drop your image here". */
  what?: string;
  action?: string;
  glyph?: Glyph;
  busy?: boolean;
  busyLabel?: string;
  onFile: (file: File) => void;
}) {
  const [drag, setDrag] = useState<'yes' | 'no' | null>(null);
  const [refused, setRefused] = useState<{ name: string; why: string } | null>(null);
  /* Entering a child fires a leave on its parent, so they are counted. */
  const deep = useRef(0);
  const pick = useRef<HTMLInputElement>(null);
  const id = useId();
  const says = rulesOf(rules);

  const take = (files: FileList | File[] | null | undefined) => {
    const f = files?.[0];
    if (!f || busy) return;
    const why = (files?.length ?? 0) > 1 ? 'Choose one at a time.' : whyNot(f, rules);
    setRefused(why ? { name: (files?.length ?? 0) > 1 ? `${files?.length} files` : f.name, why } : null);
    if (!why) onFile(f);
  };
  const end = () => {
    deep.current = 0;
    setDrag(null);
  };
  const browse = () => pick.current?.click();

  return (
    <div className="flex w-full flex-col gap-[8px]" data-component="dropzone">
      <div
        role="group"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-rules`}
        onDragEnter={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          deep.current += 1;
          const it = Array.from(e.dataTransfer.items).filter((x) => x.kind === 'file');
          setDrag(!busy && it.length === 1 && fits(it[0].type, rules) ? 'yes' : 'no');
        }}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = drag === 'no' ? 'none' : 'copy';
        }}
        onDragLeave={() => {
          deep.current -= 1;
          if (deep.current <= 0) end();
        }}
        onDrop={(e) => {
          e.preventDefault();
          end();
          take(e.dataTransfer.files);
        }}
        onPaste={(e) => {
          if (!e.clipboardData.files.length) return;
          e.preventDefault();
          take(e.clipboardData.files);
        }}
        className={
          'flex w-full flex-col items-center rounded-[16px] border border-dashed px-[20px] py-[40px] text-center transition-colors ease-out ' +
          (drag === 'yes'
            ? 'border-[var(--border-primary-default)] bg-[var(--surface-primary-subtle)] duration-150'
            : drag === 'no' || refused
              ? 'border-[var(--border-error-default)] duration-150'
              : 'border-[var(--border-neutral-deep)] duration-[90ms]')
        }
      >
        <span className={'flex transition-transform duration-150 ease-out motion-reduce:transition-none ' + (drag === 'yes' ? 'scale-[1.06]' : '')}>{media}</span>
        <p id={`${id}-title`} className={'mt-[16px] text-[var(--text-default-heading)] ' + TITLE_4B}>
          {drag === 'yes' ? 'Let go to add it' : drag === 'no' ? 'We can’t use that one' : (
            <>
              <span className="pointer-coarse:hidden">Drop your {what} here or{' '}</span>
              <span className="hidden pointer-coarse:inline">Choose an {what} or{' '}</span>
              <button type="button" tabIndex={-1} onClick={browse} disabled={busy} className={'rb-hit-exempt inline text-[var(--text-default-highlight-blue)] hover:underline ' + TITLE_4B}>browse</button>
            </>
          )}
        </p>
        <p id={`${id}-rules`} className={'mt-[4px] text-[var(--text-default-subtle)] ' + BODY_5A}>{says}</p>
        <div className="mt-[20px] flex">
          <Button tone="subtle" glyph={glyph} disabled={busy} onClick={browse}>{busy ? busyLabel : action}</Button>
        </div>
        <input
          ref={pick}
          type="file"
          accept={rules.accept.join(',')}
          hidden
          onChange={(e) => {
            const input = e.currentTarget;
            take(input.files ? Array.from(input.files) : null);
            /* Cleared, so picking the same picture twice still counts. */
            input.value = '';
          }}
        />
      </div>
      <p role="alert" className={'text-[var(--text-error-default)] empty:hidden ' + BODY_5A}>{refused ? `${refused.name}: ${refused.why}` : ''}</p>
    </div>
  );
}
