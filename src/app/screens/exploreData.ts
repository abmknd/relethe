import type { PostRecord } from '../ds';
import { POSTS } from './appDemo';
import { PERSONAS, postsFor } from './personas';
import { createStore } from './store';

/** What is typed in a search bar anywhere: Enter carries it to Explore. */
export const exploreQuery = createStore('');

/** Everything the cast has written, the feed's own first, each post once. */
const ALL: PostRecord[] = [...POSTS, ...Object.values(PERSONAS).flatMap((p) => (p ? postsFor(p) : []))].filter(
  (p, i, all) => all.findIndex((q) => q.body === p.body) === i,
);

/**
 * WHICH POSTS SIT UNDER A CATEGORY, by how each one opens. A post record has
 * no category of its own (the live table will), and the cast already writes
 * about these things, so this points at what exists. Nobody has written about
 * Skate, so it shows its empty state.
 */
const UNDER: Record<string, string[]> = {
  Cities: ['The city before 6am', 'Alfama, 6am', 'Hong Kong, Singapore', 'Tokyo to Seoul'],
  Sport: ['Day 200 of 5am training'],
  'Slow Living': ['Best one-on-one I had', 'Coffee, an open book', 'Harvest from the test plots', 'New flat, half the boxes'],
  Music: ['Saturday digging in San Telmo', 'Found this JVC', 'The loudest sound in a game'],
  Poetry: ['This week’s reading pile', 'Clear writing is a form', 'Every manuscript has one sentence'],
  'Studio Practice': ['Sunday studio', 'Six months of independent work'],
  Skate: [],
  Architecture: ['An entrance tells you', 'The best room in any building'],
  'Design Ethics': ['Silence in a group decision', 'A click is not a yes', 'Every empty state is a chance'],
};

export function explorePosts(category: string | null, query: string): PostRecord[] {
  const q = query.trim().toLowerCase().replace(/^@/, '');
  const pool = category
    ? (UNDER[category] ?? []).flatMap((start) => ALL.filter((p) => p.body.startsWith(start)))
    : q ? ALL : POSTS;
  return q ? matching(pool, q) : pool;
}

/** Posts whose words or author carry the query. */
export function matching(posts: PostRecord[], query: string): PostRecord[] {
  const q = query.trim().toLowerCase().replace(/^@/, '');
  if (!q) return posts;
  return posts.filter((p) => [p.body, p.name, p.handle].some((s) => s.toLowerCase().includes(q)));
}
