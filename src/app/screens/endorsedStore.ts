import { ENDORSED, ENDORSED_TAGS } from './appDemo';
import { note } from './dmStore';
import { personaFor } from './personas';
import { createStore } from './store';
import type { PersonRecord } from '../ds';

/** Who you endorse. Matches, Endorsed lists it, and Synth's
 *  "Endorse him" adds to it, newest first. */
export const endorsed = createStore<{ person: PersonRecord; tags: string[] }[]>(
  ENDORSED.map((person, i) => ({ person, tags: ENDORSED_TAGS[i] ?? [] })),
);

/** Your messages with them say so too (owner, 2026-12-28). `tags`: what for.
 *  Without any, everything they are into. */
export function endorse(name: string, tags: string[] = []) {
  const p = personaFor({ name });
  if (!p || endorsed.get().some((e) => e.person.handle === p.handle)) return;
  endorsed.set((list) => [{ person: { name: p.name, handle: p.handle, avatar: p.avatar, verified: p.verified, bio: p.bio }, tags: tags.length ? tags : p.interests }, ...list]);
  note(p.name, `You endorsed ${p.name.split(' ')[0]}.`);
}

export const unendorse = (handle: string) =>
  endorsed.set((list) => list.filter((e) => e.person.handle !== handle));
