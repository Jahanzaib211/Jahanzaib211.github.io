let uid = 0;
type Item = { name: string; task: string; icon: string; story: string; demo: string };
type Labels = { prev: string; next: string; demo: string; story: string; products: string };

export function productRail(items: Item[], labels: Labels, onSelect: (index: number) => void): HTMLElement {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
    const e = document.createElement(tag);
    e.className = `rail-${cls}`;
    if (text != null) e.textContent = text;
    return e;
  };
  const id = `rail-${++uid}`, n = items.length;
  const root = el('section', 'root');
  root.setAttribute('aria-label', labels.products);
  const track = el('div', 'track');
  track.id = `${id}-track`;
  track.setAttribute('aria-live', 'off');
  const slides = items.map((it, i) => {
    const s = el('div', 'slide'), icon = el('img', 'icon'), name = el('p', 'name', it.name);
    s.setAttribute('role', 'group');
    s.setAttribute('aria-labelledby', (name.id = `${id}-n${i}`));
    icon.src = it.icon; icon.alt = ''; name.dir = 'ltr';
    const links = el('div', 'links');
    ([[it.demo, labels.demo, 'demo'], [it.story, labels.story, 'story']] as const).forEach(([href, text, cls]) => {
      const a = el('a', cls, text);
      a.href = href;
      a.setAttribute('aria-describedby', name.id);
      links.append(a);
    });
    s.append(icon, name, el('p', 'task', it.task), links);
    return s;
  });
  track.append(...slides);
  const nav = el('div', 'nav'), status = el('p', 'progress');
  status.setAttribute('role', 'status');
  const btn = (text: string, cls: string, d: number) => {
    const b = el('button', cls, d < 0 ? '←' : '→');
    b.setAttribute('aria-label', text);
    b.type = 'button';
    b.setAttribute('aria-controls', track.id);
    b.addEventListener('click', () => go(cur + d));
    return b;
  };
  const prev = btn(labels.prev, 'prev', -1), next = btn(labels.next, 'next', 1);
  nav.append(prev, status, next);
  root.append(track, nav);
  let cur = -1;
  const rtl = () => getComputedStyle(root).direction === 'rtl';
  const go = (i: number, manual = true) => {
    i = (i + n) % n;
    if (i === cur || !n) return;
    const active = document.activeElement;
    const focus = active instanceof HTMLAnchorElement && track.contains(active) ? active.className : '';
    cur = i;
    slides.forEach((s, j) => (s.hidden = j !== i));
    if (focus) slides[i].querySelector<HTMLAnchorElement>('.' + focus)?.focus({ preventScroll: true });
    status.textContent = String(i + 1).padStart(2, '0') + ' — ' + n;
    status.append(el('span', 'announcement', ' ' + items[i].name));
    if (manual) onSelect(i);
  };
  root.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const k = e.key, f = rtl() ? -1 : 1;
    const d = k === 'ArrowRight' ? f : k === 'ArrowLeft' ? -f : 0;
    if (d) go(cur + d);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(n - 1);
    else return;
    e.preventDefault();
  });
  let sx = 0, sy = 0;
  track.addEventListener('touchstart', e => ({ clientX: sx, clientY: sy } = e.touches[0]), { passive: true });
  track.addEventListener('touchend', e => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + ((dx < 0) !== rtl() ? 1 : -1));
  }, { passive: true });
  go(0, false);
  return root;
}
