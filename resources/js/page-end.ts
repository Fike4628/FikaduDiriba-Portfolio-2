/**
 * The footer: the local time in Ethiopia, and the name written with strings
 * of light. The pointer bends the strings, a click sends a wave, and they
 * always spring back. With reduced motion the name is drawn once, still.
 *
 * Each string is a Float32Array of 7 numbers per point:
 * rest x, rest y, offset x, offset y, speed x, speed y, energy.
 */

type Shape = [number, ...string[]];

interface StringSet {
    a: Float32Array;
    m: number;
    s: number;
    soft: number;
    ph: number;
}

interface Glyph {
    sets: StringSet[];
    live: boolean;
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    pic?: HTMLCanvasElement;
}

interface Wave {
    x: number;
    y: number;
    r: number;
}

interface Palette {
    cool: string[];
    warm: string[];
    glow: GlobalCompositeOperation;
    runGlow: string;
    runCore: string;
    tip: string;
}

/** Dark is the original design; light keeps every shape and motion, with colours that read on a light panel. */
const PALETTES: Record<'dark' | 'light', Palette> = {
    dark: {
        cool: ['#FFFFFF', '#A7F5E9', '#4FE3D0', '#22BFAE', '#159A8C'],
        warm: ['#8FC7FF', '#B58CFF', '#FF6F91', '#FFC65C'],
        glow: 'lighter',
        runGlow: '#2DD4BF',
        runCore: '#FFFFFF',
        tip: '#FFE9B8',
    },
    light: {
        cool: ['#0B3B37', '#0F5E57', '#0F766E', '#14998A', '#3FB8A9'],
        warm: ['#2F6FD0', '#7B4FE0', '#D6336C', '#C98A00'],
        glow: 'source-over',
        runGlow: '#0F766E',
        runCore: '#FFFFFF',
        tip: '#C98A00',
    },
};

const currentPalette = (): Palette => PALETTES[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];

export class LightName {
    private c: CanvasRenderingContext2D;
    private t = 0;
    private front = 0;
    private mx = -999;
    private my = -999;
    private push = 0;
    private rest = 9;
    private waves: Wave[] = [];
    private calm: boolean;
    private pal = currentPalette();
    private ro: ResizeObserver;
    private io?: IntersectionObserver;
    private off?: AbortController;
    private seen = false;
    private last = 0;
    private raf = 0;
    private W = 0;
    private H = 0;
    private D = 1;
    private k = 1;
    private n = 9;
    private two = false;
    private lw = 2;
    private sets: StringSet[] = [];
    private glyphs: Glyph[] = [];
    private onTheme = (): void => {
        this.pal = currentPalette();
        this.pictures();
        this.draw();
    };

    constructor(private cv: HTMLCanvasElement) {
        this.c = cv.getContext('2d') as CanvasRenderingContext2D;
        this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.ro = new ResizeObserver(() => {
            this.size();
            this.draw();
        });
        this.ro.observe(cv);
        this.size();
        document.addEventListener('themechange', this.onTheme);

        if (this.calm) {
            this.front = 9;
            this.draw();

            return;
        }

        const at = (e: PointerEvent): [number, number] => {
            const b = cv.getBoundingClientRect();
            const k = b.width / cv.offsetWidth || 1;

            return [(e.clientX - b.left) / k, (e.clientY - b.top) / k];
        };
        this.off = new AbortController();
        const on = (name: 'pointermove' | 'pointerleave' | 'pointerdown', handler: (e: PointerEvent) => void): void =>
            cv.addEventListener(name, handler, { signal: this.off?.signal, passive: true });

        on('pointermove', (e) => {
            const [x, y] = at(e);
            this.push = Math.min(1, this.push + Math.hypot(x - this.mx, y - this.my) / 90);
            this.mx = x;
            this.my = y;
            this.rest = 0;
        });
        on('pointerleave', () => {
            this.mx = this.my = -999;
        });
        on('pointerdown', (e) => {
            const [x, y] = at(e);
            this.waves.push({ x, y, r: 0 });
            this.rest = 0;
        });

        this.io = new IntersectionObserver(
            (entries) => {
                this.seen = entries[entries.length - 1].intersectionRatio > 0.3;
            },
            { threshold: [0, 0.3, 0.6] },
        );
        this.io.observe(cv);

        const tick = (now: number): void => {
            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.033, (now - (this.last || now)) / 1000);
            this.last = now;

            if (this.seen) {
                this.step(dt);
                this.draw();
            }
        };

