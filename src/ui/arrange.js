/**
 * Direct manipulation of the wall. Drag a panel to move it, drag its edge to
 * resize it, or drag the preview onto the wall to add it. Neighbors make room
 * while you drag, and the gaps fill when you let go. While the wall is a gallery,
 * a click chooses a panel instead.
 */
const EDGE = 10;
const SLOP = 5;
const HOLD = 300; // a finger rests this long before it moves a panel, so a swipe does not

export function createArranger({ canvas, handle, wall, onOpen, onPlace, onBrowse, onStep, canAdd = () => true }) {
  let drag = null;
  let dragged = false;
  let chosenAt = 0; // so the second click of a double-click does not land on the wall underneath
  let controls = null; // the panel whose own controls are under the pointer
  // The click that ends a drag is not a click on the panel.
  const skipClick = () => { dragged = true; setTimeout(() => { dragged = false; }); };
  const leave = (next, e) => {
    if (controls && controls !== next) wall.touch(controls, e.clientX, e.clientY, 'leave');
    controls = next;
  };

  const edges = (p, x, y) => {
    const r = wall.rect(p);
    return { l: x - r.x < EDGE, r: r.x + r.w - x < EDGE, t: y - r.y < EDGE, b: r.y + r.h - y < EDGE };
  };
  const cursor = (z) => {
    if ((z.l && z.t) || (z.r && z.b)) return 'nwse-resize';
    if ((z.r && z.t) || (z.l && z.b)) return 'nesw-resize';
    if (z.l || z.r) return 'ew-resize';
    if (z.t || z.b) return 'ns-resize';
    return 'grab';
  };

  // A panel's own controls win, except along its edge, which always resizes.
  const onControl = (p, e) => (wall.focused || !Object.values(edges(p, e.clientX, e.clientY)).some(Boolean)) &&
    wall.touch(p, e.clientX, e.clientY, 'hover');

  const target = (x, y) => {
    const { p, zone, start, offset } = drag;
    const g = wall.grid();
    const [cx, cy] = wall.cell(x, y);
    const snap = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
    if (zone && (zone.l || zone.r || zone.t || zone.b)) {
      let { x: x0, y: y0 } = start;
      let [x1, y1] = [x0 + start.w, y0 + start.h];
      if (zone.l) x0 = snap(cx, g.x0, x1 - 1);
      else if (zone.r) x1 = snap(cx, x0 + 1, g.x1);
      if (zone.t) y0 = snap(cy, g.y0, y1 - 1);
      else if (zone.b) y1 = snap(cy, y0 + 1, g.y1);
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    const [w, h] = [Math.min(p.w, g.x1 - g.x0), Math.min(p.h, g.y1 - g.y0)];
    return { x: snap(cx - offset.x, g.x0, g.x1 - w), y: snap(cy - offset.y, g.y0, g.y1 - h), w, h };
  };
  const overWall = (x, y) => {
    const g = wall.grid();
    const [cx, cy] = wall.cell(x, y);
    return cx >= g.x0 && cx < g.x1 && cy >= g.y0 && cy < g.y1;
  };

  const move = (e) => {
    if (!drag) return;
    if (drag.swipe) {
      wall.slide = wall.calm ? 0 : e.clientX - drag.x;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > SLOP * 2) drag.moved = true;
      return;
    }
    if (drag.control) return void wall.touch(drag.p, e.clientX, e.clientY, 'move');
    if (!drag.started) {
      const finger = e.pointerType === 'touch' && !drag.adding;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (finger ? SLOP * 2 : SLOP)) return;
      if (finger && performance.now() - drag.at < HOLD) { drag = null; return skipClick(); }
      drag.started = true;
      if (drag.adding) {
        drag.p = wall.takePreview();
        drag.offset = { x: drag.p.w / 2, y: drag.p.h / 2 };
      }
      wall.beginEdit(drag.p, drag.adding);
      document.body.classList.add('dragging');
    }
    if (!wall.edit) return finish(false);
    wall.applyEdit(!drag.adding || overWall(e.clientX, e.clientY) ? target(e.clientX, e.clientY) : null);
  };
  const finish = (commit, e) => {
    if (!drag) return;
    const { started, p, control } = drag;
    if (drag.swipe) {
      const { x, y, moved } = drag;
      drag = null;
      wall.swiping = false;
      if (moved) skipClick();
      const far = (e?.clientX ?? x) - x;
      if (commit && Math.abs(far) > 40 && Math.abs(far) > Math.abs(e.clientY - y)) onStep(far < 0 ? 1 : -1);
      return;
    }
    drag = null;
    if (control) {
      wall.touch(p, e?.clientX ?? 0, e?.clientY ?? 0, 'up');
      return skipClick();
    }
    document.body.classList.remove('dragging');
    if (!started) return;
    skipClick();
    if (wall.endEdit(commit)) onPlace(p);
  };

  canvas.addEventListener('mousedown', (e) => { if (wall.gallery) e.preventDefault(); }); // keep the focus in the search box
  // The gallery scrolls like a page: with a wheel, a trackpad, a finger, or the scrollbar.
  let scrolling = null; // { y, scroll, ratio, moved } while a finger or the scrollbar moves it
  let pointer = null; // where the pointer rests over the gallery
  let scrolledTo = 0;
  canvas.addEventListener('wheel', (e) => {
    if (!wall.gallery || e.ctrlKey) return;
    e.preventDefault();
    const unit = [1, 32, wall.gallery.view?.h ?? 600][e.deltaMode];
    // A wheel that clicks moves in steps, so it glides. A trackpad already moves smoothly.
    const steps = e.deltaMode !== 0 || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && Math.abs(e.deltaY) >= 40);
    wall.scrollBy(e.deltaY * unit, steps);
  }, { passive: false });
  /** After a scroll, a different panel can be under a pointer that did not move. */
  const follow = () => {
    if (!wall.gallery) { pointer = null; return; }
    if (wall.gallery.scroll === scrolledTo) return;
    scrolledTo = wall.gallery.scroll;
    const p = pointer && !scrolling && wall.at(pointer.x, pointer.y);
    if (p) onBrowse.point(p.id);
  };
  const startScroll = (e) => {
    const thumb = wall.galleryThumb();
    const { view, end, scroll } = wall.gallery;
    if (!thumb) return;
    const bar = e.clientX >= view.x + view.w - 12;
    if (!bar && e.pointerType !== 'touch') return;
    canvas.setPointerCapture(e.pointerId);
    if (bar && (e.clientY < thumb.y || e.clientY > thumb.y + thumb.h)) wall.scrollBy(((e.clientY - view.y - thumb.h / 2) / (view.h - thumb.h)) * end - scroll);
    scrolling = { y: e.clientY, scroll: wall.gallery.scroll, ratio: bar ? end / Math.max(1, view.h - 6 - thumb.h) : -1, moved: bar };
  };
  const moveScroll = (e) => {
    const far = e.clientY - scrolling.y;
    if (Math.abs(far) > 6) scrolling.moved = true;
    if (scrolling.moved) wall.scrollBy(scrolling.scroll + far * scrolling.ratio - wall.gallery.target);
  };
  const endScroll = () => {
    if (scrolling?.moved) skipClick();
    scrolling = null;
  };
  canvas.addEventListener('pointerup', endScroll);
  canvas.addEventListener('pointercancel', endScroll);
  canvas.addEventListener('pointerdown', (e) => {
    if (wall.gallery) return startScroll(e);
    const p = wall.at(e.clientX, e.clientY);
    if (!p || e.button !== 0) return;
    if (onControl(p, e) && wall.touch(p, e.clientX, e.clientY, 'down')) {
      canvas.setPointerCapture(e.pointerId);
      drag = { p, control: true };
      return;
    }
    if (wall.solo) {
      canvas.setPointerCapture(e.pointerId);
      wall.swiping = true;
      drag = { swipe: true, x: e.clientX, y: e.clientY };
      return;
    }
    if (wall.focused) return;
    const [cx, cy] = wall.cell(e.clientX, e.clientY);
    canvas.setPointerCapture(e.pointerId);
    drag = {
      p, at: performance.now(), zone: edges(p, e.clientX, e.clientY), start: { x: p.x, y: p.y, w: p.w, h: p.h }, x: e.clientX, y: e.clientY,
      offset: { x: cx - p.x, y: cy - p.y },
    };
  });
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || wall.focused || !wall.preview || !canAdd()) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    drag = { adding: true, x: e.clientX, y: e.clientY };
  });
  for (const el of [canvas, handle]) {
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', (e) => finish(true, e));
    el.addEventListener('pointercancel', (e) => finish(false, e));
  }

  canvas.addEventListener('pointermove', (e) => {
    if (drag) return;
    if (wall.gallery) {
      if (scrolling) return moveScroll(e);
      pointer = { x: e.clientX, y: e.clientY };
      const p = wall.at(e.clientX, e.clientY);
      canvas.style.cursor = p ? 'pointer' : '';
      if (p) onBrowse.point(p.id);
      return;
    }
    wall.hover = wall.at(e.clientX, e.clientY);
    const control = Boolean(wall.hover) && onControl(wall.hover, e);
    leave(control ? wall.hover : null, e);
    canvas.style.cursor = !wall.hover ? '' : control ? 'pointer' : wall.focused ? 'zoom-out' : cursor(edges(wall.hover, e.clientX, e.clientY));
  });
  canvas.addEventListener('pointerleave', (e) => { pointer = null; if (!drag) { wall.hover = null; leave(null, e); } });
  canvas.addEventListener('click', (e) => {
    const p = wall.at(e.clientX, e.clientY);
    if (wall.gallery) {
      if (dragged) return;
      chosenAt = performance.now();
      if (p) onBrowse.pick(p.id);
      return;
    }
    if (p && !dragged && e.detail < 2) onOpen(p.id);
  });
  canvas.addEventListener('dblclick', (e) => {
    const p = wall.at(e.clientX, e.clientY);
    if (p && !wall.solo && !wall.gallery && performance.now() - chosenAt > 600 && !onControl(p, e)) wall.focused = wall.focused ? null : p;
  });

  return { follow, cancel: () => finish(false), get active() { return Boolean(drag?.started); } };
}
