import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Outlet, useNavigate } from 'react-router';
import '../../styles/app.css';
import { EXPECTED, demoRemembered, rememberDemo } from './demoAccess';
import { Button, FieldGroup, Modal, ModalForm, SettingsBar, SettingsField, BODY_6 } from '../ds';

/**
 * THE DEMO DOOR: the password in front of `/prototype` and its sub-pages.
 *
 * The website's "Explore demo" leads here (HANDOFF.md, "Two environments").
 * Launch on 2026-12-20 ships the prototype only, so this is the one door.
 *
 * ── What it is not ─────────────────────────────────────────────────────────
 *
 * SECURITY. The check runs in the browser and the bundle carries every page,
 * so anyone with devtools can step past it. Accepted on 2026-12-16 because
 * the prototype holds invented personas and no real user data. If it must be
 * private, the gate moves to the host (Vercel password protection).
 *
 * ── How the password is set ────────────────────────────────────────────────
 *
 * `VITE_DEMO_PASSWORD_SHA256`: the SHA-256 of the password, in hex, set in
 * Vercel's environment variables (and `.env.local` to test it locally). The
 * HASH rather than the password, so reading the bundle does not hand the
 * password out; changing it re-locks everyone, because what a browser
 * remembers is the hash it opened with.
 *
 *   node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1]).digest('hex'))" "the password"
 *
 * UNSET: the door stays shut in a production build (a missing variable must
 * not open the demo to everyone) and stands open in `npm run dev`.
 *
 * ── Where it leads ─────────────────────────────────────────────────────────
 *
 * Sign up, the KYC (`/prototype/onboarding`), then the prototype. The prototype's
 * Logout forgets the door (`demoAccess.ts`), so the whole entrance can be
 * walked again.
 *
 * ── How it looks ───────────────────────────────────────────────────────────
 *
 * The form modal kit, nothing new: `Modal` > `SettingsBar` with a fill ENTER
 * that stays disabled until something is typed (the invite's SEND rule),
 * `ModalForm` > `FieldGroup` > `SettingsField`. Escape or a click outside
 * goes back to the landing page, which is where the door was.
 */

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function DemoGate({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(demoRemembered);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'wrong'>('idle');

  useEffect(() => {
    if (open) return;
    const prev = document.title;
    document.title = 'Relethe demo';
    return () => {
      document.title = prev;
    };
  }, [open]);

  if (open) return <>{children}</>;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password.trim() || status === 'checking') return;
    setStatus('checking');
    /* Spaces at either end are dropped: a password pasted from a note often
       carries one, and it changes the hash. (Owner hit this, 2026-12-17.) */
    const hash = await sha256(password.trim());
    if (EXPECTED && hash === EXPECTED) {
      rememberDemo(hash);
      setOpen(true);
      /* THROUGH SIGN UP AND THE KYC FIRST (owner, 2026-12-17; sign up since
         2026-12-28): the password opens onto them, and finishing it lands in the prototype, the way a
         new member arrives. A browser that remembers the door skips the
         password, never the sign-up: the footer's logo leads there. */
      navigate('/prototype/sign-up');
    } else {
      setStatus('wrong');
    }
  }

  return (
    <div className="min-h-[100svh] bg-[var(--surface-neutral-default)]">
      <Modal open onClose={() => navigate('/')} label="Explore the demo" top="compose">
        <form onSubmit={onSubmit} className="flex w-full flex-col">
          <SettingsBar
            title="Explore the demo"
            onBack={() => navigate('/')}
            action={
              <Button tone="fill" type="submit" disabled={!password || status === 'checking'}>
                ENTER
              </Button>
            }
          />
          <ModalForm>
            <FieldGroup label="Password" htmlFor="demo-password">
              <SettingsField
                id="demo-password"
                type="password"
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  if (status === 'wrong') setStatus('idle');
                }}
                placeholder="Enter the demo password"
              />
              {status === 'wrong' && (
                <span role="alert" className={'block text-[var(--text-error-default)] ' + BODY_6}>
                  That password didn't work. Try again.
                </span>
              )}
            </FieldGroup>
          </ModalForm>
        </form>
      </Modal>
    </div>
  );
}

/** The layout route that puts every `/prototype` page behind the door. */
export function DemoGateRoute() {
  return (
    <DemoGate>
      <Outlet />
    </DemoGate>
  );
}
