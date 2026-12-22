import '../styles/app.css';
import Hero from './components/landing/Hero';
import Story from './components/landing/Story';
import WhoIsThisFor from './components/landing/WhoIsThisFor';
import HowItWorks from './components/landing/HowItWorks';
import Survey from './components/landing/Survey';
import Footer from './components/landing/Footer';

/**
 * The Relethe landing page ("Desktop - dark"), served at "/".
 */
export default function LandingPage() {
  return (
    <div data-select="brand" className="app-root min-h-screen w-full bg-[var(--color-blue-600)]">
      <Hero />
      <Story />
      <WhoIsThisFor />
      <HowItWorks />
      <Survey />
      <Footer />
    </div>
  );
}
