import gsap from "gsap";
import Matter from "matter-js";
import { prefersReducedMotion } from "./motion";

const { Bodies, Body, Composite, Engine } = Matter;

/** Keep in step with .door in fridge.css. */
const HEIGHT = 560;
/** Below this door width the magnets use the three-column arrangement. */
const WIDE = 700;
/** Air friction with the magnetism on and off. */
const STUCK = 0.11;
const LOOSE = 0.01;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type Spot = [x: number, y: number, degrees: number];
type Arrangement = { photos: Spot[]; letters: number[]; lettersY: number; upload: [number, number] };

/** Starting places, as fractions of the door. */
const WIDE_SPOTS: Arrangement = {
  photos: [[0.2, 0.24, -6], [0.42, 0.23, 4], [0.64, 0.25, -3], [0.86, 0.24, 6], [0.28, 0.78, 5], [0.54, 0.79, -5], [0.79, 0.76, 3]],
  letters: [0.36, 0.44, 0.5, 0.6, 0.68],
  lettersY: 0.51,
  upload: [0.41, 0.75],
};
const NARROW_SPOTS: Arrangement = {
  photos: [[0.25, 0.14, -5], [0.55, 0.13, 4], [0.84, 0.15, -3], [0.25, 0.34, 4], [0.55, 0.35, -4], [0.84, 0.33, 5], [0.32, 0.74, -4]],
  letters: [0.22, 0.38, 0.5, 0.68, 0.85],
  lettersY: 0.54,
  upload: [0.72, 0.75],
};
const LETTER_TILT = [-8, 5, -4, 7, -6];

type Magnet = {
  el: HTMLElement;
  kind: string;
  index: number;
  body: Matter.Body;
  x: number;
  y: number;
  angle: number;
  w: number;
  h: number;
  /** Where the pointer wants the magnet, and how far from its centre it was grabbed. */
  held: { x: number; y: number; dx: number; dy: number } | null;
  flying: boolean;
  listeners: AbortController;
};

/** Physics for the fridge door. React draws the .mg elements; this class moves them. */
export class FridgeWorld {
  private engine = Engine.create({ gravity: { x: 0, y: 0 } });
  private magnets = new Map<HTMLElement, Magnet>();
  private walls: Matter.Body[] = [];
  private width = 0;
  private loose = false;
  private visible = false;
  private welcomed = false;
  private top = 1;
  private frame = 0;
  private lastTick = 0;
  private resize: ResizeObserver;
  private onScreen: IntersectionObserver;

