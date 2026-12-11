'use client';

import { useEffect, useRef, useState } from 'react';

import Header from './Header';
import Hero from './Hero';
import About from './About';
import Work from './Work';
import WorkDetail from './WorkDetail';
import Project from './Project';
import Skill from './Skill';
import Contact from './Contact';
import Footer from './Footer';
import { scrollToId, startSmoothScroll, useParallax, useRevealAll } from '../lib/motion';
import { LangProvider } from '../lib/i18n';

const workIdFromHash = () => {
  const h = window.location.hash;
  return h.startsWith('#/work/') ? decodeURIComponent(h.slice('#/work/'.length)) : null;
};

/** Counts one visit per browser session on the live site; skips localhost and a signed-in admin. */
function useVisitCounter() {
  useEffect(() => {
    try {
      if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
      if (sessionStorage.getItem('visit-sent')) return;
      if (Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'))) return;
      let vid = localStorage.getItem('visitor-id');
      if (!vid) {
        vid = crypto.randomUUID();
        localStorage.setItem('visitor-id', vid);
      }
      sessionStorage.setItem('visit-sent', '1');
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vid, path: location.pathname + location.hash, referrer: document.referrer }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* storage blocked: not counted */
    }
  }, []);
}

const Site = ({ content }) => {
  const [workId, setWorkId] = useState(null);
  const root = useRef(null);

  useRevealAll(root, workId);
  useParallax(root);
  useVisitCounter();

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const onHash = () => setWorkId(workIdFromHash());
    onHash();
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
    if (id && !id.startsWith('/')) requestAnimationFrame(() => scrollToId(id, { instant: true }));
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
    window.location.hash = `#/work/${work.slug}`;
  };

  return (
    <div ref={root}>
      <Header onNavigate={navigate} isHome={!workId} />
      {/* overflow-x-clip: slide-in reveals start off-screen and must not add a sideways scroll. */}
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        {workId ? (
          <WorkDetail works={content.experiences} workId={workId} onBack={() => navigate('work')} />
        ) : (
          <>
            <Hero hero={content.hero} onNavigate={navigate} />
            <About about={content.about} />
            <Work works={content.experiences} onSelectWork={openWork} />
            <Project projects={content.projects} />
            <Skill skills={content.skills} />
            <Contact contact={content.contact} socials={content.socials} />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} contact={content.contact} socials={content.socials} />
    </div>
  );
};

const App = (props) => (
  <LangProvider>
    <Site {...props} />
  </LangProvider>
);

export default App;
