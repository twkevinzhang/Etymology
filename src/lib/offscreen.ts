/**
 * Pauses looping CSS animations while they are out of view.
 *
 * One running animation is enough to keep the browser updating the whole page on every frame, so
 * a loop nobody can see still makes scrolling heavy. Works for any `infinite` animation, on an
 * element or its ::before/::after; base.css holds the rule that does the pausing.
 */
export function pauseOffscreenAnimations() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target.isConnected) target.toggleAttribute('data-offscreen', !isIntersecting);
        else io.unobserve(target);
      }
    },
    { rootMargin: '100px' },
  );
  document.addEventListener('animationstart', (e) => {
    const el = e.target as Element;
    const loops = el
      .getAnimations({ subtree: true })
      .some((a) => (a as CSSAnimation).animationName === e.animationName && a.effect?.getTiming().iterations === Infinity);
    if (loops) io.observe(el);
  });
}
