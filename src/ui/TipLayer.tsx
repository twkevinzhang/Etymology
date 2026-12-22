import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ID = 'zh-tip';
const GAP = 8;
const EDGE = 12;

/** The one tip shared by everything that carries `data-zh`. */
export default function TipLayer() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const find = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-zh]') : null);
    let touch = false;
    const hide = () => setEl(null);
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') setEl(find(e.target));
    };
    // A finger lifting also "leaves" the page, just before its click.
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') hide();
    };
    const onFocus = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof HTMLElement && t.matches(':focus-visible')) setEl(find(t) ?? (t.matches('a') ? t.querySelector<HTMLElement>('[data-zh]') : null));
    };
    const onDown = (e: PointerEvent) => {
      touch = e.pointerType === 'touch';
    };
    // A tap opens a label's tip and the next tap anywhere closes it. Links just open.
    const onClick = (e: MouseEvent) => {
      if (!touch) return;
      const t = find(e.target);
      setEl((cur) => (t && t !== cur && !t.closest('a, button') ? t : null));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', hide);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    window.addEventListener('hashchange', hide);
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', hide, { capture: true });
      window.removeEventListener('hashchange', hide);
    };
  }, []);

  useLayoutEffect(() => {
    const b = box.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2 - b.offsetWidth / 2, EDGE), document.documentElement.clientWidth - b.offsetWidth - EDGE);
    const above = r.top - b.offsetHeight - GAP;
    b.style.left = `${x}px`;
    b.style.top = `${above < EDGE ? r.bottom + GAP : above}px`;
    // Labels already carry their Chinese for screen readers; links do not.
    const link = el.closest('a');
    link?.setAttribute('aria-describedby', ID);
    return () => link?.removeAttribute('aria-describedby');
  }, [el]);

  return el ? <div key={el.dataset.zh} ref={box} id={ID} role="tooltip" className="zh-tip">{el.dataset.zh}</div> : null;
}
