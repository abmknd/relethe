/**
 * THE EMAILS THAT GO WITH A MATCH (2026-12-28): the introduction, a new time, "they're
 * waiting for you", and a missed call, which has a version for whoever waited, for
 * whoever missed it, and for a third miss.
 *
 * Plain functions from facts to `{ subject, preview, html }`, with NO IMPORTS, so the
 * email function (`supabase/functions/_shared/email.ts`, Deno) can use this file as it
 * is in Stage 2. Until then only `/prototype/emails` does.
 *
 * AN EMAIL IS NOT A PAGE. Tables and inline styles are what every inbox reads, so our
 * components and variables can't be used and the colours are written out: Blue 600, Blue
 * 50, Grey 900, 700, 500 and 50. Archivo is asked for first, then the device's own
 * font, which is what most inboxes show. Every picture needs a full web address when sent.
 *
 * THREE SIZES, TWO WEIGHTS (owner, 2026-12-28): 24 for the heading, 15 to read, 13 for
 * the quiet lines; regular and semibold. Never medium: those fonts mostly lack it, and it
 * comes out as regular.
 *
 * A button only ever OPENS a page where you press the real one. Inboxes open links by
 * themselves to scan them, so a link that confirmed or moved a call would do it unasked.
 */
export type Email = { subject: string; preview: string; html: string };

export type MatchFacts = {
  /** Whoever gets the email, first name. */
  to: string;
  match: { name: string; avatar: string; role: string; place: string; bio?: string };
  /** "Wed, Oct 16, 7:00 PM (EST)", in the reader's own time zone. */
  when: string;
  shared: string[];
  /** `src/emails/logomark.png`: the logomark with no space around it, so it lines up with the words. */
  logo: string;
  links: { confirm: string; reschedule: string; join: string; message: string; profile: string; availability: string; settings: string };
};

const INK = '#100A0A';
const BODY = '#403B3B';
const QUIET = '#706C6C';
const BLUE = '#0000F2';
const PALE = '#F2F2FE';
const FONT = "font-family:Archivo,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
const READ = `${FONT}font-size:15px;line-height:23px;color:${BODY};`;
const SMALL = `${FONT}font-size:13px;line-height:19px;color:${QUIET};`;
const NAME = `${FONT}font-size:15px;line-height:21px;font-weight:600;color:${INK};`;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const firstOf = (name: string) => name.split(' ')[0];
const link = (href: string, words: string) => `<a href="${esc(href)}" style="color:${BLUE};text-decoration:none;">${esc(words)}</a>`;
const strong = (s: string) => `<strong style="font-weight:600;color:${INK};">${esc(s)}</strong>`;

const heading = (words: string) => `<h1 style="margin:0;${FONT}font-size:24px;line-height:30px;font-weight:600;letter-spacing:-0.02em;color:${INK};">${esc(words)}</h1>`;
const para = (html: string, top = 8) => `<p style="margin:${top}px 0 0;${READ}">${html}</p>`;
const aside = (html: string) => `<p style="margin:20px 0 0;${SMALL}">${html}</p>`;

/** One main button, and at most one quiet one beside it. */
const buttons = (main: [string, string], quiet?: [string, string]) => {
  const cell = ([words, href]: [string, string], fill: string, ink: string) =>
    `<td style="border-radius:240px;background:${fill};"><a href="${esc(href)}" style="display:inline-block;padding:11px 18px;${FONT}font-size:13px;line-height:16px;font-weight:600;color:${ink};text-decoration:none;">${esc(words)}</a></td>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr>${cell(main, BLUE, '#FFFFFF')}${
    quiet ? `<td style="width:8px;font-size:0;">&nbsp;</td>${cell(quiet, PALE, BLUE)}` : ''
  }</tr></table>`;
};

