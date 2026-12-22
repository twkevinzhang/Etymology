/**
 * Scrolls a page section to the top of the window.
 *
 * Sections out of view are not laid out (see base.css), so their heights are guesses until they
 * have been shown once. They are laid out for the length of the jump, or it would miss its target.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const root = document.documentElement;
  root.classList.add('is-jumping');
  // Two frames: charts size themselves once laid out, which changes the heights again.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const done = () => {
        window.clearTimeout(timer);
        document.removeEventListener('scrollend', done);
        root.classList.remove('is-jumping');
      };
      // `scrollend` never comes if the section is already in place, or in older Safari.
      const timer = window.setTimeout(done, 2000);
      document.addEventListener('scrollend', done);
    }),
  );
}

const idle = () => new Promise<unknown>((r) => ('requestIdleCallback' in window ? window.requestIdleCallback(r) : setTimeout(r, 200)));
const frame = () => new Promise(requestAnimationFrame);

/**
 * Lays the deferred sections out one at a time while the page is idle. Otherwise the first scroll
 * into each would stutter, as the browser would have to do all of it in one frame.
 */
export async function prepareSections() {
  await document.fonts.ready;
  for (const el of document.querySelectorAll<HTMLElement>('main > .section')) {
    await idle();
    el.style.contentVisibility = 'visible';
    await frame();
    await frame();
    el.style.contentVisibility = '';
  }
}
