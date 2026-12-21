import type { AvatarName } from '../../assets/avatars';
import type { PostRecord } from '../ds';
import { PERSONAS, postsFor } from './personas';
import type { ProfileRecord } from './profileData';

/**
 * REPLIES AND ECHOES on `profile / others` (owner, 2026-12-21: the tabs were
 * drawn and changed nothing).
 *
 * A reply shows the post it answers, a thread line, then what this person
 * said, the pair Activity > Replies draws for you. An echo is someone else's
 * post they passed on. Both point at posts the cast has already written, by
 * the post's opening words, so a post reads the same wherever it is met; a
 * pointer that no longer matches is dropped, never shown half empty.
 *
 * The replies are written here, not transcribed: no frame draws these tabs.
 */
type Pointer = [author: AvatarName, opening: string];
type Seed = { replies: [to: Pointer, time: string, body: string][]; echoes: Pointer[] };

const ABEL: Pointer = ['abel-kant', 'Ran the same intro question'];
const ABEL_HOST: Pointer = ['abel-kant', 'The host’s real job'];
const ANA: Pointer = ['ana-duarte', 'Every empty state'];
const ANIKA: Pointer = ['anika-sharma', 'The best founder signal'];
const ANYA: Pointer = ['anya-kurosawa', 'Nobody has ever introduced me'];
const DANIEL: Pointer = ['daniel-hartmann', 'A benchmark can tell you'];
const DANIEL_HABIT: Pointer = ['daniel-hartmann', 'A useful research habit'];
const DEVITO: Pointer = ['devito-ramit', 'A click is not a yes'];
const ELEANOR: Pointer = ['eleanor-hughes', 'No farmer has ever'];
const GEORGE: Pointer = ['george-tracy', 'If the decision isn’t written'];
const IRIS: Pointer = ['iris-morrow', 'In every meeting I observed'];
const JEREMY: Pointer = ['jeremy-blunt', 'Every great brand'];
const KAI: Pointer = ['kai-shore', 'The best first message'];
const LAUREN: Pointer = ['lauren-shepard', 'Every manuscript has'];
const JIN: Pointer = ['marcus-jin', 'The city before 6am'];
const WEBB: Pointer = ['marcus-webb', 'Freelancers don’t need'];
const MAYA: Pointer = ['maya-frost', 'Silence in a group'];
const MAYA_KIND: Pointer = ['maya-frost', 'Kind and clear'];
const MONTY: Pointer = ['monty-wei', 'Six months of independent'];
const NADIA: Pointer = ['nadia-el-amin', 'A community is defined'];
const PRIYA: Pointer = ['priya-nair', 'A good triage tool'];
const REMI: Pointer = ['remi-falade', 'The best room in any'];
const RIVER: Pointer = ['river-castellano', 'The loudest sound'];
const SOFIA: Pointer = ['sofia-mendes', 'The first five minutes'];
const THEO: Pointer = ['theo-lark', 'Clear writing is'];
const XANDRA: Pointer = ['xandra-corbel', 'Three AI rulebooks'];

