/**
 * SYNTHESIZER / INTERESTS — the corpus, read off `synthesizer / interests /
 * opened` 1477:79990 and its closed sibling 1499:92477.
 *
 * SEVEN CATEGORIES, EACH A PAIR OF TOPICS, EACH TOPIC TEN WORDS. That is the
 * shape the file draws and it does not vary: 7 x 2 x 10 = 140 words of
 * vocabulary, plus whatever this account typed into the `Add yours...` field.
 *
 * NOTHING HERE IS A COUNT. The frame puts a yellow `Nob` on every row and a
 * `36/40` on the aside's bar, and every one of those numbers is
 * `picked + added` — summed per row for the Nob, over the whole page for the
 * aside. They reconcile exactly against the frame (5, 3, 4, 7, 8, 5, 4 = 36),
 * which is how we know they are derived rather than authored. Storing them
 * would be storing a thing that can disagree with itself the moment someone
 * picks a chip.
 *
 * THE CAP IS THE ONE NUMBER THAT IS REAL. 40 is a rule about the account, not
 * a tally of it, so it is written down.
 */

/** One half of a category: a `Label` 1281:25240 over its own chip wrap. */
export type Topic = {
  /** Drawn as the file writes it; `Label` renders it uppercase. */
  label: string;
  /** The vocabulary. `Chip` 872:11371 draws each one dashed until picked. */
  options: string[];
  /** Which of `options` the frame draws at `State=active`. */
  picked: string[];
  /** `added-chips` — what this account typed in. Not in `options`. */
  added: string[];
};

export type Interest = {
  /** `interest-title`, in `surface/neutral/deep` — a true black, as goals is. */
  title: string;
  topics: [Topic, Topic];
};

/** `Interest log`'s `36/40`. The ceiling, not the tally. */
export const INTEREST_CAP = 40;

