import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Atom, Bot, Cpu, Code2, Lightbulb, Radio } from 'lucide-react';
import './polish.css';

/* Pictures that already ship with the site (public/assets) */
export const localPictures = [
  '/assets/hero-students-edtech.png',
  '/assets/edtech-learning-lab.png',
  '/assets/school-programs-stem-robotics.png',
  '/assets/stackenzo-stem-robotics-kit.png',
  '/assets/hero-learning-journey.png',
];

export const pictureFor = (seed: string, offset = 0) => {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return localPictures[(sum + offset) % localPictures.length];
};

let fallbackCount = 0;

/* Site wide effects: scroll progress, reveal on scroll, card glow, broken-image fallback */
export function SiteEffects() {
  const reduce = useReducedMotion();

  useEffect(() => {
    const bar = document.documentElement;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty('--fx-progress', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    if (reduce) return;
    const selector = [
      '.school-program-card', '.vm-card', '.team-card', '.impact-card', '.course-category-link',
      '.project-card', '.project-impact > div', '.directory-bottom-cta', '.about-next-step',
      '.contact-intro', '.enquiry-form', '.college-story-step', '.course-story-step',
    ].join(',');
    const skip = '.program-detail--scroll-reveal';
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('fx-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (seen.has(el) || el.closest(skip)) return;
        seen.add(el);
        const siblings = el.parentElement ? [...el.parentElement.children] : [];
        el.style.setProperty('--fx-i', String(Math.max(0, siblings.indexOf(el)) % 6));
        el.classList.add('fx-pre');
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [reduce]);

  useEffect(() => {
    const glowSelector = '.school-program-card, .vm-card, .team-card, .impact-card, .project-card, .directory-program-card, .program-detail-card, .course-track-card, .course-category-link, .enquiry-form';
    const onMove = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(glowSelector);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      target.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    // Gallery photos come from an external host; fall back to bundled pictures if one cannot load.
    const onError = (event: Event) => {
      const img = event.target as HTMLImageElement;
      if (!(img instanceof HTMLImageElement) || img.dataset.fxFallback) return;
      if (!img.src.includes('images.unsplash.com')) return;
      img.dataset.fxFallback = '1';
      fallbackCount += 1;
      img.src = localPictures[fallbackCount % localPictures.length];
    };
    document.addEventListener('error', onError, true);
    return () => document.removeEventListener('error', onError, true);
  }, []);

  return <div className="fx-progress" aria-hidden="true"><span /></div>;
}

/* Scrolling ribbon of words that already exist on the site */
export function Ticker({ items }: { items: string[] }) {
  const row = [...items, ...items];
 // return <div className="fx-ticker" aria-hidden="true"><div className="fx-ticker-track">{row.map((item, index) => <span key={`${item}-${index}`}>{item}<i /></span>)}</div></div>;
}

/* Decorative floating icons used behind hero and call-to-action areas */
export function FloatingTech({ className = '' }: { className?: string }) {
  return <div className={`fx-floaters ${className}`} aria-hidden="true">
    <span className="f1"><Bot /></span><span className="f2"><Cpu /></span><span className="f3"><Atom /></span>
    <span className="f4"><Code2 /></span><span className="f5"><Lightbulb /></span><span className="f6"><Radio /></span>
    <i className="d1" /><i className="d2" /><i className="d3" /><i className="d4" />
  </div>;
}

/* Photo card that floats in the program hero */
export function HeroPhoto({ seed }: { seed: string }) {
  const reduce = useReducedMotion();
  return <motion.figure className="fx-art-photo" initial={reduce ? false : { opacity: 0, x: 40, rotate: 4 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ duration: .9, delay: .25, ease: [.2, .7, .25, 1] }}>
    <img src={pictureFor(seed)} alt="" loading="eager" decoding="async" />
    <span className="fx-photo-shine" />
  </motion.figure>;
}
