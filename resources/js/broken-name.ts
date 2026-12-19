/**
 * The signature above the footer: the name built from stone pieces. Scrolling
 * down gathers the pieces into the name; scrolling up drops it so it shatters
 * on the floor. The letters are drawn here, not taken from a font. With
 * reduced motion the finished name is drawn once.
 */

type Glyph = [number, number[][]];

interface Bit {
    face: HTMLCanvasElement;
    dark: HTMLCanvasElement;
    tint: HTMLCanvasElement;
    edge: HTMLCanvasElement;
    w: number;
    h: number;
    mx: number;
    my: number;
    hx: number;
    hy: number;
    li: number;
    R: number;
    x: number;
    y: number;
    a: number;
    vx: number;
    vy: number;
    va: number;
    heat: number;
    s: number;
    q: number;
    z: number;
    floor: number;
    p: number[];
    a0: number;
    d: number;
    l: number;
    hit: boolean;
    hidden: boolean;
    ox: number;
    oy: number;
    oa: number;
}

interface Spark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    l: number;
    t: number;
    s: number;
}

interface Puff {
    x: number;
    y: number;
    vx: number;
    vy: number;
    s: number;
    g: number;
    l: number;
    t: number;
    a: number;
}

type Mode = 'rest' | 'gather' | 'whole' | 'fall' | 'broken';

const PAUSE_ICON = 'M6 4h4v16H6zM14 4h4v16h-4z';
const PLAY_ICON = 'M7 4l13 8-13 8z';

export class BrokenName {
    still = false;
    private c: CanvasRenderingContext2D;
    private t = 0;
    private mode: Mode = 'rest';
    private clock = 0;
    private shake = 0;
    private flash = 0;
    private seam = 0;
    private say = 0;
    private seen = false;
    private up = false;
    private travel = 0;
    private topY?: number;
    private last = 0;
    private raf = 0;
    private sparks: Spark[] = [];
    private puffs: Puff[] = [];
    private rings: { t: number }[] = [];
    private calm: boolean;
    private glow: HTMLCanvasElement;
    private soft: HTMLCanvasElement;
    private ro: ResizeObserver;
    private io?: IntersectionObserver;
    private W = 0;
    private H = 0;
    private D = 1;
    private cx = 0;
    private gy = 0;
    private base = 0;
    private two = false;
    private bits: Bit[] = [];
    private bg!: HTMLCanvasElement;
    private pic!: HTMLCanvasElement;
    private veins!: HTMLCanvasElement;
    private cracks = new Path2D();
    private fy = 0;
    private fv = 0;
    private lean = 0;
    private hadCrash = false;

    constructor(private cv: HTMLCanvasElement) {
        this.c = cv.getContext('2d') as CanvasRenderingContext2D;
        this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.glow = this.blob(94, 234, 212);
        this.soft = this.blob(120, 132, 134);

        const size = (): void => {
            this.size();

            if (this.calm) {
                this.whole();
                this.draw();
            }
        };

        this.ro = new ResizeObserver(size);
        this.ro.observe(cv);
        size();

        if (this.calm) {
            return;
        }

        this.io = new IntersectionObserver((entries) => {
            this.seen = entries[entries.length - 1].isIntersecting;
        });
        this.io.observe(cv);

        const tick = (now: number): void => {
            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.04, (now - (this.last || now)) / 1000);
            this.last = now;
            this.watch();

            if (this.seen) {
                if (!this.still) {
                    this.step(dt);
                }

                this.draw();
            }
        };

