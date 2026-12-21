import { ENDORSED, ENDORSED_TAGS } from './appDemo';
import { personaFor } from './personas';
import { createStore } from './store';
import type { PersonRecord } from '../ds';

/** Who you endorse. Matches, Endorsed lists it, and the Synthesizer's
 *  "Endorse him" adds to it, newest first. */
export const endorsed = createStore<{ person: PersonRecord; tags: string[] }[]>(
  ENDORSED.map((person, i) => ({ person, tags: ENDORSED_TAGS[i] ?? [] })),
);

export function endorse(name: string) {
  const p = personaFor({ name });
  if (!p) return;
  endorsed.set((list) =>
    list.some((e) => e.person.handle === p.handle)
      ? list
      : [{ person: { name: p.name, handle: p.handle, avatar: p.avatar, verified: p.verified, bio: p.bio }, tags: p.interests }, ...list],
  );
}

export const unendorse = (handle: string) =>
  endorsed.set((list) => list.filter((e) => e.person.handle !== handle));
