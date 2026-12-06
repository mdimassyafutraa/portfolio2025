import { useEffect, useRef, useState } from 'react';
import 'lenis/dist/lenis.css';

import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Work from './components/Work';
import WorkDetail from './components/WorkDetail';
import Project from './components/Project';
import Skill from './components/Skill';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { scrollToId, startSmoothScroll, useParallax, useRevealAll } from './lib/motion';
import { LangProvider } from './lib/i18n';

const workIdFromHash = () => {
  const h = window.location.hash;
  return h.startsWith('#/work/') ? h.slice('#/work/'.length) : null;
};

const Site = () => {
  const [workId, setWorkId] = useState(workIdFromHash);
  const root = useRef(null);

  useRevealAll(root, workId);
  useParallax(root);

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const onHash = () => setWorkId(workIdFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Pages switch at the top; a #section hash on load lands on that section.
  useEffect(() => {
    if (workId) {
      window.scrollTo(0, 0);
      return;
    }
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => scrollToId(id, { instant: true }));
  }, [workId]);

  const navigate = (id) => {
    if (workId) {
      history.pushState(null, '', `#${id}`);
      setWorkId(null);
      return;
    }
    history.replaceState(null, '', id === 'home' ? ' ' : `#${id}`);
    scrollToId(id);
  };

  const openWork = (work) => {
    window.location.hash = `#/work/${work.id}`;
  };

  return (
    <div ref={root}>
      <Header onNavigate={navigate} isHome={!workId} />
      <main id="main" tabIndex={-1} className="outline-none">
        {workId ? (
          <WorkDetail workId={workId} onBack={() => navigate('work')} />
        ) : (
          <>
            <Hero onNavigate={navigate} />
            <About />
            <Work onSelectWork={openWork} />
            <Project />
            <Skill />
            <Contact />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
};

const App = () => (
  <LangProvider>
    <Site />
  </LangProvider>
);

export default App;
