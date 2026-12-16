import { LangNote } from './i18n/LangNote';
import { Suspense, lazy, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Footer, Header, MobileNav } from './components/Brand';
import type { Meta } from './seo';

const SITE = 'https://aarambh.sbs';

const Sahayak = lazy(() => import('./components/Sahayak'));

/** Keeps <head> in step with the page on client-side navigation. */
async function applyMeta(path: string) {
  // seo.ts carries all guide data, so it loads in the background; the first page's <head> is already prerendered.
  const m: Meta = (await import('./seo')).metaFor(path);
  document.title = m.title;
  const set = (sel: string, attr: string, val: string) => {
    let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(sel);
    if (!el) {
      el = document.createElement(sel.startsWith('link') ? 'link' : 'meta') as HTMLMetaElement;
      const [, k, v] = sel.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/)!;
      el.setAttribute(k, v);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };
  const url = SITE + (path === '/' ? '/' : path.replace(/\/+$/, ''));
  set('meta[name="description"]', 'content', m.description);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.description);
  set('meta[property="og:url"]', 'content', url);
  set('link[rel="canonical"]', 'href', url);
  set('meta[name="robots"]', 'content', m.noindex ? 'noindex' : 'index,follow');
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { applyMeta(pathname); }, [pathname]);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' }), 60);
  }, [pathname, hash]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <LangNote />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <Suspense fallback={null}><Sahayak /></Suspense>
    </>
  );
}
