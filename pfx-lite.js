/* pixelfx (https://github.com/patch-gg/pixelfx) — MIT License. Minimal offline fallback for 灵墟-剑狱. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  function noop() {}
  function createFrame(w, h, ox, oy) {
    w = Math.max(0, w | 0); h = Math.max(0, h | 0);
    return { w: w, h: h, ox: ox | 0, oy: oy | 0, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(fr) {
    if (fr && fr.color && fr.color.fill) fr.color.fill(0);
    if (fr && fr.light && fr.light.fill) fr.light.fill(0);
  }
  function painterFor() {
    return { place: noop, rect: noop, pixel: noop, circle: noop, line: noop, noise: noop, gradient: noop };
  }
  function makeFx(mod, o) {
    var opts = o || {};
    var meta = (mod && mod.meta) || {};
    var t = 0;
    return {
      meta: meta,
      options: opts,
      get t() { return t; },
      fade: 1,
      update: function (dt) { t += dt || 0; },
      draw: noop,
      stop: noop,
      done: function () { return true; }
    };
  }
  window.PFX = {
    core: { createFrame: createFrame, clearFrame: clearFrame, painterFor: painterFor },
    fx: {},
    make: makeFx
  };
})();