        this.raf = requestAnimationFrame(tick);
    }

    destroy(): void {
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
        this.io?.disconnect();
        this.off?.abort();
        document.removeEventListener('themechange', this.onTheme);
    }

    /** One centre line per stroke, 100 units tall; the strings run beside it. */
    private static shapes(): Record<string, Shape> {
        return {
            F: [54, 'M0 108V-8', 'M-15 0H54', 'M-15 50H42'],
            I: [0, 'M0 108V-8'],
            Q: [70, 'M34 0C58 0 68 16 68 38V62C68 84 58 100 34 100C10 100 0 84 0 62V38C0 16 10 0 34 0Z', 'M44 70L72 108'],
            A: [66, 'M-2 108L25 10Q33 -12 41 10L68 108', 'M12 66H54'],
            D: [66, 'M0 108V-8', 'M-15 0H24C52 0 66 18 66 50C66 82 52 100 24 100H-15'],
            U: [66, 'M0 -8V60C0 86 12 100 33 100C54 100 66 86 66 60V-8'],
            R: [64, 'M0 108V-8', 'M-15 0H34C53 0 62 10 62 27C62 45 53 55 34 55H-15', 'M34 55L66 108'],
            B: [64, 'M0 108V-8', 'M-15 0H32C50 0 58 9 58 24C58 40 50 48 34 48H-15', 'M-15 48H34C51 48 64 56 64 74C64 91 54 100 36 100H-15'],
        };
    }

    private size(): void {
        const W = this.cv.clientWidth;
        const H = this.cv.clientHeight;

        if (!W || !H || (W === this.W && H === this.H)) {
            return;
        }

        this.W = W;
        this.H = H;
        const D = (this.D = Math.min(1.5, window.devicePixelRatio || 1));
        this.cv.width = W * D;
        this.cv.height = H * D;
        const S = LightName.shapes();
        const two = (this.two = W < 700);
        const words = ['FIQADU', 'DIRIBA'];
        const body = 30;
        const gap = 13;
        const space = 58;
        const wide = (w: string): number => [...w].reduce((s, l) => s + S[l][0] + body + gap, -gap);
        const spans = words.map(wide);
        const full = two ? Math.max(...spans) : spans[0] + spans[1] + space;
        const pad = two ? 14 : 34;
        const k = (this.k = Math.min((W - pad * 2) / full, 1.35));
        const tall = two ? (H * 0.5 - 34 * k - 26) / 100 : Math.min(k * 1.75, (H - 30 * k - 110) / 100);
        const n = (this.n = two ? 7 : 9);
        const gapS = (body * k) / (n - 0.5);
        const NS = 'http://www.w3.org/2000/svg';
        this.sets = [];
        this.glyphs = [];

        words.forEach((w, wi) => {
            let x = two ? (full - spans[wi]) / 2 : wi * (spans[0] + space);
            const y0 = two ? 22 + 15 * k + wi * (100 * tall + 30 * k + 20) : (H - 100 * tall) / 2;

            [...w].forEach((l) => {
                const glyph: Glyph = { sets: [], live: false, x0: 0, x1: 0, y0: 0, y1: 0 };
                this.glyphs.push(glyph);

                (S[l].slice(1) as string[]).forEach((d) => {
                    const p = document.createElementNS(NS, 'path');
                    p.setAttribute(
                        'd',
                        d.replace(/([MLHVQCZ])([^MLHVQCZ]*)/g, (_m, c: string, a: string) => {
                            const v = a.trim() ? a.trim().split(/[ ,]+/).map(Number) : [];

                            return c + v.map((q, i) => (c === 'V' || (c !== 'H' && i % 2) ? q * tall : q * k)).join(' ');
                        }),
                    );
                    const L = p.getTotalLength();
                    const m = Math.max(6, Math.round(L / (two ? 5 : 7)));
                    const pts: [number, number][] = [];
                    const shut = d.endsWith('Z');

                    for (let i = 0; i <= m; i++) {
                        const q = p.getPointAtLength((i / m) * L);
                        pts.push([q.x, q.y]);
                    }

                    for (let s = 0; s < n; s++) {
                        const o = (s - (n - 1) / 2) * gapS;
                        const a = new Float32Array((m + 1) * 7);

                        for (let i = 0; i <= m; i++) {
                            const u = pts[shut && i === 0 ? m - 1 : Math.max(0, i - 1)];
                            const v = pts[shut && i === m ? 1 : Math.min(m, i + 1)];
                            const dx = v[0] - u[0];
                            const dy = v[1] - u[1];
                            const h = Math.hypot(dx, dy) || 1;
                            a[i * 7] = pad + (W - pad * 2 - full * k) / 2 + (x + body / 2) * k + pts[i][0] - (dy / h) * o;
                            a[i * 7 + 1] = y0 + pts[i][1] + (dx / h) * o;
                        }

                        const set: StringSet = { a, m, s, soft: 0.75 + Math.abs(s - (n - 1) / 2) * 0.16, ph: Math.random() * 400 };
                        this.sets.push(set);
                        glyph.sets.push(set);
                    }
                });

                let x0 = 1e9;
                let x1 = -1e9;
                let y1 = -1e9;
                let y2 = 1e9;

                glyph.sets.forEach(({ a, m }) => {
                    for (let i = 0; i <= m; i++) {
                        x0 = Math.min(x0, a[i * 7]);
                        x1 = Math.max(x1, a[i * 7]);
                        y2 = Math.min(y2, a[i * 7 + 1]);
                        y1 = Math.max(y1, a[i * 7 + 1]);
                    }
                });
                Object.assign(glyph, { x0: x0 - 12, x1: x1 + 12, y0: y2 - 12, y1: y1 + 12 });
                x += S[l][0] + body + gap;
            });
        });

        this.pictures();
    }

    /** A resting letter is one picture; only letters being touched are drawn string by string. */
    private pictures(): void {
        const D = this.D;

        this.glyphs.forEach((g) => {
            const o = (g.pic = document.createElement('canvas'));
            o.width = Math.ceil((g.x1 - g.x0) * D);
            o.height = Math.ceil((g.y1 - g.y0) * D);
            const c = o.getContext('2d') as CanvasRenderingContext2D;
            c.setTransform(D, 0, 0, D, -g.x0 * D, -g.y0 * D);
            /* always the resting letter, even if its strings are moving right now */
            const still = g.sets.map((set) => {
                const a = set.a.slice();

                for (let i = 0; i <= set.m; i++) {
                    a.fill(0, i * 7 + 2, i * 7 + 7);
                }

                return { ...set, a };
            });
            this.ink(c, still, 1e9);
        });
    }

    private step(dt: number): void {
        this.t += dt;
        this.rest += dt;
        this.push *= Math.exp(-dt * 2.4);
        this.front = Math.min(9, this.front + dt / 2.1);
        let { mx, my, push } = this;
        const { W, H, two } = this;
        const R = two ? 62 : 120;

        /* nobody is touching it: a soft wave shows that the strings can move */
        if (this.rest > 3 && this.front > 1.2) {
            const g = (this.t % 7) / 2.6;

            if (g < 1) {
                mx = -80 + g * (W + 160);
                my = H * (0.5 + 0.22 * Math.sin(g * 9));
                push = 0.5;
            } else {
                mx = -999;
            }
        } else if (mx > -900) {
            push = 0.35 + push * 0.65;
        }

        this.waves = this.waves.filter((w) => (w.r += dt * (two ? 620 : 1050)) < W * 1.3);
        const N = 2;
        const h = Math.min(dt, 0.033) / N;

        this.glyphs.forEach((g) => {
            const near = mx > g.x0 - R && mx < g.x1 + R && my > g.y0 - R && my < g.y1 + R;

            if (near || this.waves.length) {
                g.live = true;
            }

            if (!g.live) {
                return;
            }

            let most = 0;

            for (let z = 0; z < N; z++) {
                g.sets.forEach(({ a, m, soft }) => {
                    for (let i = 0; i <= m; i++) {
                        const j = i * 7;
                        const l = Math.max(0, i - 1) * 7;
                        const r = Math.min(m, i + 1) * 7;
                        let fx = -150 * a[j + 2] + 1500 * (a[l + 2] + a[r + 2] - 2 * a[j + 2]);
                        let fy = -150 * a[j + 3] + 1500 * (a[l + 3] + a[r + 3] - 2 * a[j + 3]);
                        const dx = a[j] - mx;
                        const dy = a[j + 1] - my;
                        const q = dx * dx + dy * dy;

                        if (q < R * R) {
                            const d = Math.sqrt(q) || 1;
                            const f = (1 - d / R) ** 2 * 15500 * push * soft;
                            fx += (dx / d) * f;
                            fy += (dy / d) * f;
                        }

                        for (const w of this.waves) {
                            const ex = a[j] - w.x;
                            const ey = a[j + 1] - w.y;
                            const d = Math.hypot(ex, ey) || 1;
                            const gap = Math.abs(d - w.r);

                            if (gap < 46) {
                                const f = (1 - gap / 46) * 10500 * soft;
                                fx += (ex / d) * f;
                                fy += (ey / d) * f;
                            }
                        }

                        a[j + 4] = (a[j + 4] + fx * h) * (1 - 5.2 * h);
                        a[j + 5] = (a[j + 5] + fy * h) * (1 - 5.2 * h);
                    }

                    for (let i = 0; i <= m; i++) {
                        const j = i * 7;
                        a[j + 2] += a[j + 4] * h;
                        a[j + 3] += a[j + 5] * h;
                        const e = Math.min(1, (Math.abs(a[j + 2]) + Math.abs(a[j + 3])) / (two ? 9 : 17));
                        a[j + 6] = e > a[j + 6] ? a[j + 6] + (e - a[j + 6]) * Math.min(1, h * 14) : a[j + 6] * (1 - 1.5 * h);
                        most = Math.max(most, a[j + 6], Math.abs(a[j + 4]) * 0.05);
                    }
                });
            }

            if (!near && !this.waves.length && most < 0.07) {
                g.live = false;
                g.sets.forEach(({ a, m }) => {
                    for (let i = 0; i <= m; i++) {
                        a.fill(0, i * 7 + 2, i * 7 + 7);
                    }
                });
            }
        });
    }

    private ink(c: CanvasRenderingContext2D, sets: StringSet[], edge: number): number[] {
        const { n, two } = this;
        const { cool, warm, glow } = this.pal;
        const mid = (n - 1) / 2;
        const lw = (this.lw = two ? 1.35 : Math.max(1.5, 2 * this.k));
        const tip: number[] = [];
        const base = cool.map(() => new Path2D());
        const hot = warm.map(() => new Path2D());

        for (const { a, m, s } of sets) {
            const p = base[Math.round(Math.abs(s - mid))];
            let pen = false;

            for (let i = 0; i <= m; i++) {
                const j = i * 7;

                if (a[j] > edge) {
                    if (pen) {
                        tip.push(a[j], a[j + 1]);
                    }

                    pen = false;
                    continue;
                }

                const x = a[j] + a[j + 2];
                const y = a[j + 1] + a[j + 3];
                const e = Math.max(a[j + 6], pen ? a[j - 1] : 0);

                if (pen) {
                    if (e > 0.1) {
                        const u = j - 7;
                        const q = hot[e > 0.74 ? 3 : e > 0.48 ? 2 : e > 0.26 ? 1 : 0];
                        q.moveTo(a[u] + a[u + 2], a[u + 1] + a[u + 3]);
                        q.lineTo(x, y);
                        p.moveTo(x, y);
                    } else {
                        p.lineTo(x, y);
                    }
                } else {
                    p.moveTo(x, y);
                }

                pen = true;
            }
        }

        c.lineCap = c.lineJoin = 'round';
        c.globalCompositeOperation = glow;
        c.globalAlpha = 0.08;
        c.lineWidth = lw * 5;
        base.slice(0, 3).forEach((p, i) => {
            c.strokeStyle = cool[i];
            c.stroke(p);
        });
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        c.lineWidth = lw;

        for (let i = base.length; i--; ) {
            c.strokeStyle = cool[i];
            c.stroke(base[i]);
        }

        c.globalAlpha = 0.16;
        c.lineWidth = lw * 4;
        hot.forEach((p, i) => {
            c.strokeStyle = warm[i];
            c.stroke(p);
        });
        c.globalAlpha = 1;
        c.lineWidth = lw * 1.3;
        hot.forEach((p, i) => {
            c.strokeStyle = warm[i];
            c.stroke(p);
        });

        return tip;
    }

    private draw(): void {
        if (!this.W) {
            return;
        }

        const { c, W, H, D, two } = this;
        const edge = this.front * (W + 200) - 60;
        const done = edge > W + 40;
        const run = new Path2D();
        c.setTransform(D, 0, 0, D, 0, 0);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        c.clearRect(0, 0, W, H);
        const awake: StringSet[] = [];

        this.glyphs.forEach((g) => {
            if (g.live || (!done && g.x1 > edge)) {
                awake.push(...g.sets);
            } else if (g.pic) {
                c.drawImage(g.pic, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
            }
        });

        const tip = this.ink(c, awake, edge);
        const lw = this.lw;

        /* light running along the strings */
        if (done) {
            for (const { a, m, s, ph } of this.sets) {
                if (s % 2) {
                    continue;
                }

                const o = Math.floor((this.t * (26 + (s % 5) * 5) + ph) % (m * 2.4 + 30));
                const z = two ? 4 : 6;

                for (let i = o; i < o + z && i < m; i++) {
                    const j = i * 7;
                    run.moveTo(a[j] + a[j + 2], a[j + 1] + a[j + 3]);
                    run.lineTo(a[j + 7] + a[j + 9], a[j + 8] + a[j + 10]);
                }
            }
        }

        c.globalCompositeOperation = this.pal.glow;
        c.strokeStyle = this.pal.runGlow;
        c.globalAlpha = 0.35;
        c.lineWidth = lw * 4;
        c.stroke(run);
        c.globalAlpha = 1;
        c.strokeStyle = this.pal.runCore;
        c.lineWidth = lw * 1.4;
        c.stroke(run);

        for (let i = 0; i < tip.length; i += 2) {
            c.fillStyle = this.pal.tip;
            c.globalAlpha = 0.9;
            c.beginPath();
            c.arc(tip[i], tip[i + 1], lw * 1.5, 0, 7);
            c.fill();
            c.globalAlpha = 0.05;
            c.beginPath();
            c.arc(tip[i], tip[i + 1], lw * 8, 0, 7);
            c.fill();
        }

        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
    }
}

export class PageEnd {
    private name: LightName;
    private timer: number;

    constructor(root: HTMLElement) {
        this.name = new LightName(root.querySelector('.ft-name canvas') as HTMLCanvasElement);
        const clock = root.querySelector('.ft-time') as HTMLElement;
        const tell = (): void => {
            try {
                clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' }).format(new Date());
            } catch {
                clock.textContent = 'UTC+3';
            }
        };

        tell();
        this.timer = window.setInterval(tell, 10000);
    }

    destroy(): void {
        clearInterval(this.timer);
        this.name.destroy();
    }
}

export function initPageEnd(): void {
    document.querySelectorAll<HTMLElement>('.ft').forEach((footer) => new PageEnd(footer));
}