/** The call, on Blue 50: the day, then the hour. `was` is the time it had before. */
const callBox = (when: string, was?: string) => {
  const at = when.lastIndexOf(', ');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr><td style="background:${PALE};border-radius:12px;padding:14px 16px;">
<p style="margin:0;${NAME}">${esc(when.slice(0, at))}</p>
<p style="margin:2px 0 0;${SMALL}color:${BODY};">${esc(when.slice(at + 2))}, 30-minute video call</p>
${was ? `<p style="margin:2px 0 0;${SMALL}">Was <span style="text-decoration:line-through;">${esc(was)}</span></p>` : ''}</td></tr></table>`;
};

/** Who you are meeting, as a row, then what they say and what you share. */
const person = ({ match, shared, links }: MatchFacts) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr>
<td style="padding-right:12px;"><img src="${esc(match.avatar)}" width="48" height="48" alt="" style="display:block;width:48px;height:48px;border-radius:50%;"></td>
<td><p style="margin:0;${NAME}">${esc(match.name)}</p><p style="margin:0;${SMALL}">${esc(match.role)}, ${esc(match.place)}</p></td>
</tr></table>
${match.bio ? para(esc(match.bio), 12) : ''}
<p style="margin:12px 0 0;${SMALL}">${shared.length ? `You both like ${esc(list(shared))}. ` : ''}${link(links.profile, 'See profile')}</p>`;

const shell = (f: MatchFacts, subject: string, preview: string, body: string, face = true): Email => ({
  subject,
  preview,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
<style>@media (max-width:480px){.out{padding:0!important}.in{padding:28px 20px!important;border-radius:0!important}}</style>
<!--[if mso]><style>*{font-family:'Segoe UI',Arial,sans-serif!important}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:#FAFAFA;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FAFAFA;"><tr><td class="out" align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;"><tr><td class="in" style="background:#FFFFFF;border-radius:16px;padding:32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;"><tr>
<td><img src="${esc(f.logo)}" width="28" height="28" alt="Relethe" style="display:block;width:28px;height:28px;"></td>
${face ? `<td align="right"><img src="${esc(f.match.avatar)}" width="32" height="32" alt="${esc(f.match.name)}" style="display:block;width:32px;height:32px;border-radius:50%;"></td>` : ''}
</tr></table>
${body}
</td></tr>
<tr><td style="padding:16px 20px 24px;${SMALL}font-size:12px;line-height:18px;text-align:center;">You’re getting this because Relethe introduced you to ${esc(firstOf(f.match.name))}.<br>${link(f.links.settings, 'Choose which emails you get')}</td></tr></table>
</td></tr></table>
</body>
</html>`,
});

/** 1. You have been matched, and the time is already found. */
export function introEmail(f: MatchFacts): Email {
  const first = firstOf(f.match.name);
  return shell(f, `${f.to}, meet ${f.match.name}`, `You’re both free ${f.when}. Can you make it?`, [
    heading(`${f.to}, please meet ${first}.`),
    para('We found a time you’re both free. Can you make it?'),
    person(f),
    callBox(f.when),
    buttons(['CONFIRM CALL', f.links.confirm], ['RESCHEDULE', f.links.reschedule]),
    aside(`Want to say hello first? ${link(f.links.message, `Message ${first}`)}`),
  ].join('\n'), false);
}

/** 2. They moved it. `was` is the time it had. */
export function movedEmail(f: MatchFacts & { was: string }): Email {
  const first = firstOf(f.match.name);
  return shell(f, `${first} moved your call to ${f.when}`, 'Can you make the new time?', [
    heading(`${first} moved your call.`),
    para('Can you make the new time?'),
    callBox(f.when, f.was),
    buttons(['CONFIRM CALL', f.links.confirm], ['RESCHEDULE', f.links.reschedule]),
  ].join('\n'));
}

/** 3. The nudge: they are in the call and you aren't. `words` is what they sent. */
export function waitingEmail(f: MatchFacts & { words: string }): Email {
  const first = firstOf(f.match.name);
  return shell(f, `${first} is waiting for you in your call`, f.words, [
    heading(`${first} is waiting for you.`),
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;"><tr><td style="background:${PALE};border-radius:12px;padding:12px 16px;${READ}color:${INK};">${esc(f.words)}</td></tr></table>`,
    buttons(['JOIN CALL', f.links.join], ['MESSAGE', f.links.message]),
    aside(`Can’t make it? ${link(f.links.reschedule, 'Find another time')} so ${esc(first)} isn’t left waiting.`),
  ].join('\n'));
}

/** 4. A missed call, to whoever waited. */
export function theyMissedEmail(f: MatchFacts): Email {
  const first = firstOf(f.match.name);
  return shell(f, `${first} missed your call`, 'Thank you for waiting. It doesn’t count against you.', [
    heading(`${first} missed your call.`),
    para('Thank you for waiting. It doesn’t count against you. Would you like to find another time?'),
    buttons(['FIND ANOTHER TIME', f.links.reschedule], ['MESSAGE', f.links.message]),
  ].join('\n'));
}

/** 4. The same call, to whoever missed it. The third one also says matching is on pause. */
export function youMissedEmail(f: MatchFacts & { paused?: boolean }): Email {
  const first = firstOf(f.match.name);
  if (f.paused) {
    return shell(f, 'Matching is on pause', `You missed your call with ${first}. That’s three missed calls.`, [
      heading('Matching is on pause.'),
      para(`You missed your call with ${strong(first)}, who came and waited. That’s three missed calls, so we won’t make new matches for now.`),
      para('The calls you’ve booked are still on. When you have time to meet people again, turn matching back on in Availability.', 12),
      buttons(['OPEN AVAILABILITY', f.links.availability], [`MESSAGE ${first.toUpperCase()}`, f.links.message]),
      aside(`Not what happened? ${link(f.links.message, 'Tell us')}`),
    ].join('\n'));
  }
  return shell(f, `You missed your call with ${first}`, `${first} came and waited. Would you like to find another time?`, [
    heading('You missed your call.'),
    para(`${esc(first)} came and waited. Would you like to find another time?`),
    buttons(['FIND ANOTHER TIME', f.links.reschedule], ['MESSAGE', f.links.message]),
    aside('If plans change, move or cancel a call before it starts and it never counts. After three missed calls, matching goes on pause.'),
    aside(`Not what happened? ${link(f.links.message, 'Tell us')}`),
  ].join('\n'));
}
