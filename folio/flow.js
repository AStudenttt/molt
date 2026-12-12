"use strict";
var FlowLib = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // ../ref-flow/src/index.ts
  var index_exports = {};
  __export(index_exports, {
    Coverflow: () => Coverflow,
    advanceSpring: () => advanceSpring,
    coverPose: () => coverPose
  });

  // ../ref-flow/src/dom.ts
  function element(doc, tag, className, text = "") {
    const node = doc.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function imageURL(value, base) {
    if (!value) return null;
    try {
      const url = new URL(value, base);
      if (["https:", "http:", "blob:"].includes(url.protocol)) return url.href;
      if (url.protocol === "data:" && /^data:image\/(?:png|jpeg|gif|webp|avif);/i.test(value)) return value;
    } catch {
    }
    return null;
  }
  function validateItems(items) {
    const ids = /* @__PURE__ */ new Set();
    for (const item of items) {
      if (!item || typeof item.id !== "string" || !item.id.trim() || typeof item.title !== "string" || !item.title.trim()) throw new TypeError("Each cover needs a non-empty id and title.");
      if (ids.has(item.id)) throw new TypeError(`Duplicate cover ID: ${item.id}`);
      if (item.artwork !== void 0 && typeof item.artwork !== "string" || item.subtitle !== void 0 && typeof item.subtitle !== "string") throw new TypeError("Artwork URLs and subtitles must be strings.");
      ids.add(item.id);
    }
    return items.map((item) => ({ ...item }));
  }

  // ../ref-flow/src/motion.ts
  function coverPose(distance, size) {
    const absolute = Math.abs(distance), focus = Math.min(1, absolute);
    return {
      x: Math.sign(distance) * (focus * size * 0.82 + Math.max(0, absolute - 1) * size * 0.24),
      z: -focus * 180,
      rotation: -Math.max(-1, Math.min(1, distance)) * 65,
      scale: 1 - focus * 0.06,
      opacity: 1,
      brightness: 1 - focus * 0.14,
      order: 1e3 - Math.round(absolute * 100)
    };
  }
  function advanceSpring(position, velocity, target, seconds) {
    const elapsed = Math.max(0, Math.min(0.064, seconds));
    const steps = Math.max(1, Math.ceil(elapsed / (1 / 120))), dt = elapsed / steps;
    for (let i = 0; i < steps; i++) {
      velocity += ((target - position) * 150 - velocity * 30) * dt;
      position += velocity * dt;
    }
    const settled = Math.abs(target - position) < 1e-3 && Math.abs(velocity) < 5e-3;
    return { position: settled ? target : position, velocity: settled ? 0 : velocity, settled };
  }

  // ../ref-flow/src/icons.ts
  var shapes = {
    "arrow-left": [
      {
        "tag": "path",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "d": "M19 12H5m6-6-6 6 6 6"
        }
      }
    ],
    "arrow-right": [
      {
        "tag": "path",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "d": "M5 12h14m-6-6 6 6-6 6"
        }
      }
    ],
    "next": [
      {
        "tag": "path",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "d": "m7 5.5 8 6.5-8 6.5Z"
        }
      },
      {
        "tag": "line",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "x1": "18",
          "y1": "5.5",
          "x2": "18",
          "y2": "18.5"
        }
      }
    ],
    "pause": [
      {
        "tag": "rect",
        "attributes": {
          "fill": "currentColor",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "x": "6.75",
          "y": "5",
          "width": "3.5",
          "height": "14",
          "rx": "0.9"
        }
      },
      {
        "tag": "rect",
        "attributes": {
          "fill": "currentColor",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "x": "13.75",
          "y": "5",
          "width": "3.5",
          "height": "14",
          "rx": "0.9"
        }
      }
    ],
    "play": [
      {
        "tag": "path",
        "attributes": {
          "fill": "currentColor",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "d": "M8 5.5 18 12 8 18.5Z"
        }
      }
    ],
    "previous": [
      {
        "tag": "path",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "d": "m17 5.5-8 6.5 8 6.5Z"
        }
      },
      {
        "tag": "line",
        "attributes": {
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.75",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "x1": "6",
          "y1": "5.5",
          "x2": "6",
          "y2": "18.5"
        }
      }
    ]
  };
  function createIcon(doc, name) {
    const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    for (const shape of shapes[name] || shapes.play) {
      const node = doc.createElementNS("http://www.w3.org/2000/svg", shape.tag);
      for (const [key, value] of Object.entries(shape.attributes)) node.setAttribute(key, value);
      svg.append(node);
    }
    return svg;
  }

  // ../ref-flow/src/coverflow.ts
  var Coverflow = class {
    constructor(container, options) {
      this.options = options;
      if (!container || container.nodeType !== 1) throw new TypeError("A container element is required.");
      if (options.maxCardSize !== void 0 && (!Number.isFinite(options.maxCardSize) || options.maxCardSize < 80)) throw new RangeError("maxCardSize must be at least 80px.");
      this.items = validateItems(options.items);
      this.doc = container.ownerDocument;
      const win = this.doc.defaultView;
      if (!win) throw new Error("Coverflow requires a browser document.");
      this.win = win;
      this.controller = new AbortController();
      this.playback = this.validPlayback(options.playback || { id: null, isPlaying: false });
      this.element = element(this.doc, "div", "cf-root");
      this.element.setAttribute("role", "region");
      this.element.setAttribute("aria-roledescription", "carousel");
      this.element.setAttribute("aria-label", options.label || "Cover carousel");
      this.viewport = element(this.doc, "div", "cf-viewport");
      this.viewport.tabIndex = 0;
      this.viewport.setAttribute("role", "group");
      this.viewport.setAttribute("aria-label", "Use Left and Right arrows to browse, Home and End to jump, Enter to activate.");
      this.list = element(this.doc, "ul", "cf-scene");
      this.empty = element(this.doc, "div", "cf-empty", "No covers yet");
      this.empty.setAttribute("role", "status");
      this.caption = element(this.doc, "div", "cf-caption");
      this.title = element(this.doc, "div", "cf-title");
      this.subtitle = element(this.doc, "div", "cf-subtitle");
      this.caption.append(this.title, this.subtitle);
      this.live = element(this.doc, "span", "cf-sr-only");
      this.live.setAttribute("aria-live", "polite");
      this.live.setAttribute("aria-atomic", "true");
      this.viewport.append(this.list, this.empty);
      this.element.append(this.viewport, this.caption, this.live);
      container.append(this.element);
      this.preference = this.win.matchMedia?.("(prefers-reduced-motion: reduce)");
      this.preferenceChanged = () => {
        if (this.reduced) this.finishMotion();
      };
      this.preference?.addEventListener("change", this.preferenceChanged);
      this.visibilityChanged = () => {
        if (this.doc.hidden) this.stopFrame();
        else if (Math.abs(this.position - this.target) > 1e-3) this.startFrame();
      };
      this.doc.addEventListener("visibilitychange", this.visibilityChanged, { signal: this.controller.signal });
      this.resizeFallback = () => {
        this.measure();
        this.paint();
      };
      if (typeof ResizeObserver !== "undefined") {
        this.resize = new ResizeObserver(this.resizeFallback);
        this.resize.observe(this.viewport);
      } else this.win.addEventListener("resize", this.resizeFallback);
      this.measure();
      this.bindEvents();
      const initial = options.selectedId ? this.items.findIndex((item) => item.id === options.selectedId) : 0;
      this.selected = this.items.length ? Math.max(0, initial) : -1;
      this.position = this.target = Math.max(0, this.selected);
      this.paint();
      this.announce();
    }
    options;
    element;
    viewport;
    list;
    caption;
    title;
    subtitle;
    live;
    empty;
    doc;
    win;
    controller;
    resize;
    preference;
    preferenceChanged;
    visibilityChanged;
    cards = /* @__PURE__ */ new Map();
    items;
    selected = -1;
    playback;
    position = 0;
    target = 0;
    velocity = 0;
    frame = 0;
    lastFrame = 0;
    pointer = null;
    suppressClickUntil = 0;
    wheelAt = -Infinity;
    disposed = false;
    geometry = { width: 900, height: 530, size: 310, top: 60 };
    renderedFrames = 0;
    resizeFallback;
    get state() {
      return { selectedId: this.items[this.selected]?.id || null, selectedIndex: this.selected, playback: { ...this.playback }, itemCount: this.items.length, position: this.position, isAnimating: !!this.frame, renderedCards: this.cards.size };
    }
    /** Diagnostics describe this renderer only, never user listening history. */
    get diagnostics() {
      return { renderedFrames: this.renderedFrames, liveCards: this.cards.size, isAnimating: !!this.frame };
    }
    get reduced() {
      return this.options.reducedMotion ?? this.preference?.matches ?? false;
    }
    validPlayback(value) {
      if (typeof value.isPlaying !== "boolean" || value.id !== null && typeof value.id !== "string") throw new TypeError("Playback requires an id (or null) and a boolean isPlaying.");
      return { ...value };
    }
    assertAlive() {
      if (this.disposed) throw new Error("This Coverflow instance has been disposed.");
    }
    select(id, animate = true) {
      this.assertAlive();
      const index = this.items.findIndex((item) => item.id === id);
      if (index < 0) throw new RangeError(`Unknown cover ID: ${id}`);
      this.go(index, "api", animate);
    }
    next() {
      this.assertAlive();
      this.go(this.selected + 1, "api");
    }
    previous() {
      this.assertAlive();
      this.go(this.selected - 1, "api");
    }
    setPlayback(state) {
      this.assertAlive();
      this.playback = this.validPlayback(state);
      this.paintPlayback();
    }
    setReflection(enabled) {
      this.assertAlive();
      this.options.reflection = enabled;
      this.element.classList.toggle("cf-no-reflection", !enabled);
    }
    setReducedMotion(value) {
      this.assertAlive();
      this.options.reducedMotion = value;
      if (this.reduced) this.finishMotion();
    }
    setItems(items) {
      this.assertAlive();
      const next = validateItems(items), selectedId = this.items[this.selected]?.id, anchorIndex = Math.round(this.position), anchorId = this.items[anchorIndex]?.id, fraction = this.position - anchorIndex;
      const oldSelected = this.selected;
      this.stopFrame();
      this.cancelPointer();
      this.items = next;
      const retained = next.findIndex((item) => item.id === selectedId);
      this.selected = next.length ? retained >= 0 ? retained : Math.min(Math.max(0, oldSelected), next.length - 1) : -1;
      const anchor = next.findIndex((item) => item.id === anchorId);
      this.position = anchor >= 0 ? anchor + fraction : Math.max(0, this.selected);
      this.target = Math.max(0, this.selected);
      this.velocity = 0;
      this.paint();
      this.announce();
      if (selectedId !== this.items[this.selected]?.id && this.selected >= 0) this.notify(this.selected, "items");
      if (!this.reduced && Math.abs(this.position - this.target) > 1e-3) this.startFrame();
    }
    bindEvents() {
      const listen = (type, fn, passive = false) => this.viewport.addEventListener(type, fn, { passive, signal: this.controller.signal });
      listen("keydown", (event) => {
        const e = event;
        if (!this.items.length) return;
        if (e.target?.closest?.("[data-cf-action]")) return;
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "];
        if (!keys.includes(e.key)) return;
        e.preventDefault();
        if (e.key === "Enter" || e.key === " ") {
          this.activate(this.selected);
          return;
        }
        this.go(e.key === "Home" ? 0 : e.key === "End" ? this.items.length - 1 : this.selected + (e.key === "ArrowRight" ? 1 : -1), "keyboard");
      });
      listen("wheel", (event) => {
        const e = event, delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (!this.items.length || Math.abs(delta) < 3 || e.ctrlKey) return;
        e.preventDefault();
        const now = this.win.performance.now();
        if (now - this.wheelAt < 150) return;
        this.wheelAt = now;
        this.go(this.selected + Math.sign(delta), "wheel");
      });
      listen("pointerdown", (event) => {
        const e = event;
        if (e.button !== 0 || !this.items.length || e.target.closest("[data-cf-action]")) return;
        this.stopFrame();
        this.velocity = 0;
        this.viewport.focus({ preventScroll: true });
        this.pointer = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastAt: this.win.performance.now(), origin: this.position, moved: false };
      });
      listen("pointermove", (event) => {
        const e = event, pointer = this.pointer;
        if (!pointer || pointer.id !== e.pointerId) return;
        const now = this.win.performance.now(), delta = e.clientX - pointer.startX;
        if (Math.abs(delta) > 5 && !pointer.moved) {
          pointer.moved = true;
          this.viewport.setPointerCapture?.(e.pointerId);
          this.element.classList.add("cf-dragging");
        }
        if (!pointer.moved) return;
        this.position = Math.max(-0.2, Math.min(this.items.length - 0.8, pointer.origin - delta / this.geometry.size));
        this.velocity = -(e.clientX - pointer.lastX) / this.geometry.size / Math.max(8e-3, (now - pointer.lastAt) / 1e3);
        pointer.lastX = e.clientX;
        pointer.lastAt = now;
        this.paint();
      });
      const release = (event) => {
        const e = event, pointer = this.pointer;
        if (!pointer || pointer.id !== e.pointerId) return;
        if (e.type === "lostpointercapture" && e.target !== this.viewport) return;
        this.pointer = null;
        this.element.classList.remove("cf-dragging");
        if (this.viewport.hasPointerCapture?.(e.pointerId)) this.viewport.releasePointerCapture(e.pointerId);
        if (pointer.moved) {
          const fresh = e.type === "pointerup" && this.win.performance.now() - pointer.lastAt < 100 ? this.velocity : 0;
          this.go(Math.round(this.position + fresh * 0.18), "pointer");
          this.suppressClickUntil = this.win.performance.now() + 300;
        } else if (e.type === "pointerup") {
          const card = this.pick(e.clientX, e.clientY);
          if (card) {
            this.clickCard(Number(card.node.dataset.index));
            this.suppressClickUntil = this.win.performance.now() + 300;
          }
        } else this.go(Math.round(this.position), "pointer");
      };
      listen("pointerup", release);
      listen("pointercancel", release);
      listen("lostpointercapture", release);
      listen("click", (event) => {
        if (this.win.performance.now() < this.suppressClickUntil) {
          event.preventDefault();
          return;
        }
        const target = event.target, action = target.closest("[data-cf-action]"), cover = target.closest("[data-cf-id]");
        if (!cover) return;
        const index = Number(cover.dataset.index);
        if (action) this.activate(index);
        else this.clickCard(index);
      });
    }
    clickCard(index) {
      if (index === this.selected && Math.abs(this.position - index) < 0.1) this.activate(index);
      else this.go(index, "pointer");
    }
    pick(x, y) {
      return [...this.cards.values()].filter((card) => {
        const r = card.image.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      }).sort((a, b) => Math.abs(Number(a.node.dataset.index) - this.position) - Math.abs(Number(b.node.dataset.index) - this.position))[0];
    }
    cancelPointer() {
      const pointer = this.pointer;
      this.pointer = null;
      this.element.classList.remove("cf-dragging");
      if (pointer && this.viewport.hasPointerCapture?.(pointer.id)) this.viewport.releasePointerCapture(pointer.id);
    }
    activate(index) {
      const item = this.items[index];
      if (!item || !this.options.onAction) return;
      const action = this.playback.id === item.id && this.playback.isPlaying ? "pause" : "play";
      this.invoke(() => this.options.onAction(item, action));
    }
    invoke(action) {
      try {
        const result = action();
        if (result && typeof result.then === "function") void result.catch((error) => this.report(error));
      } catch (error) {
        this.report(error);
      }
    }
    report(value) {
      if (this.disposed) return;
      const error = value instanceof Error ? value : new Error(String(value));
      if (this.options.onError) {
        try {
          this.options.onError(error);
        } catch {
        }
      } else {
        const event = this.doc.createEvent("CustomEvent");
        event.initCustomEvent("coverflowerror", false, false, error);
        this.element.dispatchEvent(event);
      }
    }
    notify(index, reason) {
      const item = this.items[index];
      if (item && this.options.onSelect) this.invoke(() => this.options.onSelect(item, index, reason));
    }
    go(index, reason, animate = true) {
      if (this.disposed || !this.items.length) return;
      const target = Math.max(0, Math.min(this.items.length - 1, Math.round(index))), changed = this.selected !== target;
      this.selected = target;
      this.target = target;
      if (this.reduced || !animate || Math.abs(this.position - target) > 15) this.finishMotion();
      else {
        this.paint();
        this.startFrame();
      }
      if (changed) {
        this.announce();
        this.notify(target, reason);
      }
    }
    announce() {
      const item = this.items[this.selected];
      this.caption.hidden = !item;
      this.title.textContent = item?.title || "";
      this.subtitle.textContent = item?.subtitle || "";
      this.live.textContent = item ? `${item.title}, ${this.selected + 1} of ${this.items.length}` : "No covers";
    }
    startFrame() {
      if (this.frame || this.disposed || this.doc.hidden) return;
      this.lastFrame = this.win.performance.now();
      this.frame = this.win.requestAnimationFrame(this.tick);
    }
    stopFrame() {
      if (this.frame) this.win.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    finishMotion() {
      this.stopFrame();
      this.position = this.target;
      this.velocity = 0;
      this.paint();
    }
    tick = (now) => {
      this.frame = 0;
      if (this.disposed || this.doc.hidden) return;
      const spring = advanceSpring(this.position, this.velocity, this.target, (now - this.lastFrame) / 1e3);
      this.lastFrame = now;
      this.position = spring.position;
      this.velocity = spring.velocity;
      this.paint();
      this.renderedFrames++;
      if (!spring.settled) this.frame = this.win.requestAnimationFrame(this.tick);
    };
    measure() {
      const width = this.viewport.clientWidth || this.element.clientWidth || 900, height = this.viewport.clientHeight || 530;
      const size = Math.max(80, Math.min(width * (width < 600 ? 0.62 : 0.32), height * 0.57, this.options.maxCardSize || 390));
      this.geometry = { width, height, size, top: Math.max(20, (height - size) / 2 - size * 0.16) };
      this.element.style.setProperty("--cf-card-size", `${size}px`);
    }
    createCard(item) {
      const node = element(this.doc, "li", "cf-card cf-missing");
      node.dataset.cfId = item.id;
      const select = element(this.doc, "button", "cf-cover");
      select.type = "button";
      select.tabIndex = -1;
      const image = element(this.doc, "img", "cf-image");
      image.draggable = false;
      image.alt = item.title;
      image.decoding = "async";
      image.referrerPolicy = "no-referrer";
      const placeholder = element(this.doc, "span", "cf-placeholder");
      placeholder.setAttribute("aria-hidden", "true");
      const reflectionBox = element(this.doc, "div", "cf-reflection");
      reflectionBox.setAttribute("aria-hidden", "true");
      const reflection = element(this.doc, "img", "cf-reflection-image");
      reflection.alt = "";
      reflection.draggable = false;
      reflection.decoding = "async";
      reflection.referrerPolicy = "no-referrer";
      reflectionBox.append(reflection);
      const action = element(this.doc, "button", "cf-action");
      action.type = "button";
      action.dataset.cfAction = "true";
      action.append(createIcon(this.doc, "play"));
      node.append(select, reflectionBox, action);
      select.append(placeholder, image);
      const failed = () => {
        if (!this.disposed) node.classList.add("cf-missing");
      };
      const loaded = () => {
        if (!this.disposed) node.classList.remove("cf-missing");
      };
      image.addEventListener("error", failed);
      image.addEventListener("load", loaded);
      const cleanup = () => {
        image.removeEventListener("error", failed);
        image.removeEventListener("load", loaded);
        image.removeAttribute("src");
        reflection.removeAttribute("src");
      };
      return { node, select, image, reflection, action, url: null, cleanup };
    }
    paint() {
      if (this.disposed) return;
      this.element.classList.toggle("cf-no-reflection", this.options.reflection === false);
      this.element.classList.toggle("cf-reduced", this.reduced);
      this.empty.hidden = !!this.items.length;
      this.viewport.setAttribute("aria-disabled", String(!this.items.length));
      const center = Math.max(0, Math.min(this.items.length - 1, Math.round(this.position))), start = Math.max(0, center - 7), end = Math.min(this.items.length - 1, center + 7), keep = /* @__PURE__ */ new Set();
      for (let index = start; index <= end; index++) {
        const item = this.items[index];
        keep.add(item.id);
        let card = this.cards.get(item.id);
        if (!card) {
          card = this.createCard(item);
          this.cards.set(item.id, card);
          this.list.append(card.node);
        }
        const node = card.node, pose = coverPose(index - this.position, this.geometry.size), selected = index === this.selected;
        if (node.dataset.index !== String(index)) node.dataset.index = String(index);
        node.classList.toggle("cf-selected", selected);
        node.style.top = `${this.geometry.top}px`;
        node.style.transform = `translateX(-50%) translate3d(${pose.x}px,0,${pose.z}px) rotateY(${pose.rotation}deg) scale(${pose.scale})`;
        node.style.opacity = String(pose.opacity);
        node.style.zIndex = String(pose.order);
        card.select.style.filter = `brightness(${pose.brightness})`;
        card.select.setAttribute("aria-label", `${this.options.onAction ? "Select or activate" : "Select"} ${item.title}`);
        card.select.setAttribute("aria-pressed", String(selected));
        if (card.image.alt !== item.title) card.image.alt = item.title;
        if (item.accent && /^#[a-f\d]{3,8}$/i.test(item.accent)) node.style.setProperty("--cf-item-accent", item.accent);
        else node.style.removeProperty("--cf-item-accent");
        const url = imageURL(item.artwork, this.doc.baseURI);
        if (url !== card.url) {
          card.url = url;
          if (url) {
            card.image.src = url;
            card.reflection.src = url;
          } else {
            card.image.removeAttribute("src");
            card.reflection.removeAttribute("src");
          }
          node.classList.toggle("cf-missing", !url);
        }
      }
      for (const [id, card] of this.cards) if (!keep.has(id)) {
        card.cleanup();
        card.node.remove();
        this.cards.delete(id);
      }
      this.paintPlayback();
    }
    paintPlayback() {
      for (const [id, card] of this.cards) {
        const playing = id === this.playback.id && this.playback.isPlaying, selected = id === this.items[this.selected]?.id;
        card.node.classList.toggle("cf-playing", playing);
        card.action.hidden = !this.options.onAction || !selected;
        card.action.tabIndex = selected && this.options.onAction ? 0 : -1;
        const label = `${playing ? "Pause" : "Play"} ${this.items[Number(card.node.dataset.index)]?.title || ""}`;
        if (card.action.getAttribute("aria-label") !== label) card.action.setAttribute("aria-label", label);
        const mode = playing ? "pause" : "play";
        if (card.action.dataset.mode !== mode) {
          card.action.dataset.mode = mode;
          card.action.replaceChildren(createIcon(this.doc, mode));
        }
      }
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.stopFrame();
      this.cancelPointer();
      this.controller.abort();
      this.resize?.disconnect();
      this.preference?.removeEventListener("change", this.preferenceChanged);
      this.win.removeEventListener("resize", this.resizeFallback);
      for (const card of this.cards.values()) card.cleanup();
      this.cards.clear();
      this.element.remove();
    }
  };
  return __toCommonJS(index_exports);
})();
