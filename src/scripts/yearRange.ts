/**
 * Client-side year selection for a <Timeline> rendered in button mode (no hrefFor).
 * Click/tap = one year (click again = all), shift/ctrl/cmd-click = extend to a range.
 * Mouse: drag from one dot to another = range. Touch: swiping scrolls the year strip;
 * hold a dot for a moment, then slide = range. Dragging near an edge scrolls the strip.
 * 'undated' is single-select only.
 * The selection is kept in the URL as ?year=… or ?from=…&to=….
 */
export interface YearSel {
  from: string; // '' = all years
  to: string;
}

export function inYearRange(sel: YearSel, year: string): boolean {
  if (!sel.from) return true;
  if (sel.from === 'undated' || year === 'undated') return year === sel.from;
  const lo = Math.min(+sel.from, +sel.to);
  const hi = Math.max(+sel.from, +sel.to);
  return +year >= lo && +year <= hi;
}

export function yearSelFromUrl(params = new URLSearchParams(location.search)): YearSel {
  return {
    from: params.get('from') ?? params.get('year') ?? '',
    to: params.get('to') ?? params.get('year') ?? '',
  };
}

/** Write the selection into the URL (single year → ?year=, range → ?from=&to=). */
export function yearSelToUrl(url: URL, sel: YearSel): void {
  url.searchParams.delete('year');
  url.searchParams.delete('from');
  url.searchParams.delete('to');
  if (!sel.from) return;
  if (sel.from === sel.to) url.searchParams.set('year', sel.from);
  else {
    url.searchParams.set('from', sel.from);
    url.searchParams.set('to', sel.to);
  }
}

/**
 * Wire up the timeline. Calls onChange with every new selection; call the returned
 * `refresh(sel)` after rendering to update pressed states and the highlighted line.
 */
export function initYearTimeline(sel: YearSel, onChange: (sel: YearSel) => void) {
  const root = document.querySelector<HTMLElement>('[data-timeline]');
  const buttons = [...(root?.querySelectorAll<HTMLButtonElement>('[data-year]') ?? [])];
  const line = root?.querySelector<HTMLElement>('ol');
  let current = { ...sel };

  const select = (from: string, to = from) => {
    current = { from, to };
    onChange(current);
  };

  const paint = () => {
    if (!line) return;
    const on = buttons.filter((b) => b.dataset.year && b.getAttribute('aria-pressed') === 'true');
    if (on.length < 2) return line.style.removeProperty('--range-width');
    const base = line.getBoundingClientRect().left;
    const xs = on.map((b) => {
      const r = b.querySelector('.dot')!.getBoundingClientRect();
      return r.left + r.width / 2 - base;
    });
    line.style.setProperty('--range-from', `${Math.min(...xs)}px`);
    line.style.setProperty('--range-width', `${Math.max(...xs) - Math.min(...xs)}px`);
  };

  const refresh = (next: YearSel) => {
    current = { ...next };
    buttons.forEach((b) => {
      const y = b.dataset.year ?? '';
      b.setAttribute('aria-pressed', String(y ? !!current.from && inYearRange(current, y) : !current.from));
    });
    paint();
  };

  let dragFrom: string | undefined;
  let dragged = false;
  const track = root?.querySelector<HTMLElement>('[data-timeline-track]');
  const yearAt = (x: number, y: number) =>
    (document.elementFromPoint(x, y)?.closest('[data-timeline] [data-year]') as HTMLElement | null)?.dataset.year;

  // While selecting a range, keep the strip scrolling when the pointer is near its edge.
  let edgeTimer: number | undefined;
  let lastX = 0, lastY = 0;
  const extendTo = (x: number, y: number) => {
    lastX = x; lastY = y;
    const yr = yearAt(x, y);
    if (yr && yr !== 'undated' && dragFrom && (yr !== dragFrom || dragged)) {
      dragged = true;
      if (current.from !== dragFrom || current.to !== yr) select(dragFrom, yr);
    }
    if (!track) return;
    const r = track.getBoundingClientRect();
    const dir = x < r.left + 36 ? -1 : x > r.right - 36 ? 1 : 0;
    clearInterval(edgeTimer);
    if (dir) edgeTimer = window.setInterval(() => { track.scrollLeft += dir * 10; extendTo(lastX, lastY); }, 30);
  };
  const endDrag = () => { dragFrom = undefined; clearInterval(edgeTimer); root?.classList.remove('selecting'); };

  buttons.forEach((b) => {
    const year = b.dataset.year ?? '';
    b.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      if (!year) return select('');
      if ((e.shiftKey || e.ctrlKey || e.metaKey) && current.from && current.from !== 'undated' && year !== 'undated') {
        return select(current.from, year);
      }
      if (current.from === year && current.to === year) return select('');
      select(year);
    });
    if (!year || year === 'undated') return;
    // Mouse / pen: press on a dot and drag.
    b.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); // no text selection while dragging
      dragFrom = year;
      dragged = false;
    });
    // Touch: a normal swipe scrolls the strip; hold still ~0.35 s first to start a range.
    let hold: number | undefined;
    let startX = 0, startY = 0;
    b.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY;
      dragged = false;
      clearTimeout(hold);
      hold = window.setTimeout(() => {
        dragFrom = year;
        root?.classList.add('selecting');
        navigator.vibrate?.(12);
        select(year);
      }, 350);
    }, { passive: true });
    b.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!dragFrom) {
        if (Math.hypot(t.clientX - startX, t.clientY - startY) > 8) clearTimeout(hold); // it's a scroll
        return;
      }
      e.preventDefault(); // selecting: don't scroll the page or the strip
      extendTo(t.clientX, t.clientY);
    }, { passive: false });
    const touchEnd = () => {
      clearTimeout(hold);
      if (dragFrom) { dragged = true; endDrag(); } // the long press already selected – skip the click
    };
    b.addEventListener('touchend', touchEnd);
    b.addEventListener('touchcancel', touchEnd);
    b.addEventListener('contextmenu', (e) => e.preventDefault()); // long press must not open a menu
  });
  document.addEventListener('pointermove', (e) => {
    if (!dragFrom || e.pointerType === 'touch') return;
    extendTo(e.clientX, e.clientY);
  });
  document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') { clearInterval(edgeTimer); dragFrom = undefined; } });
  document.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') { endDrag(); dragged = false; } });
  track?.addEventListener('scroll', paint, { passive: true });
  window.addEventListener('resize', paint);

  return { refresh };
}
