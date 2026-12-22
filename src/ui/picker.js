/**
 * A button that opens a searchable list. Options can carry a picture, a note, and a tag.
 * The search box keeps the focus, and the arrow keys move through the options.
 *
 * groups() returns [{ title, items: [{ id, name, note, tag, art }] }], where art is a CSS background.
 * value() is the option in use, and showing() is the one that the button names, when that can differ.
 * With `sorts`, a row of buttons changes the order: { names, value(), pick(name), says(), offers(name) }.
 * offers() is optional, and it hides an order that has nothing to go by yet. The last one always shows.
 * says() names the order in the status line, so a screen reader hears each change once.
 * With `listen`, each option gets a play button: { on() returns the id that is playing, toggle(id), roaming() }.
 * While roaming() is true, the arrow keys play each option that they reach.
 */
let made = 0;
const touch = matchMedia('(pointer: coarse)');
/** When a tap outside last closed a menu, so the same tap does nothing else. */
export const closed = { at: 0 };

export function createPicker(button, {
  label, hint = '', groups, value, showing = value, sorts = null, listen = null, onPick, grid = false, pictures = false, keepOpen = false,
  within = null, width = 420, onActive = () => {}, onFilter = () => {}, onClose = () => {}, stay = () => false,
}) {
  const key = `picker-${++made}`;
  const plural = `${label.toLowerCase()}s`;
  const pop = document.createElement('div');
  pop.className = `picker${grid ? ' grid' : ''}${pictures ? ' pictures' : ''}${listen ? ' listens' : ''}`;
  pop.popover = 'manual'; // it closes itself, because a click on the wall can also be a choice
  pop.innerHTML = `<input type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${key}" autocomplete="off" spellcheck="false">
    <div id="${key}" role="listbox"></div><p></p>`;
  const [search, list, foot] = pop.children;
  search.name = key;
  search.placeholder = `Search ${plural}`;
  search.setAttribute('aria-label', `Search ${plural}`);
  list.setAttribute('aria-label', label);
  list.tabIndex = -1;
  foot.setAttribute('role', 'status');
  const order = document.createElement('div');
  if (sorts) {
    order.className = 'sorts';
    order.setAttribute('role', 'group');
    order.setAttribute('aria-label', `Sort ${plural}`);
    order.append(...sorts.names.map((name) => Object.assign(document.createElement('button'), {
      type: 'button', textContent: name,
      onclick() { sorts.pick(name); build(); filter(); if (!search.value) list.scrollTop = 0; },
    })));
    order.onkeydown = (e) => {
      const leaves = e.key === 'Tab' && !e.shiftKey && e.target === order.lastElementChild;
      if (e.key === 'Escape' || leaves) { e.preventDefault(); close(); }
    };
    search.after(order);
  }
  document.body.append(pop);
  button.type = 'button';
  button.classList.add('pick');
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');

  let rows = []; // { id, el, words }
  let active = null;
  let roam; // a short wait, so holding an arrow key does not start every option on the way
  const isOpen = () => pop.matches(':popover-open');
  const shown = () => rows.filter((r) => !r.el.hidden);
  const span = (className, text) => Object.assign(document.createElement('span'), { className, textContent: text });

  function build() {
    rows = [];
    for (const b of order.children) {
      b.setAttribute('aria-pressed', String(b.textContent === sorts.value()));
      b.hidden = !(sorts.offers?.(b.textContent) ?? true);
    }
    list.replaceChildren(...groups().filter((g) => g.items.length).map((g) => {
      const box = document.createElement('div');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', g.title);
      const head = span('title', g.title);
      head.setAttribute('aria-hidden', 'true');
      box.append(head, ...g.items.map((item) => {
        const el = document.createElement('div');
        el.id = `${key}-${rows.length}`;
        el.setAttribute('role', 'option');
        if (item.art) { const art = span('art', ''); art.style.background = item.art; el.append(art); }
        if (listen) el.append(Object.assign(span('listen', ''), { title: 'Listen' }));
        el.append(span('name', item.name));
        if (item.tag) el.append(span('tag', item.tag));
        if (item.note) el.append(span('note', item.note));
        rows.push({ id: item.id, el, words: [item.name, item.tag, item.note, g.title].join(' ').toLowerCase() });
        return el;
      }));
      return box;
    }));
    mark();
  }

  /** Show which option is in use, in the list and on the button. */
  function mark() {
    const now = value();
    const on = listen?.on();
    for (const r of rows) {
      r.el.setAttribute('aria-selected', String(r.id === now));
      r.el.classList.toggle('playing', r.id === on);
    }
    say();
  }
  function say() {
    const left = shown().length;
    const text = left ? `${left === rows.length ? left : `${left} of ${rows.length}`} ${plural}${sorts ? `, ${sorts.says()}` : ''}. ${typeof hint === 'function' ? hint() : hint}` : 'Nothing matches. Try a shorter word.';
    if (foot.textContent !== text) foot.textContent = text;
  }
  function refresh() {
    const item = groups().flatMap((g) => g.items).find((x) => x.id === showing());
    button.replaceChildren();
    if (item?.art) { const art = span('art', ''); art.style.background = item.art; button.append(art); }
    const words = span('words', '');
    words.append(span('name', item?.name ?? ''));
    if (item?.under) words.append(span('under', item.under));
    button.append(words);
    button.setAttribute('aria-label', `${label}: ${[item?.name ?? 'none', item?.under].filter(Boolean).join(', ')}`);
    if (isOpen()) mark();
  }

  function setActive(row, { scroll = true, from = 'list' } = {}) {
    active?.el.classList.remove('active');
    active = row ?? null;
    if (!active) return search.removeAttribute('aria-activedescendant');
    active.el.classList.add('active');
    search.setAttribute('aria-activedescendant', active.el.id);
    if (scroll) active.el.scrollIntoView({ block: 'nearest' });
    onActive(active.id, from);
    clearTimeout(roam);
    if (from === 'keys' && listen?.roaming()) roam = setTimeout(() => { if (active && isOpen() && listen.on() !== active.id) listen.toggle(active.id); }, 250);
  }

  function filter() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const r of rows) r.el.hidden = !words.every((w) => r.words.includes(w));
    for (const box of list.children) box.hidden = !box.querySelector('[role=option]:not([hidden])');
    const left = shown();
    say();
    onFilter(left.map((r) => r.id));
    setActive((!words.length && left.find((r) => r.id === value())) || left[0]);
  }

  /** The nearest option in the next row, by position, so it works in lists and grids. */
  function beside(up) {
    const from = active?.el.getBoundingClientRect();
    if (!from) return shown()[0];
    const away = (r) => (up ? from.top - r.top : r.top - from.top);
    const next = shown().map((row) => ({ row, r: row.el.getBoundingClientRect() })).filter(({ r }) => away(r) > 2);
    const near = Math.min(...next.map(({ r }) => away(r)));
    return next.filter(({ r }) => away(r) < near + 2).sort((a, b) => Math.abs(a.r.left - from.left) - Math.abs(b.r.left - from.left))[0]?.row;
  }

  function place() {
    const b = button.getBoundingClientRect();
    const box = within?.getBoundingClientRect();
    const w = Math.min(box ? box.width : width, innerWidth - 16);
    const top = b.bottom + 4;
    // Near the bottom of a phone, the list opens upward.
    const up = innerHeight - top < 260 && b.top > innerHeight - top;
    Object.assign(pop.style, {
      width: `${w}px`, top: up ? 'auto' : `${top}px`, bottom: up ? `${innerHeight - b.top + 4}px` : 'auto', left: `${Math.max(8, Math.min(box ? box.left : b.left, innerWidth - w - 8))}px`,
      maxHeight: up ? `${b.top - 12}px` : `${Math.max(180, (box && box.bottom - top > 200 ? box.bottom : innerHeight - 8) - top)}px`,
    });
  }

  function open() {
    if (isOpen()) return;
    search.value = '';
    build();
    pop.showPopover();
    place();
    button.setAttribute('aria-expanded', 'true');
    (touch.matches ? list : search).focus(); // a phone would open its keyboard over the list
    filter();
    addEventListener('pointerdown', outside, true);
    addEventListener('resize', place);
  }
  /** `how` is 'pick', 'cancel', or 'away', for a click somewhere else. */
  function close({ focus = true, how = 'cancel' } = {}) {
    if (!isOpen()) return;
    pop.hidePopover();
    button.setAttribute('aria-expanded', 'false');
    removeEventListener('pointerdown', outside, true);
    removeEventListener('resize', place);
    clearTimeout(roam);
    setActive(null);
    onClose(how);
    if (focus) button.focus();
  }
  const outside = (e) => { if (!pop.contains(e.target) && !button.contains(e.target) && !stay(e)) { closed.at = performance.now(); close({ focus: false, how: 'away' }); } };
  function pick(id) {
    if (!keepOpen) close({ how: 'pick' });
    onPick(id);
  }

  button.onclick = () => (isOpen() ? close({ how: 'away' }) : open());
  button.onkeydown = (e) => { if (e.key === 'ArrowDown' && !isOpen()) { e.preventDefault(); open(); } };
  search.oninput = filter;
  search.onkeydown = (e) => {
    const sideways = grid && !search.value;
    const all = shown();
    const step = (d) => all[Math.max(0, Math.min(all.length - 1, all.indexOf(active) + d))];
    const go = (row) => setActive(row, { from: 'keys' });
    const atEnd = search.selectionStart === search.value.length;
    const act = {
      ArrowDown: () => go(beside(false) ?? active), ArrowUp: () => go(beside(true) ?? active),
      ...(sideways && { ArrowRight: () => go(step(1)), ArrowLeft: () => go(step(-1)) }),
      ...(listen && atEnd && { ArrowRight: () => active && listen.toggle(active.id) }),
      Enter: () => active && pick(active.id), Escape: () => close(),
    }[e.key];
    if (act) { e.preventDefault(); act(); } else if (e.key === 'Tab' && !(sorts && !e.shiftKey)) close({ how: 'away' });
  };
  // Pressing an option must not take the focus from the search box.
  pop.onmousedown = (e) => { if (e.target !== search) e.preventDefault(); };
  const rowOf = (e) => { const el = e.target.closest('[role=option]'); return el && rows.find((r) => r.el === el); };
  list.onpointermove = (e) => { const r = rowOf(e); if (r && r !== active) setActive(r, { scroll: false }); };
  list.onclick = (e) => {
    const r = rowOf(e);
    if (r) (e.target.closest('.listen') ? listen.toggle : pick)(r.id);
  };

  return {
    refresh, open, close, pick,
    get isOpen() { return isOpen(); },
    /** Follow a pointer that is over the option somewhere else, such as on the wall. */
    point(id) { const r = rows.find((x) => x.id === id); if (r && r !== active) setActive(r, { from: 'point' }); },
  };
}

/** Built-in items sorted into named groups, with yours first. kindOf returns a title from order. */
export function groupItems(items, order, kindOf) {
  const mine = items.filter((x) => x.own);
  const rest = items.filter((x) => !x.own);
  return [{ title: 'Yours', items: mine }, ...order.map((title) => ({ title, items: rest.filter((x) => kindOf(x) === title) }))];
}