  constructor(private door: HTMLElement) {
    this.sync();
    this.layout();
    this.resize = new ResizeObserver(() => this.layout());
    this.resize.observe(door);
    this.onScreen = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        if (this.visible) this.welcome();
      },
      { threshold: 0.15 },
    );
    this.onScreen.observe(door);
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.onScreen.disconnect();
    this.magnets.forEach((m) => {
      m.listeners.abort();
      gsap.killTweensOf([m, m.el.firstElementChild]);
    });
    this.magnets.clear();
    Engine.clear(this.engine);
  }

  /** Picks up magnets React has added since the last call. */
  sync() {
    this.door.querySelectorAll<HTMLElement>(".mg").forEach((el) => {
      if (this.magnets.has(el)) return;
      const magnet: Magnet = {
        el,
        kind: el.dataset.kind ?? "photo",
        index: Number(el.dataset.index),
        body: Bodies.rectangle(0, 0, 1, 1),
        x: 0,
        y: 0,
        angle: 0,
        w: 0,
        h: 0,
        held: null,
        flying: false,
        listeners: new AbortController(),
      };
      this.magnets.set(el, magnet);
      this.listen(magnet);
      if (!this.width) return; // first call: layout() places everything
      this.measure(magnet);
      this.goHome(magnet);
      el.style.zIndex = String(++this.top);
      this.land(magnet, 0);
    });
  }

  /** Magnetism off: everything falls. */
  drop() {
    this.setLoose(true);
    this.magnets.forEach((m) => Body.setAngularVelocity(m.body, (Math.random() - 0.5) * 0.08));
  }

  /** Magnetism on: everything returns to its place. */
  tidy() {
    this.setLoose(false);
    let order = 0;
    this.magnets.forEach((m) => {
      if (prefersReducedMotion()) return this.goHome(m);
      const [x, y, degrees] = this.home(m);
      m.flying = true;
      m.angle = Math.atan2(Math.sin(m.angle), Math.cos(m.angle));
      gsap.to(m, {
        x,
        y,
        angle: (degrees * Math.PI) / 180,
        duration: 0.6,
        delay: order++ * 0.03,
        ease: "back.out(1.5)",
        overwrite: true,
        onUpdate: () => this.paint(m),
        onComplete: () => {
          m.flying = false;
          this.goHome(m);
        },
      });
    });
  }

  private setLoose(loose: boolean) {
    this.loose = loose;
    this.engine.gravity.y = loose ? 1 : 0;
    this.magnets.forEach((m) => {
      m.body.frictionAir = loose ? LOOSE : STUCK;
    });
  }

  private home({ kind, index }: Magnet): Spot {
    const spots = this.width >= WIDE ? WIDE_SPOTS : NARROW_SPOTS;
    if (kind === "letter") return [spots.letters[index] * this.width, spots.lettersY * HEIGHT, LETTER_TILT[index]];
    if (kind === "upload") {
      const [x, y] = spots.upload;
      return [x * this.width + index * 14, y * HEIGHT + index * 8, index % 2 ? 6 : -6];
    }
    const [x, y, degrees] = spots.photos[index];
    return [x * this.width, y * HEIGHT, degrees];
  }

  private layout() {
    const width = this.door.clientWidth;
    if (!width || width === this.width) return;
    this.width = width;
    const fixed = { isStatic: true };
    Composite.remove(this.engine.world, this.walls);
    this.walls = [
      Bodies.rectangle(width / 2, -100, width + 400, 200, fixed),
      Bodies.rectangle(width / 2, HEIGHT + 100, width + 400, 200, fixed),
      Bodies.rectangle(-100, HEIGHT / 2, 200, HEIGHT + 400, fixed),
      Bodies.rectangle(width + 100, HEIGHT / 2, 200, HEIGHT + 400, fixed),
    ];
    Composite.add(this.engine.world, this.walls);
    this.magnets.forEach((m) => {
      this.measure(m);
      this.goHome(m);
    });
  }

  private measure(m: Magnet) {
    const photo = gsap.utils.clamp(88, 150, this.width * 0.15);
    [m.w, m.h] = m.kind === "letter" ? [this.width >= WIDE ? 62 : 48, 66] : [photo, photo];
    m.el.style.width = `${m.w}px`;
    m.el.style.height = `${m.h}px`;
    Composite.remove(this.engine.world, m.body);
    m.body = Bodies.rectangle(0, 0, m.w, m.h, {
      restitution: 0.35,
      friction: 0.3,
      frictionAir: this.loose ? LOOSE : STUCK,
      density: 0.002,
      chamfer: { radius: 8 },
    });
    Composite.add(this.engine.world, m.body);
  }

  private goHome(m: Magnet) {
    const [x, y, degrees] = this.home(m);
    m.x = x;
    m.y = y;
    m.angle = (degrees * Math.PI) / 180;
    Body.setPosition(m.body, { x, y });
    Body.setAngle(m.body, m.angle);
    Body.setVelocity(m.body, { x: 0, y: 0 });
    Body.setAngularVelocity(m.body, 0);
    this.paint(m);
    m.el.dataset.placed = "";
  }

  private paint(m: Magnet) {
    m.el.style.transform = `translate(${m.x - m.w / 2}px,${m.y - m.h / 2}px) rotate(${m.angle}rad)`;
  }

  private listen(m: Magnet) {
    const options = { signal: m.listeners.signal };
    const point = (e: PointerEvent) => {
      const box = this.door.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const letGo = () => {
      m.held = null;
    };
    m.el.addEventListener(
      "pointerdown",
      (e) => {
        m.el.setPointerCapture(e.pointerId);
        const p = point(e);
        m.held = { x: m.x, y: m.y, dx: p.x - m.x, dy: p.y - m.y };
        m.el.style.zIndex = String(++this.top);
      },
      options,
    );
    m.el.addEventListener(
      "pointermove",
      (e) => {
        if (!m.held) return;
        const p = point(e);
        m.held.x = gsap.utils.clamp(20, this.width - 20, p.x - m.held.dx);
        m.held.y = gsap.utils.clamp(20, HEIGHT - 20, p.y - m.held.dy);
      },
      options,
    );
    m.el.addEventListener("pointerup", letGo, options);
    m.el.addEventListener("pointercancel", letGo, options);
    m.el.addEventListener(
      "keydown",
      (e) => {
        const arrow = ARROWS[e.key];
        if (!arrow) return;
        e.preventDefault();
        Body.setVelocity(m.body, { x: arrow[0] * 7, y: arrow[1] * 7 });
      },
      options,
    );
  }

  /** The first time the door is seen, the magnets snap on one by one. */
  private welcome() {
    if (this.welcomed) return;
    this.welcomed = true;
    let order = 0;
    this.magnets.forEach((m) => this.land(m, order++ * 0.06));
  }

  private land(m: Magnet, delay: number) {
    if (prefersReducedMotion()) return;
    gsap.from(m.el.firstElementChild, {
      scale: 1.8,
      rotation: m.index % 2 ? 22 : -22,
      duration: 0.6,
      delay,
      ease: "bounce.out",
    });
  }

  private tick = (time: number) => {
    this.frame = requestAnimationFrame(this.tick);
    // About 60 steps a second, also on faster screens, and none while off screen.
    if (!this.visible || time - this.lastTick < 15) return;
    this.lastTick = time;
    this.magnets.forEach(({ held, body }) => {
      if (!held) return;
      const { x, y } = body.position;
      Body.setVelocity(body, { x: (held.x - x) * 0.35, y: (held.y - y) * 0.35 });
    });
    Engine.update(this.engine, 1000 / 60);
    this.magnets.forEach((m) => {
      if (m.flying) return;
      const { x, y } = m.body.position;
      if (x < -20 || y < -20 || x > this.width + 20 || y > HEIGHT + 20) return this.goHome(m);
      m.x = x;
      m.y = y;
      m.angle = m.body.angle;
      this.paint(m);
    });
  };
}
