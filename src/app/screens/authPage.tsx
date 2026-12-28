import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import '../../styles/app.css';
import { AppleIcon, ArrowLeft02RoundIcon, GoogleIcon, Tick01Icon } from '../../assets/system-icons';
import codeArt from '../../assets/auth/code.webp';
import doneArt from '../../assets/auth/done.webp';
import signInArt from '../../assets/auth/sign-in.webp';
import signUpArt from '../../assets/auth/sign-up.webp';
import { Avatar, BadgeButton, Button, ButtonTextCap, FieldGroup, Icon, SettingsField, BODY_3A, BODY_4A, BODY_5A } from '../ds';
import { Em } from '../components/kyc/kycKit';
import { personaFor } from './personas';
import { firstOf } from './roomsStore';
import { ACCOUNT } from './settingsData';

/**
 * SIGN IN AND SIGN UP, to the owner's design (2026-12-28). One card on Yellow 100: the
 * form on the left, a drawing on the right that changes with the step. An email and the
 * 6-digit code sent to it, or Google or Apple; there is never a password.
 *
 * Signing in with an email nobody has here asks for a name and makes the account, so
 * nobody is sent back to start again. Signing up leads to the KYC.
 *
 * THE PROTOTYPE sends nothing. Any six digits open it, except 000000, which is the wrong
 * code. Elena's address is the one account it knows. `?invite=marcusjin` on sign up is
 * the link in an invite.
 */
const ART = { in: signInArt, up: signUpArt, code: codeArt, done: doneArt } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ELENA = 'Elena Voss';
const WAIT = 30;
const NOTE = 'text-center text-[var(--text-default-caption)] ';

type At = 'door' | 'code' | 'name' | 'done';

function Heading({ children, body }: { children: ReactNode; body: ReactNode }) {
  return (
    <div className="flex flex-col gap-[8px]">
      <h1 className="type-display text-balance text-[36px] font-normal leading-[40px] text-[var(--text-default-heading)] max-md:text-[30px] max-md:leading-[33px]">{children}</h1>
      <p className={'text-[var(--text-default-caption)] [overflow-wrap:anywhere] ' + BODY_3A}>{body}</p>
    </div>
  );
}

const Terms = () => (
  <p className={NOTE + BODY_5A}>By joining, you agree to our <Em>terms</Em> and <Em>privacy policy</Em>.</p>
);

/** The code in six boxes, over one field, so pasting it and a phone's own suggestion work. */
function CodeField({ code, wrong, onChange }: { code: string; wrong: boolean; onChange: (v: string) => void }) {
  return (
    <div className={'relative grid grid-cols-6 gap-[8px] ' + (wrong ? 'motion-safe:animate-[auth-no_320ms]' : '')}>
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={
            'grid h-[56px] place-items-center rounded-[var(--border-radius-md)] text-[22px] leading-[28px] text-[var(--text-default-heading)] ' +
            (wrong
              ? 'shadow-[inset_0_0_0_1px_var(--border-error-default)]'
              : i === Math.min(5, code.length)
                ? 'shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
                : 'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]')
          }
        >
          {code[i]}
        </span>
      ))}
      <input
        autoFocus
        aria-label="6-digit code"
        aria-invalid={wrong || undefined}
        aria-describedby={wrong ? 'auth-code-error' : undefined}
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onChange={(e) => onChange(e.currentTarget.value.replace(/\D/g, '').slice(0, 6))}
        className="absolute inset-0 size-full cursor-text text-[16px] opacity-0"
      />
    </div>
  );
}

