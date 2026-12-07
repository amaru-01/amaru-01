// Rules marked data-draw and images marked data-unfold reveal once as they scroll into view.
// Only what starts below the fold is ever hidden, so nothing depends on this script to be readable.
if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  // watch the parent: an element clipped to nothing may never count as intersecting
  const waiting = new Map<Element, Element>();
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      const el = waiting.get(entry.target) as HTMLElement | SVGElement;
      observer.unobserve(entry.target);
      el.style.transitionDelay = `${Math.min(i * 70, 200)}ms`;
      el.classList.add('in');
      const done = (event: Event) => {
        if ((event as TransitionEvent).propertyName !== 'clip-path') return;
        el.classList.remove('pending', 'in');
        el.style.removeProperty('transition-delay');
        el.removeEventListener('transitionend', done);
      };
      el.addEventListener('transitionend', done);
    });
  });

  document.querySelectorAll('[data-draw], [data-unfold]').forEach((el) => {
    const watch = el.parentElement;
    if (!watch || watch.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('pending');
    waiting.set(watch, el);
    observer.observe(watch);
  });
}
