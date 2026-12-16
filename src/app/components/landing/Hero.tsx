import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button } from './primitives';
import { Logomark } from './brand';
import { signup } from '../../../lib/signup';
import heroArt from '../../../assets/landing/hero-sanctuary.webp';

type Status = 'idle' | 'sending' | 'joined' | 'duplicate' | 'error';

/**
 * Hero email capture. Wired to the same `signup` edge function the current
 * landing page uses, with source "hero", so this page collects real
 * signups rather than looking like it does.
 */
function JoinForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === 'sending') return;
    setStatus('sending');
    const res = await signup({ email: email.trim(), source: 'hero' });
    setStatus(res.status === 'created' ? 'joined' : res.status === 'duplicate' ? 'duplicate' : 'error');
  }

  const done = status === 'joined' || status === 'duplicate';

  return (
    <div className="w-[560px] max-w-[calc(100vw-32px)] px-[16px]">
      {done ? (
        <div
          role="status"
          className="flex items-center justify-center rounded-[48px] border border-[var(--color-white)] bg-[var(--color-surface-base)] px-[24px] py-[14px] text-center text-[13px] leading-[18px] text-[var(--color-white)]"
        >
          {status === 'joined' ? "You're on the list. We'll be in touch." : "You're already on the list."}
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <div className="flex items-center justify-between rounded-[48px] border border-[var(--color-white)] bg-[var(--color-surface-base)] p-[4px] pl-[24px] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-white)]">
            <input
              id="hero-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              disabled={status === 'sending'}
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18px] text-[var(--color-white)] outline-none placeholder:text-[var(--color-placeholder)]"
            />
            <Button
              type="submit"
              surface="blue"
              disabled={status === 'sending' || !email.trim()}
              className="tracking-[1.5px]"
            >
              {status === 'sending' ? 'JOINING…' : 'JOIN NOW'}
            </Button>
          </div>
          {status === 'error' && (
            <p role="alert" className="mt-[8px] text-center text-[13px] leading-[18px] text-[var(--color-yellow-600)]">
              Something went wrong. Try again.
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export default function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative flex h-[100svh] min-h-[640px] max-h-[1260px] w-full flex-col items-center gap-[clamp(32px,8vh,120px)] overflow-hidden bg-[var(--color-blue-600)] pb-[clamp(24px,6vh,80px)]">
      {/* Hero art. Sits behind everything, bled to the frame. */}
      <img
        src={heroArt}
        alt=""
        aria-hidden="true"
        /* LOWERCASE, and that is not a typo. React 18 only learned the
           camelCase `fetchPriority` prop in 19; on 18.3.1 it warns on every
           mount and relies on a fallback to emit the attribute at all. The
           18.3 TYPES do accept the camelCase spelling, which is what makes
           this look wrong, so the spread is what gets the real one past TS.
           Revisit when React goes to 19. */
        {...{ fetchpriority: 'high' }}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-bottom"
      />

      {/* Nav */}
      <nav className="relative z-10 flex h-[72px] w-full items-center px-[clamp(16px,4vw,40px)] py-[12px]">
        <div className="flex flex-1 justify-center">
          <div className="flex w-full max-w-[640px] items-center justify-between gap-[8px] rounded-[40px] p-[8px]">
            <a href="#" className="flex shrink-0 items-center gap-[6px] px-[8px] py-[6px] focus-visible:outline-[var(--color-white)]">
              <Logomark size={20} />
              <span className="type-display text-[13px] font-semibold uppercase leading-[16px] tracking-[4px] text-white">
                RELETHE
              </span>
            </a>

            <div className="hidden flex-1 items-center justify-center gap-[12px] sm:flex">
              <a href="#story" className="p-[8px] text-[13px] font-medium leading-[1.2] tracking-[1px] text-[var(--color-white)] transition-colors hover:text-[var(--color-blue-200)] focus-visible:outline-[var(--color-white)]">
                COHORT
              </a>
              <a href="#manifesto" className="p-[8px] text-[13px] font-medium leading-[1.2] tracking-[1px] text-[var(--color-white)] transition-colors hover:text-[var(--color-blue-200)] focus-visible:outline-[var(--color-white)]">
                MANIFESTO
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-[12px]">
              {/* The door to the prototype (HANDOFF.md, "Two environments"). It was
                  SIGN IN, which led nowhere: launch on 20 Dec ships the
                  prototype only, so there is no account to sign in to yet. */}
              <Button variant="secondary" surface="blue" onClick={() => navigate('/prototype')}>
                EXPLORE DEMO
              </Button>
              {/* Sends the visitor to the email box at the foot of the hero, which
                  is where joining happens. It had no action. */}
              <Button surface="blue" onClick={() => document.getElementById('hero-email')?.focus()}>
                JOIN NOW
              </Button>
            </div>
          </div>
        </div>

      </nav>

      {/* Heading */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-[16px]">
        <h1 className="type-display w-[840px] max-w-full text-center text-[clamp(40px,8vw,80px)] font-normal leading-[1.2] tracking-[1px] text-white">
          Imagine Sisyphus{' '}
          <span className="block text-[var(--color-yellow-600)]">never alone...</span>
        </h1>
      </div>

      {/* Email capture, pinned to the bottom of the art */}
      <div className="absolute bottom-[clamp(24px,6vh,80px)] left-1/2 z-10 -translate-x-1/2">
        <JoinForm />
      </div>
    </section>
  );
}
