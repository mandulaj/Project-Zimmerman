/**
 * Client-side year selection for a <Timeline> rendered in button mode (no hrefFor).
 * Click = one year (click again = all), shift/ctrl/cmd-click = extend to a range,
 * drag from one dot to another = range (mouse and touch). 'undated' is single-select only.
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
  const yearAt = (x: number, y: number) =>
    (document.elementFromPoint(x, y)?.closest('[data-timeline] [data-year]') as HTMLElement | null)?.dataset.year;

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
    b.style.touchAction = 'none'; // a drag on a dot selects a range instead of scrolling the timeline
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey) return;
      dragFrom = year;
      dragged = false;
    });
  });
  document.addEventListener('pointermove', (e) => {
    if (!dragFrom) return;
    const y = yearAt(e.clientX, e.clientY);
    if (!y || y === 'undated' || (y === dragFrom && !dragged)) return;
    dragged = true;
    select(dragFrom, y);
  });
  document.addEventListener('pointerup', () => { dragFrom = undefined; });
  document.addEventListener('pointercancel', () => { dragFrom = undefined; dragged = false; });
  window.addEventListener('resize', paint);

  return { refresh };
}