/** Both addresses place this one page, so going between them keeps the email you typed. */
export function AuthPage() {
  const navigate = useNavigate();
  const mode = useLocation().pathname.endsWith('/sign-up') ? 'up' : 'in';
  const [query] = useSearchParams();
  const host = personaFor({ handle: '@' + (query.get('invite') ?? '') });
  const up = mode === 'up';
  const [at, setAt] = useState<At>('door');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [badEmail, setBadEmail] = useState(false);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [wait, setWait] = useState(WAIT);
  const [known, setKnown] = useState(false);
  const checking = useRef<number>();

  useEffect(() => () => window.clearTimeout(checking.current), []);
  useEffect(() => {
    if (at !== 'code' || !wait) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [at, wait]);
  useEffect(() => {
    const was = document.title;
    document.title = up ? 'Sign up | Relethe' : 'Sign in | Relethe';
    return () => {
      document.title = was;
    };
  }, [up]);

  const sendCode = () => {
    setCode('');
    setWrong(false);
    setWait(WAIT);
    setAt('code');
  };
  const check = (c: string) => {
    window.clearTimeout(checking.current);
    checking.current = window.setTimeout(() => {
      if (c === '000000') {
        setCode('');
        setWrong(true);
        return;
      }
      const here = !up && email.trim().toLowerCase() === ACCOUNT.email;
      setKnown(here);
      setAt(up || here ? 'done' : 'name');
    }, 500);
  };
  const quick = () => {
    setKnown(!up);
    if (up && !name.trim()) setName('Noor Haddad');
    setAt('done');
  };
  const shut = at === 'door' ? !email.trim() || (up && !name.trim()) : at === 'code' ? code.length < 6 : !name.trim();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (shut || at === 'done') return;
    if (at === 'code') check(code);
    else if (at === 'name') setAt('done');
    else if (EMAIL.test(email.trim())) sendCode();
    else setBadEmail(true);
  };

  const showing = at === 'code' || at === 'done' ? at : at === 'name' ? 'up' : mode;
  const nameField = (
    <FieldGroup label="Your name" htmlFor="auth-name">
      <SettingsField id="auth-name" autoComplete="name" value={name} onChange={setName} placeholder="First and last" />
    </FieldGroup>
  );

  return (
    <main className="app-root grid h-[100dvh] w-full place-items-center overflow-hidden bg-[var(--surface-secondary-subtle-hover)] p-[24px] max-md:bg-[var(--surface-neutral-default)] max-md:p-0">
      <div
        data-component="auth"
        className="grid h-full max-h-[724px] w-full max-w-[1120px] grid-cols-2 overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] max-md:max-h-none max-md:grid-cols-1 max-md:grid-rows-[200px_minmax(0,1fr)] max-md:rounded-none"
      >
        <div className="relative flex min-h-0 flex-col overflow-y-auto overscroll-contain">
          {(at === 'code' || at === 'name') && (
            <span className="absolute left-[24px] top-[24px] flex max-md:left-[16px] max-md:top-[16px]">
              <BadgeButton
                glyph={ArrowLeft02RoundIcon}
                label="Back"
                onClick={() => {
                  window.clearTimeout(checking.current);
                  setAt('door');
                }}
              />
            </span>
          )}
          <form
            noValidate
            onSubmit={submit}
            aria-label={up ? 'Sign up' : 'Sign in'}
            className={'mx-auto flex w-full max-w-[480px] flex-[1_0_auto] flex-col justify-center p-[40px] max-md:justify-start max-md:px-[20px] max-md:pb-[24px] ' + (at === 'code' || at === 'name' ? 'max-md:pt-[64px]' : 'max-md:pt-[24px]')}
          >
            <div key={at + mode} className="step-in flex flex-col gap-[20px]">
              {at === 'door' && (
                <>
                  {up && host && (
                    <p role="status" className={'flex max-w-full items-center gap-[8px] self-start rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] py-[4px] pl-[4px] pr-[14px] text-[var(--text-default-heading)] ' + BODY_4A}>
                      <Avatar name={host.avatar} person={host.name} size="sm" />
                      <span className="min-w-0"><Em>{host.name}</Em> has invited you</span>
                    </p>
                  )}
                  <Heading body={up ? 'Join Relethe with your email. No password needed.' : 'Sign in with your email. No password needed.'}>
                    {up ? <>Pull up <Em>a seat.</Em></> : <>Welcome <Em>back.</Em></>}
                  </Heading>
                  <div className="flex flex-col gap-[16px]">
                    {up && nameField}
                    <FieldGroup label="Email" htmlFor="auth-email" error={badEmail ? 'That doesn’t look like an email address.' : undefined} errorId="auth-email-error">
                      <SettingsField
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(v) => {
                          setEmail(v);
                          setBadEmail(false);
                        }}
                        placeholder="you@example.com"
                        invalid={badEmail}
                        describedBy={badEmail ? 'auth-email-error' : undefined}
                      />
                    </FieldGroup>
                  </div>
                  <Button tone="fill" size="lg" block type="submit" disabled={shut}>CONTINUE</Button>
                  <div className={'flex items-center gap-[12px] text-[var(--text-default-caption)] before:h-px before:flex-1 before:bg-[var(--border-neutral-default)] after:h-px after:flex-1 after:bg-[var(--border-neutral-default)] ' + BODY_5A}>or continue with</div>
                  <div className="grid grid-cols-2 gap-[12px]">
                    <Button tone="neutral" size="lg" block glyph={GoogleIcon} onClick={quick}>GOOGLE</Button>
                    <Button tone="neutral" size="lg" block glyph={AppleIcon} onClick={quick}>APPLE</Button>
                  </div>
                  {up && <Terms />}
                  <p className={'flex items-center justify-center gap-[8px] ' + NOTE + BODY_4A}>
                    {up ? 'Already a member?' : 'New to Relethe?'}
                    <ButtonTextCap onClick={() => navigate(up ? '/prototype/sign-in' : '/prototype/sign-up')}>{up ? 'Sign in' : 'Sign up'}</ButtonTextCap>
                  </p>
                </>
              )}
              {at === 'code' && (
                <>
                  <Heading body={<>We sent a 6-digit code to <span className="text-[var(--text-default-heading)]">{email.trim()}</span>.</>}>Check your <Em>email.</Em></Heading>
                  <div className="flex flex-col gap-[8px]">
                    <CodeField
                      code={code}
                      wrong={wrong}
                      onChange={(c) => {
                        setCode(c);
                        setWrong(false);
                        window.clearTimeout(checking.current);
                        if (c.length === 6) check(c);
                      }}
                    />
                    {wrong && <p id="auth-code-error" role="alert" className={'text-[var(--text-error-default)] ' + BODY_5A}>That code isn’t right. Check the email and try again.</p>}
                  </div>
                  <Button tone="fill" size="lg" block type="submit" disabled={shut}>CONTINUE</Button>
                  <p className={'flex items-center justify-center gap-[8px] ' + NOTE + BODY_4A}>
                    Didn’t get it?
                    {wait ? <span>Send again in {wait}</span> : <ButtonTextCap onClick={sendCode}>Send again</ButtonTextCap>}
                  </p>
                </>
              )}
              {at === 'name' && (
                <>
                  <Heading body={`There’s no account for ${email.trim()} yet, so we’ll make one.`}>You’re <Em>new here.</Em></Heading>
                  {nameField}
                  <Button tone="fill" size="lg" block type="submit" disabled={shut}>JOIN</Button>
                  <Terms />
                </>
              )}
              {at === 'done' && (
                <div role="status" className="flex flex-col items-center gap-[24px] text-center">
                  <span className="relative flex">
                    <Avatar name={known ? personaFor({ name: ELENA })?.avatar : undefined} person={known ? ELENA : name.trim()} size="xxxl" />
                    <span aria-hidden className="absolute bottom-[3px] right-[3px] grid size-[20px] place-items-center rounded-full bg-[var(--surface-success-default)] text-[var(--text-neutral-heading)] shadow-[0_0_0_3px_var(--surface-neutral-default)]">
                      <Icon as={Tick01Icon} size={12} />
                    </span>
                  </span>
                  <div className="max-w-[300px]">
                    <Heading body={known ? 'Your matches kept your seat warm.' : 'Ten short steps, then we start looking for your first match.'}>
                      {known ? `Welcome back, ${firstOf(ELENA)}.` : `You’re in, ${firstOf(name.trim())}.`}
                    </Heading>
                  </div>
                  <Button tone="fill" size="lg" onClick={() => navigate(known ? '/prototype' : '/prototype/onboarding')}>{known ? 'GO TO MY FEED' : 'SET UP MY PROFILE'}</Button>
                </div>
              )}
            </div>
          </form>
        </div>
        <div aria-hidden className="relative min-w-0 overflow-hidden bg-[var(--surface-primary-subtle)] max-md:order-first">
          {Object.entries(ART).map(([k, src]) => (
            <img
              key={k}
              src={src}
              alt=""
              className={'absolute inset-0 size-full select-none object-cover object-[50%_40%] transition-opacity duration-700 motion-reduce:transition-none ' + (k === showing ? 'opacity-100' : 'opacity-0')}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
