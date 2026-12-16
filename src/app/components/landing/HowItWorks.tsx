import { Card, CardImage, TitlePill, DescriptivePill } from './primitives';
import step1 from '../../../assets/landing/step-1-tell-us.webp';
import step2 from '../../../assets/landing/step-2-introduced.webp';
import step3 from '../../../assets/landing/step-3-matches.webp';
import step4 from '../../../assets/landing/step-4-priors.webp';

type StepCard = {
  theme: 'light' | 'dark';
  step: string;
  title: string;
  body: string;
  img: string;
  /** Anchors the crop to the top so heads survive a narrow frame. */
  hasPerson?: boolean;
};

const CARDS: StepCard[] = [
  { theme: 'light', step: 'STEP 1', title: 'Tell us about you', img: step1, body: 'Relethe matches you with up to five people a week based on who you actually are, not who you perform to be.' , hasPerson: true },
  { theme: 'dark', step: 'STEP 2', title: 'Get introduced', img: step2, body: 'A daily edition of selected posts. Short-form, intentional, finite. It ends. That is the point.' , hasPerson: true },
  { theme: 'dark', step: 'STEP 3', title: 'Meet your matches', img: step3, body: 'You choose who you meet. The more honest you are, the better the match. Up to five introductions a week.' , hasPerson: true },
  { theme: 'light', step: 'STEP 4', title: 'Update your priors', img: step4, body: 'Set your availability, your frequency, your boundaries. Every introduction is a deliberate choice.' , hasPerson: true },
];

/** One step. The card's own surface decides every colour inside it. */
function StepTile({ theme, step, title, body, img, hasPerson }: StepCard) {
  const surface = theme === 'dark' ? 'blue' : 'light';
  return (
    <Card
      variant={theme === 'dark' ? 'blue' : 'lightAlt'}
      className="group flex w-full max-w-[560px] flex-col gap-[16px] px-[16px] pb-[24px] pt-[16px] sm:w-[calc(50%-18px)]"
    >
      <div className="flex flex-col gap-[24px] pb-[8px]">
        <div className="flex items-center justify-between">
          <TitlePill surface={surface}>HOW IT WORKS</TitlePill>
          <DescriptivePill surface={surface}>{step}</DescriptivePill>
        </div>

        <div className="flex flex-col gap-[12px]">
          <p className="type-display text-[clamp(26px,3.5vw,40px)] font-normal leading-none">{title}</p>
          <p className="text-[16px] font-normal leading-[1.2]">{body}</p>
        </div>
      </div>

      <CardImage src={img} hasPerson={hasPerson} className="h-[clamp(240px,40vw,454px)] w-full" />
    </Card>
  );
}

export default function HowItWorks() {
  return (
    <section className="w-full bg-[var(--color-yellow-50)] px-[clamp(20px,6vw,120px)] py-[clamp(48px,8vw,120px)]">
      <div className="mx-auto flex w-full max-w-[1156px] flex-wrap items-start justify-center gap-[36px]">
        {CARDS.map((c) => (
          <StepTile key={c.step} {...c} />
        ))}
      </div>
    </section>
  );
}
