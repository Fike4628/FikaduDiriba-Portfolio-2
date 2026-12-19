/**
 * Skills: each skill is a glass ball, and strings of light join the tools that work together. A ball can be pulled
 * and let go, moving across a string plucks it, and choosing a group brings it to the middle. Pointing at a skill
 * shows which projects use it. With reduced motion the balls stand still in their places.
 */

import { afterIntroGone } from './motion';

type Ball = {
    el: HTMLButtonElement;
    id: string;
    group: string;
    col: string;
    wide: number[];
    slim: number[];
    x: number;
    y: number;
    vx: number;
    vy: number;
    s: number;
    to: number;
    ph: number;
    r: number;
    hx: number;
    hy: number;
    fx: number;
    fy: number;
    gx: number;
    gy: number;
    tx?: number;
    ty: number;
};
type Link = { a: Ball; b: Ball; amp: number; ph: number; glow: number };
type Point = [number, number];
type Listen = <K extends keyof HTMLElementEventMap>(el: Element, n: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => void;

export class SkillWeb {
    private root: HTMLElement;
    private box: HTMLElement;
    private cv: HTMLCanvasElement;
    private c: CanvasRenderingContext2D;
    private note: HTMLElement;
    private hello: string;
    private t = 0;
    private group = '';
    private pick: Ball | null = null;
    private drag: Ball | null = null;
    private calm: boolean;
    private off = new AbortController();
    private nodes: Ball[];
    private links: Link[];
    private mp: Point | null = null;
    private ro: ResizeObserver;
    private io?: IntersectionObserver;
    private seen = false;
    private begun = false;
    private raf = 0;
    private last = 0;
    private W = 0;
    private H = 0;
    private D = 1;
    /** String colours for the current theme, read from CSS (--sk-mid, --sk-spark, --sk-blend). */
    private mid = '#FFFFFF';
    private spark = '#FFFFFF';
    private blend: GlobalCompositeOperation = 'lighter';

    constructor(root: HTMLElement) {
        this.root = root;
        this.box = root.querySelector<HTMLElement>('.sk-web')!;
        this.cv = root.querySelector<HTMLCanvasElement>('.sk-web canvas')!;
        this.c = this.cv.getContext('2d')!;
        this.note = root.querySelector<HTMLElement>('.sk-note')!;
        this.hello = this.note.innerHTML;
        this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const on: Listen = (el, n, f, o) => el.addEventListener(n, f as EventListener, { signal: this.off.signal, ...o });
        this.nodes = [...root.querySelectorAll<HTMLButtonElement>('.sk-orb')].map((el) => ({
            el,
            id: el.dataset.id!,
            group: el.dataset.group!,
            col: getComputedStyle(el).getPropertyValue('--c').trim(),
            wide: el.dataset.at!.split(',').map(Number),
            slim: el.dataset.slim!.split(',').map(Number),
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            s: 0,
            to: 1,
            ph: Math.random() * 9,
            r: 0,
            hx: 0,
            hy: 0,
            fx: 0,
            fy: 0,
            gx: 0,
            gy: 0,
            ty: 0,
        }));
        const by = Object.fromEntries(this.nodes.map((n) => [n.id, n]));
        this.links = (root.dataset.links ?? '')
            .split(' ')
            .filter(Boolean)
            .map((l) => {
                const [a, b] = l.split('-');
                return { a: by[a], b: by[b], amp: 0, ph: Math.random() * 6, glow: 0 };
            })
            .filter((l) => l.a && l.b);
        root.classList.add('sk-js');
        const at = (e: PointerEvent): Point => {
            const b = this.box.getBoundingClientRect(),
                k = b.width / this.box.offsetWidth || 1;
            return [(e.clientX - b.left) / k, (e.clientY - b.top) / k];
        };
        this.nodes.forEach((n) => {
            on(n.el, 'pointerenter', () => {
                if (!this.drag) this.tell(n);
            });
            on(n.el, 'pointerleave', () => {
                if (!this.drag) this.tell(null);
            });
            on(n.el, 'focus', () => this.tell(n));
            on(n.el, 'blur', () => this.tell(null));
            on(n.el, 'pointerdown', (e) => {
                if (this.calm) return this.tell(n);
                const p = at(e);
                this.drag = n;
                n.gx = p[0] - n.x;
                n.gy = p[1] - n.y;
                n.el.setPointerCapture(e.pointerId);
                this.tell(n);
            });
            on(n.el, 'pointermove', (e) => {
                if (this.drag !== n) return;
                const p = at(e),
                    x = p[0] - n.gx,
                    y = p[1] - n.gy;
                n.tx = x;
                n.ty = y;
            });
            const drop = (): void => {
                if (this.drag === n) {
                    this.drag = null;
                    n.tx = undefined;
                    this.links.forEach((l) => {
                        if (l.a === n || l.b === n) l.amp = Math.min(34, l.amp + 16);
                    });
                }
            };
            on(n.el, 'pointerup', drop);
            on(n.el, 'pointercancel', drop);
            on(n.el, 'lostpointercapture', drop);
            on(n.el, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.ring(n);
                }
            });
            on(n.el, 'dblclick', () => this.ring(n));
        });
        on(
            this.box,
            'pointermove',
            (e) => {
                const p = at(e);
                if (this.mp && !this.drag) this.pluck(this.mp, p);
                this.mp = p;
            },
            { passive: true },
        );
        on(this.box, 'pointerleave', () => {
            this.mp = null;
        });
        root.querySelectorAll<HTMLButtonElement>('[data-sk]').forEach((b) =>
            on(b, 'click', () => {
                this.group = b.dataset.sk!;
                root.querySelectorAll('[data-sk]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
                this.place();
                this.links.forEach((l) => {
                    l.amp = Math.min(30, l.amp + 10);
                });
                if (this.calm) this.rest();
            }),
        );
        this.paint();
        document.addEventListener(
            'themechange',
            () => {
                this.paint();
                if (this.calm || !this.begun) this.draw();
            },
            { signal: this.off.signal },
        );
        this.ro = new ResizeObserver(() => this.size());
        this.ro.observe(this.box);
        this.size();
        if (this.calm) {
            this.rest();
            return;
        }
        this.io = new IntersectionObserver(
            (e) => {
                const x = e[e.length - 1];
                this.seen = x.isIntersecting;
                if (x.intersectionRatio > 0.35 && !this.begun) {
                    this.begun = true;
                    this.links.forEach((l) => {
                        l.amp = 26;
                    });
                }
            },
            { threshold: [0, 0.36, 0.7] },
        );
        /* The strings start only once the intro has completely finished, when the web is in view. */
        afterIntroGone(() => {
            if (!this.off.signal.aborted) this.io?.observe(this.box);
        });
        const tick = (n: number): void => {
            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.033, (n - (this.last || n)) / 1000);
            this.last = n;
            if (this.seen && this.begun) {
                this.step(dt);
                this.draw();
            }
        };
        this.raf = requestAnimationFrame(tick);
    }

    destroy(): void {
        this.off.abort();
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
        if (this.io) this.io.disconnect();
    }

    /** Reads the colours of the current theme: each ball's colour and the strings' middle, spark and blending. */
    private paint(): void {
        const css = getComputedStyle(this.root);
        this.mid = css.getPropertyValue('--sk-mid').trim() || '#FFFFFF';
        this.spark = css.getPropertyValue('--sk-spark').trim() || '#FFFFFF';
        this.blend = (css.getPropertyValue('--sk-blend').trim() || 'lighter') as GlobalCompositeOperation;
        this.nodes.forEach((n) => {
            n.col = getComputedStyle(n.el).getPropertyValue('--c').trim();
        });
        if (this.pick) this.tell(this.pick);
    }

    private size(): void {
        const W = this.box.offsetWidth,
            H = this.box.offsetHeight;
        if (!W || (W === this.W && H === this.H)) return;
        const first = !this.W;
        this.W = W;
        this.H = H;
        const D = (this.D = Math.min(1.75, window.devicePixelRatio || 1));
        this.cv.width = W * D;
        this.cv.height = H * D;
        this.nodes.forEach((n) => {
            n.r = n.el.offsetWidth / 2;
            if (first) {
                n.x = W / 2;
                n.y = H / 2;
            }
        });
        this.place();
        if (this.calm) this.rest();
    }

    /** A chosen group comes to the middle and grows; the others step back. */
    private place(): void {
        const { W, H } = this,
            slim = W < 700,
            inn = this.nodes.filter((n) => n.group === this.group),
            out = this.nodes.filter((n) => n.group !== this.group);
        this.nodes.forEach((n) => {
            const p = slim ? n.slim : n.wide;
            n.hx = p[0] * W;
            n.hy = p[1] * H;
            n.to = 1;
            n.el.classList.toggle('sk-dim', !!this.group && n.group !== this.group);
        });
        if (!this.group) return;
        const per = slim ? 2 : 5;
        inn.forEach((n, i) => {
            const rows = Math.ceil(inn.length / per),
                row = Math.floor(i / per),
                len = Math.min(per, inn.length - row * per),
                gap = slim ? W * 0.44 : Math.min(210, W / (len + 0.6));
            n.hx = W / 2 + ((i % per) - (len - 1) / 2) * gap;
            n.hy = H / 2 + (row - (rows - 1) / 2) * 128 + (slim ? 0 : i % 2 ? 46 : -46);
            n.to = slim ? 1.06 : 1.24;
        });
        out.forEach((n, i) => {
            const half = Math.ceil(out.length / 2),
                top = i < half,
                len = top ? half : out.length - half,
                j = top ? i : i - half;
            n.hx = W * ((j + 0.5) / len);
            n.hy = top ? H * 0.09 : H * 0.91;
            n.to = slim ? 0.56 : 0.66;
        });
    }

    private rest(): void {
        this.nodes.forEach((n) => {
            n.x = n.hx;
            n.y = n.hy;
            n.s = n.to;
        });
        this.draw();
    }

    private ring(n: Ball): void {
        this.links.forEach((l) => {
            if (l.a === n || l.b === n) l.amp = 30;
        });
        n.vy -= 420;
        this.tell(n);
    }

    private tell(n: Ball | null): void {
        this.pick = n;
        this.root.classList.toggle('sk-some', !!n);
        const mates = new Set<Ball>();
        if (n)
            this.links.forEach((l) => {
                if (l.a === n) mates.add(l.b);
                if (l.b === n) mates.add(l.a);
            });
        this.nodes.forEach((o) => o.el.classList.toggle('sk-hot', o === n || mates.has(o)));
        if (!n) {
            this.note.innerHTML = this.hello;
            return;
        }
        this.note.textContent = '';
        const b = document.createElement('b'),
            used = n.el.dataset.used;
        b.textContent = n.el.textContent!.trim();
        b.style.color = n.col;
        this.note.append(b, ' · ' + n.group + (used ? ' · Used in ' + used : ''));
    }

    /** Moving across a string plucks it. */
    private pluck(p: Point, q: Point): void {
        const d = (x1: number, y1: number, x2: number, y2: number, x: number, y: number): number => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
        for (const l of this.links) {
            const a = l.a,
                b = l.b;
            if (d(a.x, a.y, b.x, b.y, p[0], p[1]) * d(a.x, a.y, b.x, b.y, q[0], q[1]) < 0 && d(p[0], p[1], q[0], q[1], a.x, a.y) * d(p[0], p[1], q[0], q[1], b.x, b.y) < 0) {
                l.amp = Math.min(34, l.amp + 8 + Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.5);
                l.glow = 1;
            }
        }
    }

    private step(dt: number): void {
        this.t += dt;
        const { W, H, nodes } = this;
        nodes.forEach((n) => {
            let fx: number, fy: number;
            if (n === this.drag && n.tx !== undefined) {
                fx = (n.tx - n.x) * 420 - n.vx * 30;
                fy = (n.ty - n.y) * 420 - n.vy * 30;
            } else {
                fx = (n.hx + Math.sin(this.t * 0.7 + n.ph) * 7 - n.x) * 26 - n.vx * 4.2;
                fy = (n.hy + Math.cos(this.t * 0.6 + n.ph * 2) * 8 - n.y) * 26 - n.vy * 4.2;
            }
            n.fx = fx;
            n.fy = fy;
            n.s += ((n === this.pick ? n.to * 1.1 : n.to) - n.s) * Math.min(1, dt * 6);
        });
        this.links.forEach((l) => {
            const dx = l.b.x - l.a.x,
                dy = l.b.y - l.a.y,
                d = Math.hypot(dx, dy) || 1,
                r = Math.hypot(l.b.hx - l.a.hx, l.b.hy - l.a.hy),
                f = (d - r) * 17;
            l.a.fx += (dx / d) * f;
            l.a.fy += (dy / d) * f;
            l.b.fx -= (dx / d) * f;
            l.b.fy -= (dy / d) * f;
            const v = Math.abs((dx * (l.b.vx - l.a.vx) + dy * (l.b.vy - l.a.vy)) / d);
            if (v > 60) l.amp = Math.min(30, l.amp + v * dt * 0.09);
            l.amp *= Math.exp(-dt * 1.7);
            l.glow *= Math.exp(-dt * 1.3);
        });
        for (let i = 0; i < nodes.length; i++)
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i],
                    b = nodes[j],
                    dx = b.x - a.x,
                    dy = b.y - a.y,
                    d = Math.hypot(dx, dy) || 1,
                    m = a.r * a.s + b.r * b.s + 6;
                if (d < m) {
                    const f = (m - d) * 210;
                    a.fx -= (dx / d) * f;
                    a.fy -= (dy / d) * f;
                    b.fx += (dx / d) * f;
                    b.fy += (dy / d) * f;
                }
            }
        nodes.forEach((n) => {
            n.vx += n.fx * dt;
            n.vy += n.fy * dt;
            const v = Math.hypot(n.vx, n.vy);
            if (v > 2600) {
                n.vx *= 2600 / v;
                n.vy *= 2600 / v;
            }
            n.x += n.vx * dt;
            n.y += n.vy * dt;
            const r = n.r * n.s * 0.9;
            if (n.x < r || n.x > W - r) {
                n.vx *= -0.6;
                n.x = Math.max(r, Math.min(W - r, n.x));
            }
            if (n.y < r || n.y > H - r) {
                n.vy *= -0.6;
                n.y = Math.max(r, Math.min(H - r, n.y));
            }
        });
    }

    private draw(): void {
        const { c, D, W, H, t } = this;
        c.setTransform(D, 0, 0, D, 0, 0);
        c.clearRect(0, 0, W, H);
        c.lineCap = 'round';
        c.globalCompositeOperation = this.blend;
        for (const l of this.links) {
            const { a, b } = l,
                dx = b.x - a.x,
                dy = b.y - a.y,
                d = Math.hypot(dx, dy) || 1,
                nx = -dy / d,
                ny = dx / d,
                on = !!this.pick && (a === this.pick || b === this.pick),
                dim = (!!this.pick && !on) || (!!this.group && (a.group !== this.group || b.group !== this.group) && !on);
            const g = c.createLinearGradient(a.x, a.y, b.x, b.y);
            g.addColorStop(0, a.col);
            g.addColorStop(0.5, this.mid);
            g.addColorStop(1, b.col);
            const N = 22,
                beat = (u: number, s: number): number => (Math.sin(u * Math.PI) * Math.sin(t * 21 + l.ph + s * 0.45) + 0.5 * Math.sin(u * Math.PI * 2) * Math.sin(t * 33 + l.ph)) * l.amp;
            for (let s = -3; s <= 3; s++) {
                c.beginPath();
                const fan = s * (2.6 + l.amp * 0.34);
                for (let i = 0; i <= N; i++) {
                    const u = i / N,
                        o = Math.sin(u * Math.PI) * fan + beat(u, s),
                        x = a.x + dx * u + nx * o,
                        y = a.y + dy * u + ny * o;
                    if (i) c.lineTo(x, y);
                    else c.moveTo(x, y);
                }
                c.strokeStyle = s ? (s < 0 ? a.col : b.col) : g;
                c.globalAlpha = (dim ? 0.12 : on ? 0.95 : 0.5 + l.glow * 0.4) * (1 - Math.abs(s) * 0.17);
                c.lineWidth = s ? 1.2 : 1.8;
                c.stroke();
                if (!s) {
                    c.globalAlpha = dim ? 0.03 : 0.1 + Math.min(0.22, l.amp * 0.012) + (on ? 0.1 : 0);
                    c.lineWidth = 13;
                    c.stroke();
                }
            }
            if (!dim && !this.calm) {
                const u = (t * 0.24 + l.ph) % 1.5;
                if (u < 1) {
                    const o = beat(u, 0),
                        x = a.x + dx * u + nx * o,
                        y = a.y + dy * u + ny * o;
                    c.fillStyle = this.spark;
                    c.globalAlpha = 0.95;
                    c.beginPath();
                    c.arc(x, y, 2.6, 0, 7);
                    c.fill();
                    c.globalAlpha = 0.22;
                    c.beginPath();
                    c.arc(x, y, 9, 0, 7);
                    c.fill();
                }
            }
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        this.nodes.forEach((n) => {
            n.el.style.transform = `translate(${(n.x - n.r).toFixed(1)}px,${(n.y - n.r).toFixed(1)}px) scale(${n.s.toFixed(3)})`;
        });
    }
}

export function initSkillWeb(): SkillWeb[] {
    return [...document.querySelectorAll<HTMLElement>('.sk')].map((el) => new SkillWeb(el));
}