export const INTERESTS: Interest[] = [
  {
    title: 'Science & Technology',
    topics: [
      {
        label: 'science',
        options: [
          'Biology', 'Chemistry', 'Physics', 'Astronomy', 'Neuroscience',
          'Genetics', 'Climate Science', 'Materials Science', 'Public Health',
          'Scientific Research',
        ],
        picked: [],
        added: ['Astrophysics', 'Genetic Engineering'],
      },
      {
        label: 'Technology',
        options: [
          'Software Engineering', 'AI & Machine Learning', 'Data Science',
          'Cybersecurity', 'Robotics', 'Cloud Computing', 'Product Engineering',
          'Web Development', 'AR / VR', 'Developer Tools',
        ],
        picked: ['AI & Machine Learning'],
        added: ['Quantum Computing', 'IoT Systems'],
      },
    ],
  },
  {
    title: 'Business & Finance',
    topics: [
      {
        label: 'Business',
        options: [
          'Entrepreneurship', 'Marketing', 'Sales', 'Consulting', 'E-commerce',
          'Retail', 'Real Estate', 'Business Strategy', 'Operations',
          'Partnerships',
        ],
        picked: ['Entrepreneurship', 'Marketing'],
        added: [],
      },
      {
        label: 'Finance',
        options: [
          'Angel Investing', 'Financial Planning', 'Venture Capital',
          'Investment Banking', 'Quant Finance', 'Fintech', 'Economics',
          'Portfolio Management', 'Private Equity', 'Crypto',
        ],
        picked: ['Venture Capital'],
        added: [],
      },
    ],
  },
  {
    title: 'Sports & Entertainment',
    topics: [
      {
        label: 'Sports',
        options: [
          'Football', 'Basketball', 'Soccer', 'Baseball', 'Tennis', 'Golf',
          'Motorsports', 'Boxing', 'Hockey', 'Rugby',
        ],
        picked: [],
        added: ['Pickleball', 'Formula 1'],
      },
      {
        label: 'Entertainment',
        options: [
          'Film', 'Television', 'Music', 'Podcasts', 'Comedy', 'Theater',
          'Anime & Manga', 'Documentaries', 'Board Games', 'Pop Culture',
        ],
        picked: [],
        added: ['Horror', 'Video Gaming'],
      },
    ],
  },
  {
    title: 'Social & Humanitarian Causes',
    topics: [
      {
        label: 'Social Causes',
        options: [
          'Climate Action', 'Racial Equity', 'Gender Equality', 'LGBTQ+ Rights',
          'Education Access', 'Disability Rights', 'Animal Welfare',
          'Civic Engagement', 'Housing Justice', 'Digital Rights',
        ],
        picked: ['Climate Action', 'Education Access'],
        added: ['Prison Reform', 'Voting Rights'],
      },
      {
        label: 'Humanitarian Causes',
        options: [
          'Disaster Relief', 'Refugee Support', 'Food Security', 'Clean Water',
          'Global Health', 'Poverty Alleviation', 'Human Rights',
          'Child Welfare', 'Peacebuilding', 'Emergency Aid',
        ],
        picked: ['Refugee Support'],
        added: ['Medical Aid', 'Conflict Relief'],
      },
    ],
  },
  {
    title: 'Literature & Arts',
    topics: [
      {
        label: 'Literature',
        options: [
          'Contemporary Fiction', 'Classic Literature', 'Poetry', 'Memoir',
          'Science Fiction', 'Fantasy', 'Mystery', 'Historical Fiction',
          'Essays', 'Graphic Novels',
        ],
        picked: ['Poetry', 'Memoir', 'Science Fiction'],
        added: [],
      },
      {
        label: 'Arts',
        options: [
          'Painting', 'Illustration', 'Photography', 'Sculpture', 'Ceramics',
          'Printmaking', 'Installation Art', 'Digital Art', 'Art History',
          'Museum Culture',
        ],
        picked: ['Photography', 'Ceramics', 'Digital Art'],
        added: ['Street Art', 'Textile Arts'],
      },
    ],
  },
  {
    title: 'Culture & Beliefs',
    topics: [
      {
        label: 'Culture',
        options: [
          'Gothic', 'Gestalt', 'Absurdism', 'Stoicism', 'Existentialism',
          'Liberalism', 'Conservatism', 'Political Theory', 'Ethics',
          'Postmodernism',
        ],
        picked: ['Gothic', 'Absurdism', 'Stoicism'],
        added: [],
      },
      {
        label: 'Beliefs',
        options: [
          'Christianity', 'Islam', 'Judaism', 'Buddhism', 'Hinduism', 'Orisa',
          'Humanism', 'Interfaith', 'Agnosticism', 'Atheism',
        ],
        picked: ['Christianity', 'Orisa'],
        added: [],
      },
    ],
  },
  {
    title: 'Lifestyle & Wellness',
    topics: [
      {
        label: 'Lifestyle',
        options: [
          'Travel', 'Food & Dining', 'Fashion', 'Home & Interiors', 'Gardening',
          'Personal Style', 'Sustainable Living', 'Pets', 'Parenting',
          'Local Experiences',
        ],
        picked: ['Travel', 'Sustainable Living'],
        added: [],
      },
      {
        label: 'Wellness',
        options: [
          'Meditation', 'Mental Health', 'Nutrition', 'Sleep', 'Yoga',
          'Strength Training', 'Mindfulness', 'Therapy', 'Healthy Habits',
          'Work-Life Balance',
        ],
        picked: ['Meditation', 'Mental Health'],
        added: [],
      },
    ],
  },
];

/** A row's yellow `Nob`: what you have chosen in it, typed-in included. */
export const rowCount = (i: Interest) =>
  i.topics.reduce((n, t) => n + t.picked.length + t.added.length, 0);

/**
 * `All interest tags` — every chosen word on the page, ADDED FIRST and then
 * PICKED, each in page order. That ordering is the frame's, not a convenience:
 * 1482:90531 runs the 14 typed-in ones before the 22 chosen ones, which puts
 * what you wrote yourself at the top of the list you would prune from.
 */
export const allTags = (rows: Interest[] = INTERESTS) => [
  ...rows.flatMap((i) => i.topics.flatMap((t) => t.added)),
  ...rows.flatMap((i) => i.topics.flatMap((t) => t.picked)),
];

/** `Added just now` — the typed-in ones alone. */
export const addedTags = (rows: Interest[] = INTERESTS) =>
  rows.flatMap((i) => i.topics.flatMap((t) => t.added));
