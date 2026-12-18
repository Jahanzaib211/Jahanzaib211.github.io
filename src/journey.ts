interface JourneyView {
  dialog: HTMLDialogElement;
  back: HTMLButtonElement;
  steps: HTMLLIElement[];
  body: HTMLDivElement;
  title: HTMLHeadingElement;
  menu: HTMLUListElement;
  options: HTMLButtonElement[];
  detail: HTMLDivElement;
}

let journeyCount = 0;

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  content?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

export function createTour(
  labels: string[],
  urls: string[],
  allLabels: string[],
  getList: (index: number) => HTMLElement | null,
  reveal: (node: HTMLElement) => void,
): () => void {
  const uid = `journey-${++journeyCount}`;
  const text = (index: number): string => labels[index] ?? '';
  const link = (index: number): string => urls[index] ?? '';

  let view: JourneyView | null = null;
  let opener: HTMLElement | null = null;
  let origin = -1;
  let keepFocus = false;

  const close = (): void => {
    if (view?.dialog.open) view.dialog.close();
  };

  const resetScroll = (v: JourneyView): void => {
    v.body.scrollTop = 0;
    v.body.scrollLeft = 0;
    v.dialog.scrollTop = 0;
    v.dialog.scrollLeft = 0;
  };

  const setStage = (v: JourneyView, step: 1 | 2, wide: boolean): void => {
    v.steps.forEach((item, i) => {
      const position = i + 1;
      item.dataset['state'] =
        position < step ? 'done' : position === step ? 'current' : 'upcoming';
      if (position === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    v.back.hidden = step === 1;
    v.menu.hidden = step !== 1;
    v.detail.hidden = step !== 2;
    v.dialog.classList.toggle('journey-dialog--list', wide);
    resetScroll(v);
  };

  const showMenu = (v: JourneyView): void => {
    v.title.textContent = text(3);
    v.detail.replaceChildren();
    setStage(v, 1, false);
  };

  const select = (v: JourneyView, index: number): void => {
    origin = index;
    v.title.textContent = text(4 + index);
    const content: HTMLElement[] = [];

    if (index < 2) {
      const list = getList(index);
      if (list) {
        const results = make('div', 'journey-results');
        results.append(list);
        content.push(results);
      }
      const footer = make('div', 'journey-footer');
      const all = make('a', 'journey-all', allLabels[index] || text(19));
      all.href = link(index);
      footer.append(all);
      content.push(footer);
    } else {
      const explain = make('p', 'journey-explain', text(17));
      const actions = make('div', 'journey-actions');
      const cta = make('a', 'journey-cta', text(14));
      cta.href = link(2);
      cta.hreflang = 'en';
      actions.append(cta);
      content.push(explain, actions);
    }

    v.detail.replaceChildren(...content);
    setStage(v, 2, index < 2);
    reveal(v.detail);
    v.title.focus({ preventScroll: true });
  };

  const build = (): JourneyView => {
    const dialog = make('dialog', 'journey-dialog');
    dialog.setAttribute('aria-labelledby', `${uid}-title`);

    const bar = make('div', 'journey-bar');
    const back = make('button', 'journey-back', text(18));
    back.type = 'button';

    const progress = make('ol', 'journey-progress');
    const steps = [1, 2].map((n) => {
      const item = make('li', 'journey-step');
      item.append(make('span', 'journey-step-num', String(n)));
      progress.append(item);
      return item;
    });

    const closeButton = make('button', 'journey-close');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', text(7));
    const glyph = make('span', 'journey-close-glyph', '\u00D7');
    glyph.setAttribute('aria-hidden', 'true');
    closeButton.append(glyph);

    bar.append(back, progress, closeButton);

    const body = make('div', 'journey-body');
    const title = make('h2', 'journey-title');
    title.id = `${uid}-title`;
    title.tabIndex = -1;

    const menu = make('ul', 'journey-options');
    const options = [0, 1, 2].map((i) => {
      const item = make('li', 'journey-options-item');
      const button = make('button', 'journey-option');
      button.type = 'button';
      const name = make('span', 'journey-option-label', text(4 + i));
      name.id = `${uid}-option-${i}`;
      const desc = make('span', 'journey-option-desc', text(15 + i));
      desc.id = `${uid}-desc-${i}`;
      const arrow = make('span', 'journey-option-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      button.setAttribute('aria-labelledby', name.id);
      button.setAttribute('aria-describedby', desc.id);
      button.append(name, desc, arrow);
      item.append(button);
      menu.append(item);
      return button;
    });

    const detail = make('div', 'journey-detail');
    body.append(title, menu, detail);
    dialog.append(bar, body);
    document.body.append(dialog);

    const v: JourneyView = { dialog, back, steps, body, title, menu, options, detail };

    options.forEach((button, i) => {
      button.addEventListener('click', () => select(v, i));
    });

    back.addEventListener('click', () => {
      const from = origin;
      origin = -1;
      showMenu(v);
      (v.options[from] ?? v.options[0])?.focus();
    });

    closeButton.addEventListener('click', close);

    dialog.addEventListener('click', (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(anchor instanceof HTMLAnchorElement) || !dialog.contains(anchor)) return;
      if ((anchor.target !== '' && anchor.target !== '_self') || anchor.hasAttribute('download')) {
        return;
      }
      keepFocus = true;
      close();
    });

    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      const target = opener;
      const skip = keepFocus;
      opener = null;
      keepFocus = false;
      origin = -1;
      v.detail.replaceChildren();
      if (skip || !target || !target.isConnected) return;
      const active = document.activeElement;
      if (!active || active === document.body || dialog.contains(active)) target.focus();
    });

    return v;
  };

  return function open(): void {
    const v = (view ??= build());
    if (!v.dialog.isConnected) document.body.append(v.dialog);
    if (v.dialog.open) return;

    const active = document.activeElement;
    opener = active instanceof HTMLElement && active !== document.body ? active : null;
    keepFocus = false;
    origin = -1;

    showMenu(v);
    v.dialog.showModal();
    resetScroll(v);
    v.options[0]?.focus({ preventScroll: true });
  };
}
