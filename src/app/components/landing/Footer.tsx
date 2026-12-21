import { useNavigate } from 'react-router';
import { Logomark } from './brand';

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="w-full overflow-hidden bg-[var(--color-blue-600)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-between gap-4 px-[clamp(20px,5vw,40px)] py-[40px] text-center sm:flex-row sm:text-left md:min-h-[152px]">
        <p className="order-2 flex-1 text-[13px] font-normal leading-[18px] text-white sm:order-1">
          RELETHE, INC · 2026
        </p>
        {/* THE DEMO DOOR. The logomark, and nothing that says so: the
            prototype is the owner's, for pitching, not part of the site's
            sign-up goal, so it sits where a visitor is not prompted to click
            (owner, 2026-12-17). It was EXPLORE DEMO in the nav.
            It opens on SIGN-UP every time, even in a browser that remembers
            the password, and sign-up goes on into the prototype (owner,
            2026-12-21). */}
        <button
          type="button"
          onClick={() => navigate('/prototype/onboarding')}
          aria-label="Relethe"
          className="order-1 flex rounded-full p-[4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)] sm:order-2"
        >
          <Logomark size={20} />
        </button>
        <p className="order-3 flex-1 text-[13px] font-normal leading-[18px] text-white sm:text-right">
          NETWORKING WITHOUT PERFORMANCE
        </p>
      </div>
    </footer>
  );
}
