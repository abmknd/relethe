import { useState } from 'react';
import { useSearchParams } from 'react-router';
import '../styles/app.css';
import { AVATARS } from '../assets/avatars';
import logo from '../emails/logomark.png';
import mark from '../assets/logos/favicon_blue.svg';
import { introEmail, movedEmail, theyMissedEmail, waitingEmail, youMissedEmail, type Email, type MatchFacts } from '../emails/matchEmails';
import { TabBar, ToggleButton, BODY_3A, BODY_5A } from './ds';
import { NUDGE } from './screens/matchCallStore';
import { personaFor } from './screens/personas';
import { MEETINGS } from './screens/upcomingData';
import { dateOf } from './screens/upcomingStore';

/**
 * THE EMAILS THAT GO WITH A MATCH, to look at (`src/emails/matchEmails.ts`). A REVIEW
 * SURFACE, not a product page. Nothing is sent. Iris's facts are the prototype's own, and
 * the buttons open the prototype. `?email=waiting` opens one of them.
 */
const iris = personaFor({ name: 'Iris Morrow' })!;
const call = MEETINGS.find((m) => m.name === iris.name)!;
const HOME = '/prototype';

const FACTS: MatchFacts = {
  to: 'Elena',
  match: { name: iris.name, avatar: AVATARS['iris-morrow'], role: iris.vocation, place: iris.location, bio: iris.bio },
  when: `${dateOf(call.when)} (EST)`,
  shared: call.shared,
  logo,
  links: { confirm: HOME, reschedule: HOME, join: HOME, message: HOME, profile: HOME, availability: HOME, settings: HOME },
};

const EMAILS: { id: string; label: string; email: Email }[] = [
  { id: 'intro', label: 'Introduction', email: introEmail(FACTS) },
  { id: 'moved', label: 'New time', email: movedEmail({ ...FACTS, was: 'Tue, Oct 15, 6:30 PM (EST)' }) },
  { id: 'waiting', label: 'Waiting for you', email: waitingEmail({ ...FACTS, words: NUDGE('Elena') }) },
  { id: 'they-missed', label: 'They missed it', email: theyMissedEmail(FACTS) },
  { id: 'you-missed', label: 'You missed it', email: youMissedEmail(FACTS) },
  { id: 'paused', label: 'Third miss', email: youMissedEmail({ ...FACTS, paused: true }) },
];

export default function EmailsPrototypePage() {
  const [params, setParams] = useSearchParams();
  const [phone, setPhone] = useState(false);
  const [height, setHeight] = useState(700);
  const at = EMAILS.find((e) => e.id === params.get('email')) ?? EMAILS[0];
  // The links leave the frame, so a button opens the prototype and not a page in an email.
  const html = at.email.html.replace('<head>', '<head><base target="_top">');

  return (
    <div className="app-root min-h-screen bg-[var(--surface-page-beta)] p-[24px] max-md:p-[12px]">
      <title>Match emails | Relethe</title>
      <div className="mx-auto flex max-w-[960px] flex-col gap-[16px]">
        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="max-w-full overflow-x-auto">
            <TabBar track label="Email">
              {EMAILS.map((e) => (
                <ToggleButton key={e.id} fill active={e === at} onClick={() => setParams({ email: e.id }, { replace: true })}>{e.label}</ToggleButton>
              ))}
            </TabBar>
          </div>
          <TabBar track label="Width">
            <ToggleButton fill active={!phone} onClick={() => setPhone(false)}>Laptop</ToggleButton>
            <ToggleButton fill active={phone} onClick={() => setPhone(true)}>Phone</ToggleButton>
          </TabBar>
        </div>

        <div className={'mx-auto w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] ' + (phone ? 'max-w-[390px]' : '')}>
          {/* What the inbox shows before it is opened: the subject and the first line. */}
          <div className="flex items-center gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px]">
            <img src={mark} alt="" className="size-[32px] shrink-0" />
            <div className="min-w-0">
              <h1 className={'font-medium text-[var(--text-default-heading)] ' + BODY_3A}>{at.email.subject}</h1>
              <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{at.email.preview}</p>
            </div>
          </div>
          <iframe
            key={at.id + phone}
            title={at.email.subject}
            srcDoc={html}
            sandbox="allow-same-origin allow-top-navigation-by-user-activation"
            onLoad={(e) => setHeight(e.currentTarget.contentDocument?.body.scrollHeight ?? 700)}
            style={{ height }}
            className="block w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
