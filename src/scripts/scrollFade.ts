/** Soft fade at the edges of [data-scroll-fade="x|y"] scrollers while there is more to scroll. */
const update = (el: HTMLElement) => {
  const x = el.dataset.scrollFade === 'x';
  const pos = x ? el.scrollLeft : el.scrollTop;
  const max = x ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
  el.classList.toggle('fade-start', pos > 2);
  el.classList.toggle('fade-end', pos < max - 2);
};
document.querySelectorAll<HTMLElement>('[data-scroll-fade]').forEach((el) => {
  update(el);
  el.addEventListener('scroll', () => update(el), { passive: true });
  new ResizeObserver(() => update(el)).observe(el);
});