        this.raf = requestAnimationFrame(tick);
    }

    destroy(): void {
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
        this.io?.disconnect();
    }

    private blob(r: number, g: number, b: number): HTMLCanvasElement {
        const o = document.createElement('canvas');
        o.width = o.height = 64;
        const c = o.getContext('2d') as CanvasRenderingContext2D;
        const q = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        q.addColorStop(0, `rgba(${r},${g},${b},1)`);
        q.addColorStop(0.4, `rgba(${r},${g},${b},.45)`);
        q.addColorStop(1, `rgba(${r},${g},${b},0)`);
        c.fillStyle = q;
        c.fillRect(0, 0, 64, 64);

        return o;
    }

    /** Letters drawn for this name only, 150 units tall: [width, outlines]. */
    private static glyphs(): Record<string, Glyph> {
        return {
            F: [98, [[0, 0, 98, 0, 88, 40, 40, 40, 40, 58, 82, 58, 73, 96, 40, 96, 40, 150, 10, 150, 0, 138]]],
            I: [40, [[0, 0, 30, 0, 40, 12, 40, 150, 10, 150, 0, 138]]],
            Q: [116, [[24, 0, 80, 0, 104, 24, 104, 106, 120, 162, 96, 148, 24, 150, 0, 126, 0, 24], [52, 36, 67, 75, 52, 114, 37, 75]]],
            A: [112, [[36, 0, 76, 0, 112, 150, 71, 150, 65, 120, 47, 120, 41, 150, 0, 150], [56, 40, 66, 68, 56, 96, 46, 68]]],
            D: [102, [[0, 0, 70, 0, 102, 32, 102, 118, 70, 150, 0, 150], [39, 38, 66, 75, 39, 112]]],
            U: [104, [[0, 0, 40, 0, 40, 98, 52, 111, 64, 98, 64, 0, 104, 0, 104, 122, 78, 150, 26, 150, 0, 122]]],
            R: [106, [[0, 0, 74, 0, 102, 26, 102, 64, 85, 86, 106, 150, 64, 150, 47, 100, 40, 100, 40, 150, 10, 150, 0, 138], [39, 33, 65, 51, 39, 69]]],
            B: [102, [[0, 0, 72, 0, 100, 26, 100, 56, 86, 75, 102, 94, 102, 124, 74, 150, 0, 150], [39, 28, 63, 44, 39, 60], [39, 90, 63, 106, 39, 122]]],
        };
    }

    private size(): void {
        const W = this.cv.clientWidth;
        const H = this.cv.clientHeight;

        if (!W || !H) {
            return;
        }

        let n = 91;
        const r = (): number => (n = (n * 16807) % 2147483647) / 2147483647;
        const D = (this.D = Math.min(1.5, window.devicePixelRatio || 1));
        this.W = W;
        this.H = H;
        this.cv.width = W * D;
        this.cv.height = H * D;
        const G = BrokenName.glyphs();
        const gap = 12;
        const words = ['FIQADU', 'DIRIBA'];
        const two = (this.two = W < 760);
        const wide = (w: string): number => [...w].reduce((s, l) => s + G[l][0] + gap, -gap);
        const w0 = wide(words[0]);
        const span = two ? Math.max(...words.map(wide)) : w0 + wide(words[1]) + 52;
        const k = Math.min((W - (two ? 40 : 120)) / span, 1.1);
        const ky = Math.min(k * 1.5, (H * 0.27) / 150 / (two ? 1.3 : 1));
        const line = 150 * ky;
        this.gy = H * 0.83;
        this.cx = W / 2;
        const x0 = (W - span * k) / 2;
        const y0 = two ? H * 0.2 : H * 0.28;
        this.bits = [];
        let li = 0;

        words.forEach((w, wi) => {
            let x = two ? (span - wide(w)) / 2 : wi * (w0 + 52);
            [...w].forEach((l) => {
                this.shatter(G[l], x0 + x * k, y0 + (two ? wi * (line + 18) : 0), k, ky, li++, r);
                x += G[l][0] + gap;
            });
        });

        this.base = Math.max(...this.bits.map((b) => b.hy + b.R * 0.6));
        this.backdrop(r);
        this.poster();

        if (this.mode === 'rest') {
            this.bits.forEach((b) => this.lie(b, r));
        } else {
            this.whole();
        }
    }

    /** Cuts one letter into stone pieces that share their edges. */
    private shatter(g: Glyph, X: number, Y: number, k: number, ky: number, li: number, r: () => number): void {
        const D = this.D;
        const gw = g[0] + 6;
        const gh = 164;
        const nx = g[0] < 50 ? 2 : 4;
        const ny = 6;
        const pts: [number, number][] = [];
        const path = new Path2D();

        g[1].forEach((q) => {
            for (let i = 0; i < q.length; i += 2) {
                if (i) {
                    path.lineTo(q[i] * k, q[i + 1] * ky);
                } else {
                    path.moveTo(q[i] * k, q[i + 1] * ky);
                }
            }

            path.closePath();
        });

        for (let j = 0; j <= ny; j++) {
            for (let i = 0; i <= nx; i++) {
                const ex = i === 0 || i === nx ? 0 : 0.62;
                const ey = j === 0 || j === ny ? 0 : 0.62;
                pts.push([(-3 + ((i + (r() - 0.5) * ex) / nx) * (gw + 3)) * k, (-2 + ((j + (r() - 0.5) * ey) / ny) * gh) * ky]);
            }
        }

        const cells: number[][] = [];

        for (let j = 0; j < ny; j++) {
            for (let i = 0; i < nx; i++) {
                const a = j * (nx + 1) + i;
                const q = [a, a + 1, a + nx + 2, a + nx + 1];

                if (r() < 0.5) {
                    cells.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
                } else if (r() < 0.6) {
                    cells.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]);
                } else {
                    cells.push(q);
                }
            }
        }

        cells.forEach((cell) => {
            const p = cell.map((i) => pts[i]);
            const xs = p.map((a) => a[0]);
            const ys = p.map((a) => a[1]);
            const ax = Math.min(...xs) - 2;
            const ay = Math.min(...ys) - 2;
            const w = Math.max(...xs) - ax + 2;
            const h = Math.max(...ys) - ay + 2;
            const outline = (c: CanvasRenderingContext2D): void => {
                c.beginPath();
                p.forEach((a, i) => (i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])));
                c.closePath();
            };
            const make = (paint: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
                const o = document.createElement('canvas');
                o.width = Math.ceil(w * D);
                o.height = Math.ceil(h * D);
                const c = o.getContext('2d') as CanvasRenderingContext2D;
                c.scale(D, D);
                c.translate(-ax, -ay);
                outline(c);
                c.save();
                c.clip();
                c.save();
                c.clip(path, 'evenodd');
                paint(c);
                c.restore();
                c.restore();

                return o;
            };
            const tone = (r() - 0.5) * 0.16;
            const face = make((c) => {
                const q = c.createLinearGradient(0, 0, 0, 150 * ky);
                q.addColorStop(0, '#FFFFFF');
                q.addColorStop(0.55, '#EAF0EE');
                q.addColorStop(1, '#B9CBC8');
                c.fillStyle = q;
                c.fillRect(ax, ay, w, h);
                c.fillStyle = tone > 0 ? `rgba(255,255,255,${tone})` : `rgba(16,44,44,${-tone})`;
                c.fillRect(ax, ay, w, h);

                for (let i = 0; i < (w * h) / 70; i++) {
                    c.fillStyle = r() < 0.5 ? 'rgba(40,70,70,.16)' : 'rgba(255,255,255,.4)';
                    c.fillRect(ax + r() * w, ay + r() * h, 1.4, 1.4);
                }

                c.strokeStyle = 'rgba(255,255,255,.9)';
                c.lineWidth = 3;
                c.stroke(path);
            });
            const data = (face.getContext('2d') as CanvasRenderingContext2D).getImageData(0, 0, face.width, face.height).data;
            let sum = 0;
            let mx = 0;
            let my = 0;

            for (let i = 3; i < data.length; i += 16) {
                if (data[i] > 60) {
                    const z = (i - 3) / 4;
                    sum++;
                    mx += z % face.width;
                    my += Math.floor(z / face.width);
                }
            }

            if (sum < 5) {
                return;
            }

            mx = mx / sum / D;
            my = my / sum / D;
            const dark = make((c) => {
                c.fillStyle = '#1D4B47';
                c.fillRect(ax, ay, w, h);
            });
            const tint = make((c) => {
                c.fillStyle = '#2DD4BF';
                c.fillRect(ax, ay, w, h);
            });
            const edge = make((c) => {
                c.strokeStyle = '#14B8A6';
                c.lineWidth = 2.6;
                c.lineJoin = 'round';
                outline(c);
                c.stroke();
            });

            this.bits.push({
                face,
                dark,
                tint,
                edge,
                w,
                h,
                mx,
                my,
                hx: X + ax + mx,
                hy: Y + ay + my,
                li,
                R: Math.min(w, h) * 0.42,
                x: 0,
                y: 0,
                a: 0,
                vx: 0,
                vy: 0,
                va: 0,
                heat: 0,
                s: 1,
                q: r(),
                z: r(),
                floor: 0,
                p: [],
                a0: 0,
                d: 0,
                l: 0,
                hit: false,
                hidden: false,
                ox: 0,
                oy: 0,
                oa: 0,
            });
        });
    }

    /** The finished name as two flat pictures, so the resting state costs almost nothing. */
    private poster(): void {
        const D = this.D;
        const mk = (): HTMLCanvasElement => {
            const o = document.createElement('canvas');
            o.width = this.W * D;
            o.height = this.H * D;

            return o;
        };
        this.pic = mk();
        this.veins = mk();
        const a = this.pic.getContext('2d') as CanvasRenderingContext2D;
        const v = this.veins.getContext('2d') as CanvasRenderingContext2D;
        a.scale(D, D);
        v.scale(D, D);
        const at = (c: CanvasRenderingContext2D, b: Bit, img: HTMLCanvasElement, dx: number, dy: number): void =>
            c.drawImage(img, b.hx - b.mx + dx, b.hy - b.my + dy, b.w, b.h);
        this.bits.forEach((b) => {
            at(a, b, b.dark, 2, 7);
            at(a, b, b.dark, 1, 3.5);
        });
        this.bits.forEach((b) => {
            at(a, b, b.face, 0, 0);
            at(v, b, b.edge, 0, 0);
        });
    }

    private lie(b: Bit, r: () => number): void {
        b.x = this.W * (0.02 + r() * 0.96);
        b.y = this.gy + r() * (this.H - this.gy) * 0.5 - b.R * 0.4;
        b.a = r() * 6.28;
        b.heat = 0;
        b.s = 0.9;
        b.vx = b.vy = b.va = 0;
        b.floor = b.y;
    }

    private whole(): void {
        this.mode = 'whole';
        this.seam = 0.55;
        this.say = 1;
        this.bits.forEach((b) => {
            b.x = b.hx;
            b.y = b.hy;
            b.a = 0;
            b.s = 1;
            b.heat = 0;
        });
    }

    /** Scroll decides: going down builds the name, going up drops it. */
    private watch(): void {
        const b = this.cv.getBoundingClientRect();
        const view = innerHeight;
        const d = this.topY === undefined ? 0 : b.top - this.topY;
        this.topY = b.top;

        if (d) {
            this.travel = Math.sign(d) === Math.sign(this.travel) ? this.travel + d : d;
        }

        if (this.travel > 30) {
            this.up = true;
        }

        if (this.travel < -12) {
            this.up = false;
        }

        if (this.still) {
            return;
        }

        const shown = (view - b.top) / b.height;

        if (!this.up && this.mode === 'rest' && shown > 0.62 && b.bottom > view * 0.3) {
            this.collect();
        }

        if (this.up && (this.mode === 'whole' || this.mode === 'gather') && b.top > -b.height * 0.5) {
            this.drop();
        }
    }

    private collect(): void {
        this.mode = 'gather';
        this.clock = 0;
        this.seam = 0;
        const R = Math.random;
        const { W, H, cx } = this;

        this.bits.forEach((b) => {
            /* most pieces rise from where they lie; others arrive from the left, the right and above */
            const k = b.q;
            let sx = b.x;
            let sy = b.y;
            const away = k > 0.6;

            if (k > 0.87) {
                sx = W * R();
                sy = -70;
            } else if (k > 0.74) {
                sx = -70;
                sy = H * R() * 0.8;
            } else if (away) {
                sx = W + 70;
                sy = H * R() * 0.8;
            }

            const side = sx < cx ? -1 : 1;
            b.p = [
                sx,
                sy,
                away ? cx + (R() - 0.5) * W * 0.9 : sx + side * R() * 120,
                away ? H * R() * 0.7 : sy - H * (0.3 + R() * 0.45),
                b.hx + (R() - 0.5) * 420,
                b.hy + (R() - 0.5) * 300,
            ];
            b.a0 = b.a + (R() - 0.5) * 14;
            b.d = 0.15 + b.li * 0.115 + R() * 0.45;
            b.l = 1.25 + R() * 0.5;
            b.hit = false;
            b.hidden = away;
        });
    }

    private drop(): void {
        this.mode = 'fall';
        this.clock = 0;
        this.fy = 0;
        this.fv = 0;
        this.lean = (Math.random() - 0.5) * 0.1;
        this.bits.forEach((b) => {
            b.ox = b.x;
            b.oy = b.y;
            b.oa = b.a;
            b.hidden = false;
        });
    }

    private crash(): void {
        const R = Math.random;
        const { W, cx, gy } = this;
        this.mode = 'broken';
        this.clock = 0;
        this.flash = 1;
        this.shake = 34;
        this.seam = 0;
        this.rings.push({ t: 0 });

        this.bits.forEach((b) => {
            const o = (b.x - cx) / W;
            b.heat = 0.9;
            b.vx = o * 900 + (R() - 0.5) * 620;
            b.vy = -240 - R() * 760;
            b.va = (R() - 0.5) * 18;
            b.floor = gy + R() * (this.H - gy) * 0.5 - b.R * 0.4;
            b.y = Math.min(b.y, b.floor - 1);
        });

        for (let i = 0; i < 90; i++) {
            this.spark(cx + (R() - 0.5) * W * 0.9, gy, (R() - 0.5) * 900, -R() * 720, 0.5 + R() * 0.9);
        }

        for (let i = 0; i < 26; i++) {
            this.puffs.push({ x: cx + (R() - 0.5) * W, y: gy, vx: (R() - 0.5) * 260, vy: -20 - R() * 70, s: 50 + R() * 70, g: 60, l: 1.6 + R(), t: 0, a: 0.5 });
        }
    }

    private spark(x: number, y: number, vx: number, vy: number, l: number): void {
        if (this.sparks.length < 420) {
            this.sparks.push({ x, y, vx, vy, l, t: 0, s: 1.5 + Math.random() * 3.5 });
        }
    }

    private step(dt: number): void {
        const R = Math.random;
        const { W, cx, gy } = this;
        const G = 1500;
        this.t += dt;
        this.clock += dt;
        this.shake *= Math.exp(-dt * 5);
        this.flash *= Math.exp(-dt * 6);

        this.sparks = this.sparks.filter((s) => {
            s.t += dt;
            s.vy += 760 * dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;

            if (s.y > gy + 30) {
                s.y = gy + 30;
                s.vy *= -0.3;
                s.vx *= 0.5;
            }

            return s.t < s.l;
        });
        this.puffs = this.puffs.filter((p) => {
            p.t += dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 1 - dt * 0.6;
            p.vy *= 1 - dt * 0.35;
            p.s += p.g * dt;

            return p.t < p.l;
        });
        this.rings = this.rings.filter((ring) => (ring.t += dt) < 0.9);

        if (this.mode === 'gather') {
            let left = 0;

            this.bits.forEach((b) => {
                const t = Math.max(0, Math.min(1, (this.clock - b.d) / b.l));

                if (t <= 0) {
                    left++;

                    return;
                }

                b.hidden = false;
                const u = t < 0.5 ? 1 - (1 - t) ** 1.7 : t * t * (3 - 2 * t) * 0.6 + (1 - (1 - t) ** 1.7) * 0.4;
                const v = 1 - u;
                const p = b.p;
                b.x = v * v * v * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u * u * u * b.hx;
                b.y = v * v * v * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u * u * u * b.hy;
                b.a = b.a0 * v * v;
                b.s = 1 + 0.5 * Math.sin(Math.PI * u) * b.z;
                b.heat = t < 1 ? Math.min(1, t * 5) : b.heat;

                if (t < 1) {
                    left++;

                    if (R() < dt * 9) {
                        this.spark(b.x, b.y, (R() - 0.5) * 60, R() * 40, 0.4 + R() * 0.4);
                    }
                } else if (!b.hit) {
                    b.hit = true;
                    b.heat = 1;
                    b.a = 0;
                    b.s = 1;
                    this.shake = Math.max(this.shake, 2.4);

                    for (let i = 0; i < 3; i++) {
                        this.spark(b.x, b.y, (R() - 0.5) * 340, (R() - 0.7) * 300, 0.3 + R() * 0.4);
                    }
                }
            });

            this.seam = Math.min(1, this.clock / 3);

            if (!left) {
                this.mode = 'whole';
                this.seam = 1.6;
                this.shake = 9;
                this.flash = 0.35;
            }
        } else if (this.mode === 'fall') {
            this.fv += 2600 * dt;
            this.fy += this.fv * dt;
            const hit = this.clock > 0.05 && this.base + this.fy >= gy + 14;

            this.bits.forEach((b) => {
                const dx = b.ox - cx;
                b.x = b.ox - this.fy * 0.02 * this.lean;
                b.y = b.oy + this.fy + dx * this.lean * Math.min(1, this.clock * 2);
                b.a = b.oa + this.lean * Math.min(1, this.clock * 2);
            });

            if (hit) {
                this.crash();
            }
        } else if (this.mode === 'broken') {
            this.bits.forEach((b) => {
                if (b.y < b.floor || b.vy < 0) {
                    b.vy += G * dt;
                    b.x += b.vx * dt;
                    b.y += b.vy * dt;
                    b.a += b.va * dt;
                }

                if (b.y >= b.floor && b.vy > 0) {
                    b.y = b.floor;
                    b.vy = b.vy > 130 ? -b.vy * 0.34 : 0;
                    b.vx *= 0.55;
                    b.va *= 0.45;
                }

                if (b.x < 8 || b.x > W - 8) {
                    b.vx *= -0.5;
                    b.x = Math.max(8, Math.min(W - 8, b.x));
                }
            });

            if (this.clock > 1.5) {
                this.mode = 'rest';
            }
        }

        if (this.mode !== 'gather') {
            this.bits.forEach((b) => {
                b.heat *= Math.exp(-dt * 1.5);
            });
        } else {
            this.bits.forEach((b) => {
                if (b.hit) {
                    b.heat *= Math.exp(-dt * 1.8);
                }
            });
        }

        if (this.mode === 'whole') {
            this.seam += (0.5 + 0.12 * Math.sin(this.t * 1.6) - this.seam) * Math.min(1, dt * 1.3);
        } else if (this.mode !== 'gather') {
            this.seam = 0;
        }

        this.say += ((this.mode === 'whole' ? 1 : 0) - this.say) * Math.min(1, dt * 4);
    }

    /** Sky, light and floor: painted once. */
    private backdrop(r: () => number): void {
        const { W, H, D, cx, gy } = this;
        const o = (this.bg = document.createElement('canvas'));
        o.width = W * D;
        o.height = H * D;
        const c = o.getContext('2d') as CanvasRenderingContext2D;
        c.scale(D, D);
        let g = c.createLinearGradient(0, 0, 0, gy);
        g.addColorStop(0, '#141413');
        g.addColorStop(0.4, '#12191B');
        g.addColorStop(1, '#16282A');
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);

        for (let i = 0; i < W / 7; i++) {
            c.fillStyle = '#FFF3DC';
            c.globalAlpha = 0.15 + r() * 0.6;
            c.beginPath();
            c.arc(r() * W, r() * gy * 0.75, 0.6 + r() * 1.1, 0, 7);
            c.fill();
        }

        c.globalAlpha = 1;
        g = c.createRadialGradient(cx, H * 0.42, 0, cx, H * 0.42, Math.max(W * 0.5, 320));
        g.addColorStop(0, 'rgba(45,212,191,.17)');
        g.addColorStop(1, 'rgba(45,212,191,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, W, gy);

        /* the floor */
        g = c.createLinearGradient(0, gy, 0, H);
        g.addColorStop(0, '#1C2A2A');
        g.addColorStop(0.5, '#171D1D');
        g.addColorStop(1, '#141413');
        c.fillStyle = g;
        c.fillRect(0, gy, W, H - gy);
        g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(94,234,212,0)');
        g.addColorStop(0.5, 'rgba(94,234,212,.55)');
        g.addColorStop(1, 'rgba(94,234,212,0)');
        c.fillStyle = g;
        c.fillRect(0, gy - 1, W, 1.5);

        this.cracks = new Path2D();

        for (let i = 0; i < 13; i++) {
            const q = (0.1 + (0.8 * i) / 12) * Math.PI;
            let x = cx;
            let y = gy + 6;
            this.cracks.moveTo(x, y);

            for (let j = 0; j < 6; j++) {
                x += Math.cos(q) * W * 0.085 + (r() - 0.5) * 34;
                y += Math.sin(q) * 22 + (r() - 0.4) * 8;
                this.cracks.lineTo(x, y);
            }
        }
    }

    private draw(): void {
        if (!this.W) {
            return;
        }

        const { c, W, H, D, cx, gy } = this;
        const T = this.t;
        const sx = Math.sin(T * 71) * this.shake;
        const sy = Math.cos(T * 83) * this.shake * 0.8;
        c.setTransform(D, 0, 0, D, 0, 0);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#141413';
        c.fillRect(0, 0, W, H);
        c.setTransform(D, 0, 0, D, sx * D, sy * D);
        c.drawImage(this.bg, 0, 0, W, H);
        const spot = (img: HTMLCanvasElement, x: number, y: number, s: number, a: number): void => {
            c.globalAlpha = Math.max(0, Math.min(1, a));
            c.drawImage(img, x - s / 2, y - s / 2, s, s);
        };
        this.puffs.forEach((p) => spot(this.soft, p.x, p.y, p.s * 2, p.a * Math.min(1, p.t * 4) * (1 - p.t / p.l)));

        if (this.mode === 'whole') {
            /* a faint reflection on the floor */
            c.save();
            c.beginPath();
            c.rect(0, gy, W, H - gy);
            c.clip();
            c.globalAlpha = 0.045 * this.say;
            c.translate(0, gy * 2 - (gy - this.base) * 1.45);
            c.scale(1, -1);
            c.drawImage(this.pic, 0, 0, W, H);
            c.restore();
        }

        c.globalCompositeOperation = 'lighter';
        c.lineCap = c.lineJoin = 'round';

        if (this.mode === 'broken' || this.mode === 'rest') {
            const a = Math.max(0, 1 - this.clock / 3.5) * (this.mode === 'broken' || this.hadCrash ? 1 : 0);
            this.hadCrash = this.mode === 'broken' || (this.hadCrash && this.mode === 'rest');

            if (a > 0) {
                c.globalAlpha = a;
                c.strokeStyle = '#2DD4BF';
                c.lineWidth = 2.6;
                c.stroke(this.cracks);
                c.globalAlpha = a * 0.3;
                c.lineWidth = 13;
                c.stroke(this.cracks);
            }
        } else {
            this.hadCrash = false;
        }

        this.rings.forEach((ring) => {
            c.globalAlpha = 1 - ring.t / 0.9;
            c.strokeStyle = '#A7F5E9';
            c.lineWidth = 7 * (1 - ring.t);
            c.beginPath();
            c.ellipse(cx, gy + 8, ring.t * W * 0.75, ring.t * 90, 0, 0, 7);
            c.stroke();
        });
        c.globalCompositeOperation = 'source-over';

        /* stone pieces: side, face, heat */
        const put = (b: Bit, img: HTMLCanvasElement, dx: number, dy: number): void => {
            const k = Math.cos(b.a) * b.s * D;
            const s = Math.sin(b.a) * b.s * D;
            c.setTransform(k, s, -s, k, (b.x + dx + sx) * D, (b.y + dy + sy) * D);
            c.drawImage(img, -b.mx, -b.my, b.w, b.h);
        };
        const live = this.bits.filter((b) => !b.hidden);
        c.globalAlpha = 1;
        const calm = this.mode === 'whole';

        if (calm) {
            c.setTransform(D, 0, 0, D, sx * D, sy * D);
            c.drawImage(this.pic, 0, 0, W, H);
            c.globalAlpha = Math.min(1, this.seam);
            c.drawImage(this.veins, 0, 0, W, H);
            c.globalAlpha = 1;
        } else {
            live.forEach((b) => {
                put(b, b.dark, 2, 7);
                put(b, b.dark, 1, 3.5);
            });
            live.forEach((b) => put(b, b.face, 0, 0));
        }

        live.forEach((b) => {
            const h = Math.max(b.heat, 0);

            if (h > 0.03) {
                c.globalAlpha = h * 0.42;
                put(b, b.tint, 0, 0);
            }

            if (!calm && this.seam > 0.03 && b.hit) {
                c.globalAlpha = Math.min(1, this.seam);
                put(b, b.edge, 0, 0);
            }
        });

        c.setTransform(D, 0, 0, D, sx * D, sy * D);
        c.globalCompositeOperation = 'lighter';
        live.forEach((b) => {
            if (b.heat > 0.25) {
                spot(this.glow, b.x, b.y, b.R * 5, (b.heat - 0.2) * 0.06);
            }
        });
        this.sparks.forEach((s) => {
            const u = s.t / s.l;
            c.globalAlpha = 1 - u * u;
            c.strokeStyle = u < 0.4 ? '#FFFFFF' : '#5EEAD4';
            c.lineWidth = s.s * (1 - u * 0.6);
            c.beginPath();
            c.moveTo(s.x, s.y);
            c.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
            c.stroke();
        });
        c.globalCompositeOperation = 'source-over';
        c.setTransform(D, 0, 0, D, 0, 0);

        if (this.flash > 0.01) {
            c.globalAlpha = this.flash * 0.6;
            c.fillStyle = '#E6FBF7';
            c.fillRect(0, 0, W, H);
        }

        c.globalAlpha = 1;
        this.cv.parentElement?.style.setProperty('--say', this.say.toFixed(3));
    }
}

export function initSignature(): void {
    document.querySelectorAll<HTMLElement>('.sg').forEach((section) => {
        const canvas = section.querySelector('canvas');
        const button = section.querySelector<HTMLButtonElement>('.sg-pause');

        if (!canvas) {
            return;
        }

        const name = new BrokenName(canvas);

        button?.addEventListener('click', () => {
            name.still = !name.still;
            button.setAttribute('aria-label', name.still ? 'Play the animation' : 'Pause the animation');
            button.querySelector('path')?.setAttribute('d', name.still ? PLAY_ICON : PAUSE_ICON);
        });
    });
}