const ACTIVITY: Partial<Record<AvatarName, Seed>> = {
  'abel-kant': {
    replies: [
      [SOFIA, '1d', 'We tried this. Moved the welcome to the door instead of the stage and the room was talking before anyone sat down.'],
      [MAYA, 'Jul 22', 'Or waiting for the host to say it badly first. I do that on purpose now.'],
    ],
    echoes: [IRIS, REMI, KAI],
  },
  'ana-duarte': {
    replies: [
      [THEO, 'Jul 18', 'Same for interfaces. If the person has to work it out, we handed them our homework.'],
      [REMI, 'Jul 2', 'I keep trying to design a loading state people would choose to wait in. You got there with chairs.'],
    ],
    echoes: [ANYA, MAYA_KIND, RIVER],
  },
  'anika-sharma': {
    replies: [
      [WEBB, '7h', 'The three founders I passed on in payments were all building a better invoice. This is the pitch I was waiting for.'],
      [GEORGE, 'Jul 11', 'I ask for the last written decision in every first meeting. It tells me more than the deck.'],
    ],
    echoes: [ELEANOR, DANIEL_HABIT, PRIYA],
  },
  'anya-kurosawa': {
    replies: [
      [KAI, 'Jul 14', 'In Japanese we would call that doing your homework quietly. The question shows it without saying so.'],
      [JEREMY, '1d', 'Propaganda needs you to stop thinking. The brands I love ask you to notice more.'],
    ],
    echoes: [THEO, RIVER, ABEL],
  },
  'daniel-hartmann': {
    replies: [
      [DEVITO, '8h', 'We hit the same wall in evals. The easy metric is the one that never disappoints you.'],
      [IRIS, 'Jul 4', 'I would love to see this next to our review data. The first objection is usually the best one too.'],
    ],
    echoes: [XANDRA, MAYA, DEVITO],
  },
  'devito-ramit': {
    replies: [
      [DANIEL, '5h', 'Could we score it on what it asks before it answers? That is the closest I have come to measuring understanding.'],
      [ANIKA, '6h', 'It works for models too. I trust the ones that report their own error bars.'],
    ],
    echoes: [DANIEL_HABIT, KAI, PRIYA],
  },
  'eleanor-hughes': {
    replies: [
      [PRIYA, 'Jul 10', 'A farmer in Mayo told me the same about our sensors. The useful one is the one that asks at the wrong hour.'],
      [XANDRA, '4h', 'Do any of the three mention soil data? I have been asked by two ministries and neither knew about the other.'],
    ],
    echoes: [REMI, ANIKA, ABEL_HOST],
  },
  'george-tracy': {
    replies: [
      [MONTY, '4h', 'I give every new manager this exact advice. Your calendar is the only roadmap your team can actually see.'],
      [MAYA_KIND, 'Jul 5', 'Printed. It is going above the desk where I write reviews.'],
    ],
    echoes: [THEO, WEBB, IRIS],
  },
  'iris-morrow': {
    replies: [
      [MAYA, 'Jul 22', 'I have the recordings to back this up. The pause before the obvious thing runs about eleven seconds.'],
      [GEORGE, 'Jul 10', 'Half of the groups I study would disagree about whether it was even discussed.'],
    ],
    echoes: [ABEL, DANIEL_HABIT, THEO],
  },
  'jeremy-blunt': {
    replies: [[ANYA, 'Jul 18', 'Nobody remembers what you are stuck on. They remember the line you walked in with.']],
    echoes: [WEBB, ANIKA],
  },
  'kai-shore': {
    replies: [
      [ANYA, 'Jul 18', 'This is how I introduce members now. The replies come back twice as long.'],
      [SOFIA, 'Jul 9', 'And the snacks. The first five minutes, then the snacks.'],
    ],
    echoes: [NADIA, ABEL_HOST, MAYA_KIND],
  },
  'lauren-shepard': {
    replies: [
      [THEO, 'Jul 17', 'I am sending this to four authors today. One of them will think it is about someone else.'],
      [ANYA, 'Jul 19', 'A good jacket blurb does the same. It says what the book is stuck on.'],
    ],
    echoes: [IRIS, REMI, DANIEL],
  },
  'marcus-jin': {
    replies: [
      [MONTY, '4h', 'Mine is a walk. If it is on the route, it gets decided.'],
      [GEORGE, 'Jul 11', 'We put ours in the repo next to the code. The arguments got shorter the same week.'],
    ],
    echoes: [DANIEL, RIVER, MONTY],
  },
  'marcus-webb': {
    replies: [
      [ANIKA, '5h', 'Last quarter: I hired for speed and got it. Happy to share the rest over coffee.'],
      [MONTY, 'Jul 16', 'Charge for the outcome is also how you get paid on time. Hours invite a debate.'],
    ],
    echoes: [ANIKA, GEORGE],
  },
  'maya-frost': {
    replies: [
      [IRIS, 'Jul 3', 'And the person who raised it usually apologised first. We should count those too.'],
      [NADIA, '2d', 'Teams as well. I ask what they let slide before I ask about their values.'],
    ],
    echoes: [ABEL_HOST, IRIS, THEO],
  },
  'monty-wei': {
    replies: [
      [WEBB, '7h', 'As someone who sent nine invoices this month: please hurry.'],
      [JIN, 'Jul 20', 'I tried it for a week in Frankfurt. It is negotiating with you by 5:40.'],
    ],
    echoes: [GEORGE, JIN, ANA],
  },
  'nadia-el-amin': {
    replies: [
      [MAYA_KIND, 'Jul 4', 'Every report I handle comes down to this. The kindest messages are the ones that say exactly what happened.'],
      [ABEL, '1h', 'I changed my mind about warnings. They work better as a question.'],
    ],
    echoes: [KAI, SOFIA, MAYA],
  },
  'priya-nair': {
    replies: [
      [ELEANOR, 'Jul 9', 'Doctors ask me one thing: is it safe to send them home? Same product, different field.'],
      [DANIEL, '4h', 'In a clinic we call that a good bedside manner and a bad diagnosis.'],
    ],
    echoes: [ELEANOR, DEVITO, REMI],
  },
  'remi-falade': {
    replies: [
      [SOFIA, 'Jul 8', 'The door does most of it. If people have to push hard, they arrive a little cross.'],
      [IRIS, 'Jul 15', 'A round table shortens that gap. I have watched it happen in the same room, twice.'],
    ],
    echoes: [ABEL, LAUREN, RIVER],
  },
  'river-castellano': {
    replies: [
      [JIN, 'Jul 20', 'It is also the only time you can record it. By seven the buses own the low end.'],
      [LAUREN, 'Jul 8', 'Every track has one bar like that. It is never the one I start with.'],
    ],
    echoes: [ANYA, REMI, JIN],
  },
  'sofia-mendes': {
    replies: [
      [ABEL, '2h', 'We asked it at the Lisbon cohort. Two people stayed an hour after closing to finish answering.'],
      [KAI, 'Jul 13', 'Adding: and one you would like to be asked yourself.'],
    ],
    echoes: [KAI, NADIA, ABEL],
  },
  'theo-lark': {
    replies: [
      [LAUREN, 'Jul 7', 'Mine is usually in an email I sent about the essay, not in the essay.'],
      [ANA, 'Jul 10', 'Stealing this for every blank page I have ever opened.'],
    ],
    echoes: [IRIS, LAUREN, MAYA],
  },
  'xandra-corbel': {
    replies: [
      [DANIEL, '4h', 'Regulators ask me the same thing about companies. The wording of the answer is always very convincing.'],
      [THEO, 'Jul 17', 'I would like this printed at the top of every consultation paper.'],
    ],
    echoes: [DANIEL, GEORGE, DEVITO],
  },
};

function find([author, opening]: Pointer): PostRecord | undefined {
  const person = PERSONAS[author];
  return person && postsFor(person).find((p) => p.body.startsWith(opening));
}

export type ReplyPair = { post: PostRecord; reply: PostRecord };

/** What this person has answered, newest first. */
export function repliesOf(person: ProfileRecord): ReplyPair[] {
  const seed = person.avatar && ACTIVITY[person.avatar];
  if (!seed) return [];
  return seed.replies.flatMap(([to, time, body], i) => {
    const post = find(to);
    if (!post) return [];
    return [{
      post,
      reply: {
        name: person.name, handle: person.handle, avatar: person.avatar, verified: person.verified,
        time, body, likes: 14 - i * 5, replies: 2 - i, echoes: 1, media: null,
      },
    }];
  });
}

/** What this person has passed on. */
export function echoesOf(person: ProfileRecord): PostRecord[] {
  const seed = person.avatar && ACTIVITY[person.avatar];
  return seed ? seed.echoes.flatMap((p) => find(p) ?? []) : [];
}
