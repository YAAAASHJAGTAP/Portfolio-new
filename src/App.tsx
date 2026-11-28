import {useEffect} from 'react';
import {About} from './components/About';
import {Ambient} from './components/Ambient';
import {Footer, Header} from './components/Chrome';
import {Booking} from './components/Booking';
import {EditSuite} from './components/EditSuite';
import {Hero} from './components/Hero';
import {Hud} from './components/Hud';
import {Marquee} from './components/Marquee';
import {Posters} from './components/Posters';
import {Services} from './components/Services';
import {Packages} from './components/Packages';
import {Process} from './components/Process';
import {Showreel} from './components/Showreel';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Ambient />
      <div aria-hidden="true" className="grain pointer-events-none fixed inset-[-10%] z-[60] opacity-[0.05]" />
      <Header />
      <Hud />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Showreel />
        <EditSuite />
        <Services />
        <Posters />
        <Process />
        <Packages />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
