import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function mount({ enabled = true, mobile = false } = {}) {
  const frames = new Map(), listeners = new Map(), values = new Map();
  let effect, cleanup, next = 0, time = 100;
  const window = { scrollY: 0, addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener: key => listeners.delete(key) };
  const stage = { clientHeight: 800 };
  const hero = {
    firstElementChild: stage, clientHeight: mobile ? 800 : 1600,
    dataset: {},
    style: { setProperty: (k, v) => values.set(k, v), removeProperty: k => values.delete(k) },
    getBoundingClientRect: () => ({ top: 96 - window.scrollY }),
  };
  const document = { hidden: false, querySelector: () => ({ offsetHeight: 96 }), addEventListener: window.addEventListener, removeEventListener: window.removeEventListener };
  const exports = {};
  const source = readFileSync(new URL('../components/home/HeroSection.tsx', import.meta.url), 'utf8');
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, {
    exports, window, document, matchMedia: () => ({ matches: mobile }),
    requestAnimationFrame(fn) { frames.set(++next, fn); return next; }, cancelAnimationFrame(id) { frames.delete(id); },
    IntersectionObserver: class { constructor(fn) { this.fn = fn; } observe(target) { this.fn([{ target, isIntersecting: true }]); } disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    require(name) {
      if (name === 'react') return { useRef: () => ({ current: hero }), useEffect: fn => { effect = fn; } };
      if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
      if (name.includes('useMotion')) return { useMotion: () => ({ enabled }) };
      if (name.endsWith('ContentProvider')) return { useItems: (_collection, defaults) => defaults, usePage: () => ({}) };
      if (name.endsWith('heroImages')) return { HERO_IMAGES: [] };
      if (name.endsWith('HeroTitle')) return { HeroTitle: () => null };
      if (name.endsWith('.css')) return { default: {} };
      if (name.startsWith('next/')) return { default: () => null };
      throw Error(name);
    },
  });
  const tree = exports.HeroSection(); cleanup = effect();
  return {
    values, listeners, frames, document, hero, tree,
    tick() {
      time += 16;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(fn => fn(time));
    },
    settle() { for (let i = 0; i < 70 && frames.size; i++) this.tick(); },
    scrollTarget(y) { window.scrollY = y; listeners.get('scroll')?.(); },
    scroll(y) { this.scrollTarget(y); this.settle(); },
    dispose() { cleanup?.(); },
  };
}

test('scroll reveals the outer rails and reversing restores the initial layout', () => {
  const app = mount();
  function assertReveal(expected) {
    assert.equal(Number(app.values.get('--reveal')), expected);
  }
  app.settle();
  assertReveal(0);
  app.scroll(200);
  assertReveal(0.15625);
  app.scroll(800);
  assertReveal(1);
  app.scroll(0);
  assertReveal(0);
  assert.equal(app.hero.dataset.running, 'true');
  app.dispose();
  assert.equal(app.values.size, 0);
  assert.equal(app.frames.size, 0);
  assert.equal(app.listeners.size, 0);
});

test('a scroll jump eases over multiple frames and reverses without overshoot', () => {
  const app = mount();
  const reveal = () => Number(app.values.get('--reveal'));
  app.settle();
  app.scrollTarget(800);
  app.tick();
  const first = reveal();
  assert.ok(first > 0 && first < 1);
  app.tick();
  const second = reveal();
  assert.ok(second > first && second < 1);
  app.scrollTarget(0);
  app.tick();
  assert.ok(reveal() > 0 && reveal() < second);
  app.settle();
  assert.equal(reveal(), 0);
  assert.equal(app.frames.size, 0);
  app.dispose();
});

test('mobile exits and re-enters without a pinned reveal or pause button', () => {
  const app = mount({ mobile: true });
  app.scroll(270);
  assert.equal(app.hero.dataset.exited, undefined);
  app.scroll(290);
  assert.equal(app.hero.dataset.exited, 'true');
  assert.equal(app.values.has('--reveal'), false);
  app.scroll(-100);
  assert.equal(app.hero.dataset.exited, undefined);
  assert.equal(app.values.has('--reveal'), false);
  const nodes = [];
  const visit = node => { if (!node || typeof node !== 'object') return; nodes.push(node.type); const children = node.props?.children; (Array.isArray(children) ? children : [children]).forEach(visit); };
  visit(app.tree); assert.equal(nodes.includes('button'), false);
  app.dispose();
});

test('reduced motion installs no scroll animation work', () => {
  const app = mount({ enabled: false });
  assert.equal(app.listeners.size, 0); assert.equal(app.frames.size, 0);
});
