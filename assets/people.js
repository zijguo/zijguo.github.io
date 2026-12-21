// The names and links are always available. Defer the full-resolution
// portraits until the team is close, even on browsers with a long lazy-load margin.
(() => {
  const grid = document.querySelector('.portraits');
  if (!grid) return;
  const show = () => {
    for (const slot of grid.querySelectorAll('template')) {
      slot.replaceWith(slot.content);
    }
    grid.classList.remove('pending');
  };
  if (!('IntersectionObserver' in window)) return show();
  grid.classList.add('pending');
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      show();
    }
  }, { rootMargin: '190px 0px' });
  observer.observe(grid);
})();
